import React from "react"
import { Link } from "gatsby"
import LoopVideo from "../loop-video"
import Picture from "../picture"
import SectionHead from "../section-head"
import { images } from "../../data/images.generated"
import { stats } from "../../data/stats"
import {
  engineeringPath,
  featuredProjects,
  hasCaseStudy,
  projectLink,
  statusLabel,
} from "../../data/projects"
import type { Project, ProjectCover, ProjectSlug } from "../../data/projects"
import * as home from "./home.module.css"
import * as styles from "./featured-work.module.css"

// Picture widths in the layout, for <img sizes>. Content: 1 120 px at most; the viewport less the
// 220 px sidebar and 2 × 24 px from 1 024 px, less 2 × 24 px from 801 px, less 2 × 16 px below. The
// lead's picture takes 5 / 9 of it beside the text from 720 px; a row's loop is 240 px wide there.
const LEAD_SIZES = [
  "(min-width: 1388px) 604px",
  "(min-width: 1024px) calc((100vw - 300px) * 0.555)",
  "(min-width: 801px) calc((100vw - 80px) * 0.555)",
  "(min-width: 720px) calc((100vw - 64px) * 0.555)",
  "calc(100vw - 32px)",
].join(", ")
const ROW_SIZES = "(min-width: 720px) 240px, calc(100vw - 32px)"

type Figure = { value: string; label: string }
type Loop = ProjectCover & { loop: NonNullable<ProjectCover["loop"]> }

// VRTRAKILL's row: the repository README's "eye-aimed parry" GIF as a loop (6 s, 960 × 540, silent).
const VRTRAKILL_PARRY: Loop = {
  image: "/evidence/vrtrakill-parry-poster.jpg",
  width: 960,
  height: 540,
  alt: "VRTRAKILL with PS VR2 eye tracking. A parried projectile flies back to the enemy the player looks at.",
  loop: { webm: "/evidence/vrtrakill-parry.webm", mp4: "/evidence/vrtrakill-parry.mp4" },
}

// Every file of every GitHub release plus every Thunderstore version: the formula of the proof strip
// (proofPoints in experience.ts), read from stats.ts, never typed.
const vrtrakillDownloads = stats.thunderstore.VRTRAKILL.downloads + stats.github.VRTRAKILL.downloads

const resultValue = (project: Project, labelStart = "") =>
  (project.results ?? []).find((result) => result.label.startsWith(labelStart))?.value ?? ""

// The home page's own words for each featured case. The lead keeps its project summary; its figure's
// label does not name the game the port runs (the case study page may). The rows get one line each.
// `more`: the lead's text link to its case study.
type HomeCase = { line?: string; figure?: Figure; more?: string }

const homeCase: Partial<Record<ProjectSlug, (project: Project) => HomeCase>> = {
  duskonvita: (project) => ({
    figure: { value: resultValue(project, "Hyrule Field bridge"), label: "Open-field bridge scene on the console, 5 to 11 Nov 2026" },
    more: "Read how the renderer was profiled on the console",
  }),
  "cloudpunk-vrevival": (project) => ({
    line: "You fly the HOVA with both hands on its wheel, with bindings for the main SteamVR headsets.",
    figure: { value: resultValue(project, "regression scenarios"), label: "regression scenarios" },
  }),
  vrtrakill: () => ({
    line: "ULTRAKILL with motion controllers, on the current Steam version.",
    figure: { value: vrtrakillDownloads.toLocaleString("en-US"), label: "downloads" },
  }),
}

// A project featured later without its own words here: its summary and its first figure.
const caseOf = (project: Project): HomeCase =>
  homeCase[project.slug]?.(project) ?? { line: project.summary, figure: project.results?.[0] }

// "Side project · Active · 2026".
const metaLine = (project: Project) =>
  [project.track === "side" ? "Side project" : "Work", statusLabel[project.status], project.year]
    .filter(Boolean)
    .join(" · ")

/** The title, a link that covers the whole case (::after); a loop keeps its own pause button above it. */
const Title = ({ project, className }: { project: Project; className: string }) => (
  <h3 className={className}>
    <Link className={styles.link} to={projectLink(project)}>
      {project.title}
      <span className="visually-hidden">{hasCaseStudy(project) ? ", case study" : ", on the engineering page"}</span>
    </Link>
  </h3>
)

const FigureLine = ({ figure, className }: { figure: Figure; className: string }) => (
  <p className={className}>
    <strong className={styles.figureValue}>{figure.value}</strong>
    <span className={styles.figureLabel}>{figure.label}</span>
  </p>
)

const rowLoop = (project: Project): Loop | undefined => {
  if (project.slug === "vrtrakill") return VRTRAKILL_PARRY
  return project.cover?.loop ? { ...project.cover, loop: project.cover.loop } : undefined
}

/**
 * Selected engineering work (mockup block 5): one lead case with its picture, its summary and its
 * figure, then two shorter rows, each with its loop, one line and its own figure. Each title is a
 * link over its whole case. Nothing here moves on scroll: the loops play only while on screen, with
 * a pause button, and never with reduced motion (loop-video.tsx).
 */
const FeaturedWork = () => {
  const [lead, ...rows] = featuredProjects()
  const leadCase = caseOf(lead)

  return (
    <section className={home.section} aria-labelledby="engineering-heading">
      <div className={home.head}>
        <SectionHead
          id="engineering-heading"
          title="Engineering"
          link={{ to: engineeringPath, label: "View all engineering work" }}
        />
      </div>

      <article className={styles.lead}>
        <div className={styles.leadText}>
          <p className={styles.meta}>{metaLine(lead)}</p>
          <Title project={lead} className={styles.leadTitle} />
          <p className={styles.summary}>{lead.summary}</p>
          {leadCase.figure && <FigureLine figure={leadCase.figure} className={styles.leadFigure} />}
          {leadCase.more && (
            <Link className={`text-link ${styles.more}`} to={projectLink(lead)}>
              {leadCase.more}
            </Link>
          )}
        </div>
        {/* After the text in the markup, first on screen. */}
        <div className={styles.leadMedia}>
          <Picture
            image={images.caseDuskonvitaOrdon}
            alt="A PS Vita 1000 running DuskOnVita, with a village scene on screen"
            sizes={LEAD_SIZES}
          />
        </div>
      </article>

      <ul className={styles.rows}>
        {rows.map((project) => {
          const { line, figure } = caseOf(project)
          const loop = rowLoop(project)
          return (
            <li key={project.slug} className={styles.row}>
              <div className={styles.rowText}>
                <Title project={project} className={styles.rowTitle} />
                {line && <p className={styles.line}>{line}</p>}
              </div>
              {figure && <FigureLine figure={figure} className={styles.rowFigure} />}
              {/* After the text in the markup, first on screen: Tab reaches the title, then the loop's
                  pause button, which a link cannot contain. */}
              <div className={styles.rowMedia}>
                {loop && (
                  <LoopVideo
                    cover={loop}
                    name={project.title}
                    poster={
                      project.slug === "cloudpunk-vrevival"
                        ? { image: images.caseCloudpunkPoster, sizes: ROW_SIZES }
                        : undefined
                    }
                  />
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default FeaturedWork
