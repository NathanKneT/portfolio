import React from "react"
import CopyEmail from "../contact/copy-email"
import * as home from "./home.module.css"
import * as styles from "./contact-block.module.css"

type ContactBlockProps = {
  // Another page's own question and buttons (the engineering page's, on its board). Without them,
  // the home page's block: its question, then the address in plain text with a copy button.
  title?: string
  headingId?: string
  actions?: React.ReactNode
}

/** The page's last block: one question, and the address in plain sight with a button that copies it. */
const ContactBlock = ({
  title = "Interested in technical and creative collaboration?",
  headingId = "contact-heading",
  actions,
}: ContactBlockProps) => (
  <section
    id={actions ? undefined : "contact"}
    className={`${home.section} ${styles.contact}`}
    aria-labelledby={headingId}
  >
    <h2 id={headingId} className={styles.title}>
      {title}
    </h2>
    <div className={styles.actions}>
      {actions ?? <CopyEmail className={styles.email} />}
    </div>
  </section>
)

export default ContactBlock
