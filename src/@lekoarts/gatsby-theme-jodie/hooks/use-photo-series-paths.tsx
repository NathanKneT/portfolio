import { graphql, useStaticQuery } from "gatsby"

type PhotoSeriesPaths = { allProject: { nodes: { slug: string }[] } }

/**
 * The paths of the photography series ("/night", "/portrait"…). They live at the root of the site,
 * not under /photography/, so the sidebar needs the list to mark Photography on them.
 */
const usePhotoSeriesPaths = () => {
  const data = useStaticQuery<PhotoSeriesPaths>(graphql`
    query PhotoSeriesPaths {
      allProject {
        nodes {
          slug
        }
      }
    }
  `)
  return data.allProject.nodes.map((node) => node.slug)
}

export default usePhotoSeriesPaths
