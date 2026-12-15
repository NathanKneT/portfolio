// Stars, latest releases and download counts, fetched from GitHub and Thunderstore
// (scripts/fetch-stats.mjs). Never type one of these numbers by hand: read it here.
//
// The build fetches them again (gatsby-node.js) and passes them in as __STATS__; where that is not
// defined (tsc, the resume PDF script), or a call failed, the committed snapshot stands in.
// `npm run stats` refreshes the snapshot.
import snapshot from "./stats-snapshot.json"

export type Release = {
  // "v0.4.0"
  tag: string
  // "0.4.0"
  version: string
  // ISO date and time, UTC.
  publishedAt: string
  url: string
}

export type RepoStats = {
  stars: number
  // Downloads of every file of every release.
  downloads: number
  latestRelease: Release | null
}

export type PackageStats = {
  // Sum over every version.
  downloads: number
  latestVersion: string
  url: string
}

export type Repo = keyof typeof snapshot.github
export type ThunderstorePackage = keyof typeof snapshot.thunderstore

export type Stats = {
  // When the values were fetched (ISO, UTC): the date for an "as of" line.
  fetchedAt: string
  github: Record<Repo, RepoStats>
  thunderstore: Record<ThunderstorePackage, PackageStats>
}

declare const __STATS__: Stats | undefined

export const stats: Stats = typeof __STATS__ !== "undefined" ? __STATS__ : (snapshot as Stats)

export const latestRelease = (repo: Repo): Release => {
  const release = stats.github[repo].latestRelease
  if (!release) throw new Error(`${repo} has no release in src/data/stats-snapshot.json`)
  return release
}

// "0.4.0"
export const latestVersion = (repo: Repo) => latestRelease(repo).version

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

// "2026-12-15T04:17:57Z" -> "15 Dec 2026", the day in Osaka (UTC+9), the same on the server and in
// any browser (no Intl).
export const formatDay = (iso: string) => {
  const date = new Date(Date.parse(iso) + 9 * 3600 * 1000)
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}
