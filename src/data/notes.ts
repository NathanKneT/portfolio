// The notes section (/notes/). Its pages, its feed and its menu entry exist only once at least two
// notes are published: gatsby-node.js decides (NOTES_MIN_PUBLISHED there), the menu follows whether
// the /notes/ page was created. A note is published when its frontmatter says `draft: false`.
export const notesPath = "/notes/"
export const notesFeedPath = "/notes/rss.xml"

// Draft copy, to be approved: the list page's head, the feed's description (gatsby-node.js repeats
// the description for the RSS channel: change both).
export const notesTitle = "Notes"
export const notesDescription =
  "Longer write-ups on my side projects, with what I measured and what I dropped along the way."
