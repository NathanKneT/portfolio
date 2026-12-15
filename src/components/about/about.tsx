import React from "react"
// The page's CSS module before the dot list's: the order every page agrees on (see engineering.tsx).
import * as page from "../page/page.module.css"
import DotList from "../home/dot-list"
import Picture from "../picture"
import { inColumnOrder, mainSkillGroups, skillDisplayName } from "../../data/experience"
import { images } from "../../data/images.generated"
import * as styles from "./about.module.css"

// The portrait's width in the layout: 320 px beside the title from 1 024 px, then 240 px under it.
const PORTRAIT_SIZES = "(min-width: 1024px) 320px, 240px"

/**
 * The head of the About page: title and lede on the left, the portrait on the right (under
 * the text on a phone), at its own square ratio. The copy is in content/pages/biography/index.mdx.
 */
export const AboutIntro = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <header className={`${page.header} ${styles.intro}`}>
    <div className={styles.introText}>
      <h1 className={page.title}>{title}</h1>
      <div className={styles.lede}>{children}</div>
    </div>
    <div className={styles.portrait}>
      <Picture image={images.aboutPortrait} alt="Portrait of Nathan Rihet" sizes={PORTRAIT_SIZES} priority />
    </div>
  </header>
)

/** A part of the story: its title on the left, the text in a reading column on the right. */
export const AboutSection = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
  <section className={`${page.section} ${styles.section}`} aria-labelledby={id}>
    <h2 id={id} className={styles.title}>
      {title}
    </h2>
    <div className={styles.prose}>{children}</div>
  </section>
)

/**
 * The stack, lighter than the home page's ledger: each area and its technologies, as text (an ATS
 * reads it), from the one skills list in experience.ts. Where each one was used is on the home page.
 */
export const AboutStack = () => (
  <div className={styles.stack}>
    {inColumnOrder(mainSkillGroups()).map((group) => (
      <div key={group.area} className={styles.stackGroup}>
        <h3 className={styles.stackArea}>{group.area}</h3>
        <p className={styles.stackNames}>
          <DotList
            items={group.skills.map((skill) => ({ key: skill.name, content: skillDisplayName(skill.name) }))}
          />
        </p>
      </div>
    ))}
  </div>
)
