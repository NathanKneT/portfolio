import React from "react"
import { Link } from "gatsby"

type SectionHeadProps = {
  // Goes on the heading: point the section's aria-labelledby at it.
  id: string
  title: string
  // Text link on the right (under the title on a phone). Internal paths use Gatsby's Link.
  link?: { to: string; label: string }
  as?: "h2" | "h3"
  // One or two sentences under the title.
  children?: React.ReactNode
  // The title can take the focus from a script (tabindex -1), never from Tab.
  focusable?: boolean
}

const isInternal = (to: string) => to.startsWith("/") && !to.startsWith("//")

/**
 * The head of a section: the title, an optional link on the right. No capitals over the title: the
 * title says what the section is.
 */
const SectionHead = ({ id, title, link, as: Heading = "h2", children, focusable }: SectionHeadProps) => (
  <div className="section-head">
    <div className="section-head-text">
      <Heading id={id} className="section-head-title" tabIndex={focusable ? -1 : undefined}>
        {title}
      </Heading>
      {children && <div className="section-head-lede">{children}</div>}
    </div>
    {link &&
      (isInternal(link.to) ? (
        <Link className="text-link" to={link.to}>
          {link.label}
        </Link>
      ) : (
        <a className="text-link" href={link.to}>
          {link.label}
        </a>
      ))}
  </div>
)

export default SectionHead
