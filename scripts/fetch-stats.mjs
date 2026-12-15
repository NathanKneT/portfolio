// The public counters and versions the site shows: for each repository, its stars, its latest
// release and the downloads of all its release files; for each Thunderstore package, its downloads.
// Nothing of this is typed by hand in src/: src/data/stats.ts reads it.
//
//   npm run stats      refreshes the committed snapshot, src/data/stats-snapshot.json
//
// The site build (gatsby-node.js, onPreBootstrap) fetches the same values again and keeps the
// snapshot's for any call that fails, so a build never stops on a network or API problem. It does
// not rewrite the snapshot: only this script does, and only when every call succeeded.
//
// GitHub: two calls a repository, /repos/{owner}/{repo} and /repos/{owner}/{repo}/releases (the
// latest release is the newest one that is neither a draft nor a prerelease, as on GitHub). That is
// 14 calls, within the 60 an hour GitHub allows without a token. GITHUB_TOKEN is used when set.
// Thunderstore: one call a package, /api/v1/package-metrics/{namespace}/{name}/ (its downloads are
// the sum over every version).
//
// STATS_OFFLINE=1 makes every call fail at once: the build then runs on the snapshot alone.

import { readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
export const SNAPSHOT = path.join(root, "src/data/stats-snapshot.json")

const OWNER = "NathanKneT"
export const REPOS = [
  "DuskOnVita",
  "CloudpunkVRevival",
  "VRTRAKILL",
  "SulfurSanctumVR",
  "psvr2-handtrack",
  "RTHT-3D",
  "Master-AI-Chatbot-Course-2024",
]
// key: the name src/data/stats.ts uses. community: the game's slug on Thunderstore.
export const PACKAGES = [
  { key: "VRTRAKILL", namespace: OWNER, name: "VRTRAKILL", community: "ultrakill" },
  { key: "SULFUR_Sanctum_VR", namespace: OWNER, name: "SULFUR_Sanctum_VR", community: "sulfur" },
]

const GITHUB_API = "https://api.github.com"
const THUNDERSTORE = "https://thunderstore.io"
// Per call. A build waits at most this long: every call runs at the same time.
const TIMEOUT_MS = 8000

const getJson = async (url, headers = {}) => {
  if (process.env.STATS_OFFLINE) throw new Error("STATS_OFFLINE is set")
  const response = await fetch(url, {
    headers: { "User-Agent": "portfolio-stats", Accept: "application/json", ...headers },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) {
    const limited = response.headers.get("x-ratelimit-remaining") === "0"
    throw new Error(`HTTP ${response.status}${limited ? " (rate limit reached)" : ""}`)
  }
  return { body: await response.json(), link: response.headers.get("link") }
}

const github = (pathname) => {
  const headers = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  return getJson(`${GITHUB_API}${pathname}`, headers)
}

// Every release, 100 a page, following the Link header.
const allReleases = async (repo) => {
  const releases = []
  let pathname = `/repos/${OWNER}/${repo}/releases?per_page=100`
  while (pathname) {
    const { body, link } = await github(pathname)
    releases.push(...body)
    const next = link?.match(/<([^>]+)>;\s*rel="next"/)?.[1]
    pathname = next ? next.replace(GITHUB_API, "") : null
  }
  // A token with push access also sees drafts: they are not public.
  return releases.filter((release) => !release.draft)
}

const latestOf = (releases) => {
  const latest = releases
    .filter((release) => !release.prerelease)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))[0]
  if (!latest) return null
  return {
    tag: latest.tag_name,
    // "v0.4.0" -> "0.4.0"
    version: latest.tag_name.replace(/^v/i, ""),
    publishedAt: latest.published_at,
    url: latest.html_url,
  }
}

const downloadsOf = (releases) =>
  releases.reduce((sum, release) => sum + release.assets.reduce((total, asset) => total + asset.download_count, 0), 0)

// Fetches everything. Each value that fails is taken from `fallback` (the snapshot) and named in
// `failures` ({ label, reason }); with no fallback value it is null. fetchedAt is the time of this fetch only when every
// call succeeded; otherwise the snapshot's, so "as of" never claims a value newer than it is.
export const fetchStats = async (fallback = {}) => {
  const failures = []
  const settle = async (label, task, previous) => {
    try {
      const value = await task()
      if (value !== null && value !== undefined) return value
      if (previous !== null && previous !== undefined) {
        failures.push({ label, reason: "none found, the snapshot's kept" })
        return previous
      }
      return null
    } catch (error) {
      failures.push({ label, reason: error.message })
      return previous ?? null
    }
  }

  const started = new Date().toISOString()
  const repoEntries = await Promise.all(
    REPOS.map(async (repo) => {
      const old = fallback.github?.[repo] ?? {}
      const releases = allReleases(repo)
      // One failed releases call stands for both values it gives.
      releases.catch(() => {})
      const [stars, downloads, latestRelease] = await Promise.all([
        settle(`${repo} stars`, async () => (await github(`/repos/${OWNER}/${repo}`)).body.stargazers_count, old.stars),
        settle(`${repo} downloads`, async () => downloadsOf(await releases), old.downloads),
        settle(`${repo} latest release`, async () => latestOf(await releases), old.latestRelease),
      ])
      return [repo, { stars, downloads, latestRelease }]
    }),
  )
  const packageEntries = await Promise.all(
    PACKAGES.map(async ({ key, namespace, name, community }) => {
      const old = fallback.thunderstore?.[key] ?? {}
      const metrics = getJson(`${THUNDERSTORE}/api/v1/package-metrics/${namespace}/${name}/`).then(({ body }) => body)
      metrics.catch(() => {})
      const [downloads, latestVersion] = await Promise.all([
        settle(`Thunderstore ${key} downloads`, async () => (await metrics).downloads, old.downloads),
        settle(`Thunderstore ${key} latest version`, async () => (await metrics).latest_version, old.latestVersion),
      ])
      return [key, { downloads, latestVersion, url: `${THUNDERSTORE}/c/${community}/p/${namespace}/${name}/` }]
    }),
  )

  const stats = {
    fetchedAt: failures.length === 0 ? started : fallback.fetchedAt ?? null,
    github: Object.fromEntries(repoEntries),
    thunderstore: Object.fromEntries(packageEntries),
  }
  return { stats, failures }
}

// The failures as lines, one a reason: "HTTP 403 (rate limit reached): DuskOnVita stars, VRTRAKILL stars".
export const describeFailures = (failures) => {
  const byReason = new Map()
  for (const { label, reason } of failures) byReason.set(reason, [...(byReason.get(reason) ?? []), label])
  return [...byReason].map(([reason, labels]) => `${reason}: ${labels.join(", ")}`)
}

export const readSnapshot = async () => JSON.parse(await readFile(SNAPSHOT, "utf8"))

// npm run stats: writes the snapshot when every call succeeded, and changes nothing otherwise.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const snapshot = await readSnapshot().catch(() => ({}))
  const { stats, failures } = await fetchStats(snapshot)
  if (failures.length > 0) {
    console.error(`Snapshot left as it is, ${failures.length} value(s) could not be fetched:\n  ${describeFailures(failures).join("\n  ")}`)
    process.exit(1)
  }
  await writeFile(SNAPSHOT, `${JSON.stringify(stats, null, 2)}\n`)
  for (const [repo, value] of Object.entries(stats.github)) {
    console.log(`${repo}: ${value.stars} stars, ${value.downloads} downloads, latest ${value.latestRelease?.tag ?? "none"}`)
  }
  for (const [key, value] of Object.entries(stats.thunderstore)) {
    console.log(`Thunderstore ${key}: ${value.downloads} downloads, latest ${value.latestVersion}`)
  }
  console.log(`Wrote ${path.relative(root, SNAPSHOT)} (${stats.fetchedAt})`)
}
