import React from "react"
import { proofPoints } from "../../data/experience"
import * as styles from "./proof-strip.module.css"

/**
 * The four facts under the hero, each linked to its public source when there is one (design-phase.md §11). On load, CSS only:
 * the rule draws, then the facts rise one after the other; finished at 1.2 s.
 */
const ProofStrip = () => (
  <div className={styles.strip}>
    <div className={styles.rule} aria-hidden="true" />
    <ul className={styles.list} aria-label="Key facts">
      {proofPoints.map((point) => (
        <li className={styles.item} key={point.value}>
          <strong className={styles.value}>{point.value}</strong>
          {point.href ? (
            <a className={`${styles.label} ${styles.source}`} href={point.href}>
              {point.label}
            </a>
          ) : (
            <span className={styles.label}>{point.label}</span>
          )}
        </li>
      ))}
    </ul>
  </div>
)

export default ProofStrip
