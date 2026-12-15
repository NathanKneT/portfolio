import React from "react"
import { Link, graphql } from "gatsby"
import type { HeadFC, PageProps } from "gatsby"
import Layout from "@lekoarts/gatsby-theme-jodie/src/components/layout"
import SEO from "../@lekoarts/gatsby-theme-jodie/components/seo"
// CSS modules in the order the other pages import them (engineering.tsx): the page header, then
// this section's own sheet.
import PageHeader from "../components/page/page-header"
import * as page from "../components/page/page.module.css"
import * as styles from "../components/notes/notes.module.css"
import { notesDescription, notesFeedPath, notesPath, notesTitle } from "../data/notes"

type NotesData = {
  allNote: {
    nodes: {
      slug: string
      title: string
      description: string
      date: string
      isoDate: string
    }[]
  }
}

// The list of notes, newest first. gatsby-node.js creates this page only once two notes are
// published: it never shows empty.
const Notes = ({ data }: PageProps<NotesData>) => (
  <Layout>
    <div className={`portfolio-page ${page.page}`}>
      <PageHeader title={notesTitle}>
        <p className={page.lede}>{notesDescription}</p>
        <p className={styles.feed}>
          <a href={notesFeedPath}>RSS feed</a>
        </p>
      </PageHeader>

      <ol className={styles.list}>
        {data.allNote.nodes.map((note) => (
          <li className={styles.item} key={note.slug}>
            <p className={styles.date}>
              <time dateTime={note.isoDate}>{note.date}</time>
            </p>
            <div>
              <h2 className={styles.itemTitle}>
                <Link to={note.slug}>{note.title}</Link>
              </h2>
              <p className={styles.itemText}>{note.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </Layout>
)

export default Notes

export const Head: HeadFC<NotesData> = ({ data }) => (
  <>
    <SEO
      pathname={notesPath}
      title={notesTitle}
      description={notesDescription}
      schemaType="CollectionPage"
      breadcrumbs={[
        { name: "Home", pathname: "/" },
        { name: notesTitle, pathname: notesPath },
      ]}
      entity={{
        "@type": "ItemList",
        name: "Notes by Nathan Rihet",
        itemListElement: data.allNote.nodes.map((note, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: note.title,
          url: `https://nathanglhf.com${note.slug}`,
        })),
      }}
    />
    <link rel="alternate" type="application/rss+xml" title="Notes by Nathan Rihet" href={notesFeedPath} />
  </>
)

export const query = graphql`
  query Notes {
    allNote(sort: { date: DESC }) {
      nodes {
        slug
        title
        description
        date(formatString: "D MMMM YYYY")
        isoDate: date(formatString: "YYYY-MM-DD")
      }
    }
  }
`
