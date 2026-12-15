import React from "react"
import { Link, graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import Layout from "@lekoarts/gatsby-theme-jodie/src/components/layout"
import SEO from "../@lekoarts/gatsby-theme-jodie/components/seo"
// CSS modules in the order the other pages import them (engineering.tsx): the case study links, the
// page header, then this section's own sheet.
import { InLink } from "../components/case-study/primitives"
import PageHeader from "../components/page/page-header"
import * as page from "../components/page/page.module.css"
import * as styles from "../components/notes/notes.module.css"
import { notesFeedPath, notesPath, notesTitle } from "../data/notes"

type NoteData = {
  note: {
    slug: string
    title: string
    description: string
    tags: string[]
    date: string
    isoDate: string
  }
}

// One note: content/notes/<slug>/index.mdx, its MDX body passed in as children (gatsby-plugin-mdx,
// the component path carries ?__contentFilePath=). Created by gatsby-node.js behind the notes gate.
const Note = ({ data: { note }, children }: React.PropsWithChildren<PageProps<NoteData>>) => (
  <Layout>
    <article className={`portfolio-page ${page.page}`}>
      <PageHeader
        title={note.title}
        back={
          <Link className={page.back} to={notesPath}>
            <span aria-hidden="true">←</span>
            {notesTitle}
          </Link>
        }
      >
        <p className={styles.meta}>
          <time dateTime={note.isoDate}>{note.date}</time>
        </p>
      </PageHeader>

      <div className={styles.body}>{children}</div>

      <nav className={styles.foot} aria-label="Notes navigation">
        <InLink href={notesPath}>All notes</InLink>
      </nav>
    </article>
  </Layout>
)

export default Note

export const Head: HeadFC<NoteData> = ({ data: { note } }) => (
  <>
    <SEO
      pathname={note.slug}
      title={note.title}
      description={note.description}
      breadcrumbs={[
        { name: "Home", pathname: "/" },
        { name: notesTitle, pathname: notesPath },
        { name: note.title, pathname: note.slug },
      ]}
      entity={{
        "@type": "BlogPosting",
        headline: note.title,
        description: note.description,
        datePublished: note.isoDate,
        keywords: note.tags.join(", "),
        inLanguage: "en",
        author: { "@id": "https://nathanglhf.com/#nathan-rihet" },
      }}
    />
    <link rel="alternate" type="application/rss+xml" title="Notes by Nathan Rihet" href={notesFeedPath} />
  </>
)

export const query = graphql`
  query NoteById($id: String!) {
    note(id: { eq: $id }) {
      slug
      title
      description
      tags
      date(formatString: "D MMMM YYYY")
      isoDate: date(formatString: "YYYY-MM-DD")
    }
  }
`
