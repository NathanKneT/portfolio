// Which sidebar item a page belongs to. The router's own aria-current only marks an exact match, so a
// case study (/engineering/duskonvita/), a note (/notes/…) or a photography series (/night/, at the
// root of the site) left the sidebar with nothing marked.

/** "/engineering/" and "/engineering" are the same page. */
const trimSlash = (path: string) => (path.length > 1 ? path.replace(/\/+$/, "") : path)

/**
 * The aria-current value for a sidebar link to `link` on the page at `pathname`: "page" on the
 * section's own page, "true" on a page inside it, nothing elsewhere. `photoSeries`: the series' paths,
 * which belong to Photography.
 */
export const currentSection = (
  pathname: string,
  link: string,
  photoSeries: string[]
): "page" | "true" | undefined => {
  const here = trimSlash(pathname)
  const target = trimSlash(link)
  if (here === target) return "page"
  if (target !== "/" && here.startsWith(`${target}/`)) return "true"
  if (target === "/photography" && photoSeries.some((series) => trimSlash(series) === here)) return "true"
  return undefined
}
