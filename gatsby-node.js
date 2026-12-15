// The photographs' text alternatives, written and approved by the owner: one per file of
// content/projects, keyed "<series folder>/<file name>". The series pages, the viewer and the
// /photography/ covers read them from each File node (fields.alt); the home band reads the JSON.
const photoAlts = require("./src/data/photo-alts.json")

const PHOTOS_SOURCE = "content/projects"
const isPhoto = (node) =>
  node.internal.type === "File" &&
  node.sourceInstanceName === PHOTOS_SOURCE &&
  /^(jpe?g|png|webp|tiff?)$/i.test(node.extension)

// Notes (/notes/): MDX files at content/notes/<slug>/index.mdx, sourced by gatsby-config.ts under
// this name. A note is published when its frontmatter says `draft: false`; a missing `draft` counts
// as a draft, so nothing goes live by omission. The section (the list, every note, the feed and the
// menu entry) exists only from NOTES_MIN_PUBLISHED published notes: below that, nothing is built.
const fs = require("fs")
const path = require("path")

const NOTES_SOURCE = "notes"
const NOTES_PATH = "/notes/"
const NOTES_MIN_PUBLISHED = 2
// The RSS channel. Its description repeats notesDescription in src/data/notes.ts: change both.
const NOTES_FEED = {
  path: "notes/rss.xml",
  title: "Notes by Nathan Rihet",
  description: "Longer write-ups on my side projects, with what I measured and what I dropped along the way.",
}

const xml = (value) =>
  String(value).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c])

// The frontmatter's date: a quoted "2026-12-15" stays a string, an unquoted one is parsed by YAML
// into a Date. Either way an ISO string, or null when it is not a date.
const noteDate = (value) => {
  const date = value instanceof Date ? value : typeof value === "string" ? new Date(value) : null
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : null
}

const createNoteNode = ({ node, actions, getNode, createNodeId, createContentDigest, reporter }) => {
  const file = node.parent && getNode(node.parent)
  if (!file || file.sourceInstanceName !== NOTES_SOURCE) return
  const where = `content/notes/${file.relativePath}`
  const frontmatter = node.frontmatter || {}
  if (frontmatter.draft !== false) return

  if (file.name !== "index" || !file.relativeDirectory || file.relativeDirectory.includes("/")) {
    reporter.panicOnBuild(`${where}: a note is content/notes/<slug>/index.mdx`)
    return
  }
  const missing = ["title", "description"].filter((key) => typeof frontmatter[key] !== "string" || !frontmatter[key].trim())
  const date = noteDate(frontmatter.date)
  if (!date) missing.push("date")
  if (missing.length > 0) {
    reporter.panicOnBuild(`${where}: a published note needs ${missing.join(", ")} in its frontmatter`)
    return
  }

  const fields = {
    slug: `${NOTES_PATH}${file.relativeDirectory}/`,
    title: frontmatter.title.trim(),
    description: frontmatter.description.trim(),
    date,
    tags: Array.isArray(frontmatter.tags) ? frontmatter.tags.map(String) : [],
    contentFilePath: node.internal.contentFilePath,
  }
  const note = {
    ...fields,
    id: createNodeId(`${node.id} >>> Note`),
    parent: node.id,
    children: [],
    internal: { type: "Note", contentDigest: createContentDigest(fields) },
  }
  actions.createNode(note)
  actions.createParentChildLink({ parent: node, child: note })
}

// Stars, releases and downloads (scripts/fetch-stats.mjs), fetched once per build or `gatsby develop`
// and handed to src/data/stats.ts as __STATS__. A value whose call fails keeps the committed
// snapshot's, with a warning: the build never stops on it.
let stats = null

exports.onPreBootstrap = async ({ reporter }) => {
  try {
    const { describeFailures, fetchStats, readSnapshot } = await import("./scripts/fetch-stats.mjs")
    const snapshot = await readSnapshot()
    const result = await fetchStats(snapshot)
    stats = result.stats
    if (result.failures.length > 0) {
      reporter.warn(
        `Stats: ${result.failures.length} value(s) taken from src/data/stats-snapshot.json (${snapshot.fetchedAt}):\n  ${describeFailures(result.failures).join("\n  ")}`
      )
    } else {
      reporter.info(`Stats: fetched at ${stats.fetchedAt}`)
    }
  } catch (error) {
    reporter.warn(`Stats: the snapshot alone is used, the fetch failed: ${error.message}`)
  }
}

exports.onCreateWebpackConfig = ({ actions, plugins }) => {
  if (!stats) return
  actions.setWebpackConfig({ plugins: [plugins.define({ __STATS__: JSON.stringify(stats) })] })
}

exports.onCreateNode = (args) => {
  const { node, actions } = args
  if (node.internal.type === "Mdx") {
    createNoteNode(args)
    return
  }
  if (!isPhoto(node)) return
  actions.createNodeField({ node, name: "alt", value: photoAlts[node.relativePath] || "" })
}

// Declared, not inferred: the templates' queries stay valid while no note is published.
exports.createSchemaCustomization = ({ actions }) => {
  actions.createTypes(`
    type Note implements Node @dontInfer {
      slug: String!
      title: String!
      description: String!
      date: Date! @dateformat
      tags: [String!]!
      contentFilePath: String!
    }
  `)
}

exports.createPages = async ({ actions, graphql, reporter }) => {
  const { createRedirect } = actions

  // Every photograph has its text alternative, or the build stops: a photograph added without one
  // would show as "" (decorative) to a screen reader.
  const photos = await graphql(`
    {
      allFile(filter: { sourceInstanceName: { eq: "${PHOTOS_SOURCE}" } }) {
        nodes {
          relativePath
          extension
          fields {
            alt
          }
        }
      }
    }
  `)
  if (photos.errors) reporter.panicOnBuild(`Could not read the photographs`, photos.errors)
  const files = photos.data.allFile.nodes.filter((file) => /^(jpe?g|png|webp|tiff?)$/i.test(file.extension))
  const known = new Set(files.map((file) => file.relativePath))
  const stale = Object.keys(photoAlts).filter((key) => !known.has(key))
  if (stale.length > 0) {
    reporter.warn(`src/data/photo-alts.json names photographs that do not exist:\n  ${stale.join("\n  ")}`)
  }
  const missing = files.filter((file) => !file.fields?.alt?.trim()).map((file) => file.relativePath)
  if (missing.length > 0) {
    reporter.panicOnBuild(
      `${missing.length} photograph(s) without a text alternative in src/data/photo-alts.json:\n  ${missing.join("\n  ")}`
    )
  }

  // The notes, behind their gate (see NOTES_MIN_PUBLISHED): drafts have no Note node at all.
  const notes = await graphql(`
    {
      allNote(sort: { date: DESC }) {
        nodes {
          id
          slug
          contentFilePath
        }
      }
    }
  `)
  if (notes.errors) reporter.panicOnBuild(`Could not read the notes`, notes.errors)
  const published = notes.data.allNote.nodes
  if (published.length >= NOTES_MIN_PUBLISHED) {
    actions.createPage({
      path: NOTES_PATH,
      component: require.resolve(`./src/templates/notes.tsx`),
    })
    const noteTemplate = require.resolve(`./src/templates/note.tsx`)
    published.forEach((note) => {
      actions.createPage({
        path: note.slug,
        component: `${noteTemplate}?__contentFilePath=${note.contentFilePath}`,
        context: { id: note.id },
      })
    })
  } else if (published.length > 0) {
    reporter.info(`Notes: ${published.length} published, the section waits for ${NOTES_MIN_PUBLISHED}: nothing built`)
  }

  createRedirect({
    fromPath: `/about/`,
    toPath: `/biography/`,
    isPermanent: true,
    redirectInBrowser: true,
  })

  // Renamed in November 2026: the engineering list and the photography list.
  createRedirect({
    fromPath: `/dev-projects/`,
    toPath: `/engineering/`,
    isPermanent: true,
    redirectInBrowser: true,
  })

  createRedirect({
    fromPath: `/projects/`,
    toPath: `/photography/`,
    isPermanent: true,
    redirectInBrowser: true,
  })

  createRedirect({
    fromPath: `/hire/`,
    toPath: `/contact/`,
    isPermanent: true,
    redirectInBrowser: true,
  })

  // Component review page (work package 1): every shared component with real data.
  // It exists under `gatsby develop` only. `gatsby build` never creates it, so it
  // is in no production build and no sitemap. The file lives outside src/pages
  // on purpose: Gatsby would otherwise publish it.
  if (process.env.gatsby_executing_command === "develop") {
    actions.createPage({
      path: `/dev/components/`,
      component: require.resolve(`./src/dev/component-review.tsx`),
    })
  }
}

// The notes' RSS feed (public/notes/rss.xml), written after the build: no feed plugin for one list.
// Same gate as the pages, so no feed points at pages that do not exist.
exports.onPostBuild = async ({ graphql, reporter }) => {
  const result = await graphql(`
    {
      site {
        siteMetadata {
          siteUrl
        }
      }
      allNote(sort: { date: DESC }) {
        nodes {
          slug
          title
          description
          date
          tags
        }
      }
    }
  `)
  if (result.errors) {
    reporter.panicOnBuild(`Could not read the notes for the feed`, result.errors)
    return
  }
  const notes = result.data.allNote.nodes
  if (notes.length < NOTES_MIN_PUBLISHED) return

  const siteUrl = result.data.site.siteMetadata.siteUrl.replace(/\/$/, "")
  const items = notes.map((note) => {
    const url = `${siteUrl}${note.slug}`
    return [
      `    <item>`,
      `      <title>${xml(note.title)}</title>`,
      `      <link>${xml(url)}</link>`,
      `      <guid isPermaLink="true">${xml(url)}</guid>`,
      `      <pubDate>${new Date(note.date).toUTCString()}</pubDate>`,
      `      <description>${xml(note.description)}</description>`,
      ...note.tags.map((tag) => `      <category>${xml(tag)}</category>`),
      `    </item>`,
    ].join("\n")
  })
  const feed = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
    `  <channel>`,
    `    <title>${xml(NOTES_FEED.title)}</title>`,
    `    <link>${siteUrl}${NOTES_PATH}</link>`,
    `    <atom:link href="${siteUrl}/${NOTES_FEED.path}" rel="self" type="application/rss+xml"/>`,
    `    <description>${xml(NOTES_FEED.description)}</description>`,
    `    <language>en</language>`,
    `    <lastBuildDate>${new Date(notes[0].date).toUTCString()}</lastBuildDate>`,
    ...items,
    `  </channel>`,
    `</rss>`,
    ``,
  ].join("\n")

  const target = path.join("public", NOTES_FEED.path)
  await fs.promises.mkdir(path.dirname(target), { recursive: true })
  await fs.promises.writeFile(target, feed)
  reporter.info(`Notes: ${notes.length} in /${NOTES_FEED.path}`)
}
