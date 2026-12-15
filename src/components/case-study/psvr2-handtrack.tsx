import React from "react"
import { CaseFigure, ExtLink, Flow } from "./primitives"
import * as styles from "./psvr2-handtrack.module.css"

const repo = "https://github.com/NathanKneT/psvr2-handtrack"

// ---- Critical point 1: 21 MediaPipe landmarks, 26 OpenXR joints ----

// handtrack/skeleton.py, joint_positions(): the wrist and every landmark from the thumb's base to the fingertips are
// copied; the palm is halfway between the wrist (0) and the middle finger's knuckle (9); a finger's metacarpal joint
// is 12 % of the way from the wrist to its knuckle (_METACARPAL_BASE). `from`: the MediaPipe landmark copied.
type Joint = { name: string; from?: number }

const placed = (name: string): Joint => ({ name })
const finger = (knuckle: number): Joint[] => [
  placed("Metacarpal"),
  { name: "Proximal", from: knuckle },
  { name: "Intermediate", from: knuckle + 1 },
  { name: "Distal", from: knuckle + 2 },
  { name: "Tip", from: knuckle + 3 },
]

const hand: { part: string; joints: Joint[] }[] = [
  { part: "Palm and wrist", joints: [placed("Palm"), { name: "Wrist", from: 0 }] },
  {
    part: "Thumb",
    joints: [
      { name: "Metacarpal", from: 1 },
      { name: "Proximal", from: 2 },
      { name: "Distal", from: 3 },
      { name: "Tip", from: 4 },
    ],
  },
  { part: "Index", joints: finger(5) },
  { part: "Middle", joints: finger(9) },
  { part: "Ring", joints: finger(13) },
  { part: "Little", joints: finger(17) },
]

const jointCount = hand.reduce((sum, row) => sum + row.joints.length, 0)
const placedCount = hand.reduce((sum, row) => sum + row.joints.filter((joint) => joint.from === undefined).length, 0)

export const JointsFigure = ({ title }: { title: string }) => (
  <CaseFigure
    label={title}
    caption="The palm sits halfway between the wrist (0) and the middle finger’s knuckle (9). A finger’s metacarpal joint sits 12% of the way from the wrist to its knuckle."
    source={{ label: "handtrack/skeleton.py", href: `${repo}/blob/main/handtrack/skeleton.py` }}
  >
    <ul className={styles.key}>
      <li>
        <span className={styles.keyCopied}>5</span>
        number of the MediaPipe landmark the joint copies
      </li>
      <li>
        <span className={styles.keyPlaced} />
        placed by the tracker, {placedCount} of the {jointCount}
      </li>
    </ul>
    <table className={styles.joints}>
      <caption className="visually-hidden">
        The {jointCount} OpenXR joints of one hand, and the MediaPipe landmark each one copies
      </caption>
      <tbody>
        {hand.map((row) => (
          <tr key={row.part}>
            <th scope="row">{row.part}</th>
            <td>
              <ul className={styles.row}>
                {row.joints.map((joint) => (
                  <li key={joint.name} className={joint.from === undefined ? styles.placed : styles.copied}>
                    <span className={styles.jointName}>{joint.name}</span>
                    <span className={styles.jointFrom}>
                      {joint.from === undefined ? "placed" : joint.from}
                      {joint.from !== undefined && <span className="visually-hidden"> (MediaPipe landmark)</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </CaseFigure>
)

// ---- Critical point 2: the shared memory block, to scale ----

// docs/SHM_PROTOCOL.md: PhtHeader 32 bytes, then two PhtHand of 1 064 bytes (a 24-byte hand header and 26
// joints of 40 bytes). Every width below is a byte count.
const HEADER = 32
const HAND_HEADER = 24
const JOINT = 40
const JOINTS = 26
const HAND = HAND_HEADER + JOINTS * JOINT
const BLOCK = HEADER + 2 * HAND

const bytes = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")

export const BlockFigure = ({ title }: { title: string }) => (
  <CaseFigure
    label={title}
    reveal
    revealAt={0.5}
    caption="Widths are to scale. The tracker alone writes the block, and the layer only reads it."
    source={{ label: "docs/SHM_PROTOCOL.md", href: `${repo}/blob/main/docs/SHM_PROTOCOL.md` }}
  >
    <p className={styles.partLabel}>
      The block, {bytes(BLOCK)} bytes, named <code className={styles.inlineCode}>Local\psvr2_handtrack_v1</code>
    </p>
    <div className={styles.strip} role="img" aria-label={`A ${HEADER}-byte header, then the left hand and the right hand, ${bytes(HAND)} bytes each.`}>
      <span className={styles.header} style={{ flexGrow: HEADER }} />
      <span className={styles.hand} style={{ flexGrow: HAND }}>
        Left hand, {bytes(HAND)}
      </span>
      <span className={styles.hand} style={{ flexGrow: HAND }}>
        Right hand, {bytes(HAND)}
      </span>
    </div>
    <p className={styles.headerNote}>
      Header, {HEADER} bytes: a magic number, the version, the size, the tracker’s process id, the sequence counter and
      its clock rate
    </p>
    <p className={styles.partLabel}>
      Each hand has a {HAND_HEADER}-byte header, then {JOINTS} joints of {JOINT} bytes
    </p>
    <div className={styles.strip} role="img" aria-label={`One hand: a ${HAND_HEADER}-byte header, then ${JOINTS} joints of ${JOINT} bytes each.`}>
      <span className={styles.header} style={{ flexGrow: HAND_HEADER }} />
      {Array.from({ length: JOINTS }, (_, index) => (
        <span key={index} className={styles.joint} style={{ flexGrow: JOINT }} />
      ))}
    </div>
    <div className={styles.writer}>
      <p className={styles.partLabel}>Each write</p>
      <Flow
        label="How the tracker writes a sample, in order"
        reveal
        steps={[
          { title: "Counter + 1", detail: "now odd, a write is under way" },
          { title: "Both hands", detail: `${bytes(2 * HAND)} bytes copied in` },
          { title: "Counter + 1", detail: "even again, the sample is complete" },
        ]}
      />
      <p className={styles.reader}>
        The layer keeps a copy only if the counter reads the same even value before and after it. Otherwise it tries
        again, up to eight times, then keeps its last good copy.
      </p>
    </div>
  </CaseFigure>
)

// ---- Critical point 3: from the camera exposure to the app, on one PC ----

// README.md, "How it works" and "Performance" (measured on one PC); docs/SHM_PROTOCOL.md, "Staleness".
const SCALE = 100
const at = (ms: number) => `${((ms / SCALE) * 100).toFixed(3)}%`

type Mark = { label: string; from: number; to?: number; value: string }

const marks: Mark[] = [
  { label: "Frame readable in the PS VR2 driver’s buffer", from: 20, value: "about 20 ms" },
  { label: "Hands published", from: 27, to: 34, value: "27 to 34 ms" },
  { label: "Hands published next to a heavy VR app", from: 45, value: "about 45 ms" },
]
const STALE = 100
const ticks = [0, 20, 40, 60, 80, 100]

export const LatencyFigure = ({ title }: { title: string }) => (
  <CaseFigure
    label={title}
    caption={
      <>
        Zero is the moment the camera exposes the frame. Measured on one PC. The {STALE} ms rule is in{" "}
        <ExtLink href={`${repo}/blob/main/docs/SHM_PROTOCOL.md#semantics`} small>
          docs/SHM_PROTOCOL.md
        </ExtLink>
        .
      </>
    }
    source={{ label: "README, Performance", href: `${repo}#performance` }}
  >
    <ol className={styles.timeline}>
      {marks.map((mark) => (
        <li key={mark.label} className={styles.lane}>
          <span className={styles.laneLabel}>
            {mark.label}
            <span className={styles.laneValue}>{mark.value}</span>
          </span>
          <span className={styles.track} aria-hidden="true">
            <span className={styles.stale} style={{ left: at(STALE) }} />
            {mark.to === undefined ? (
              <span className={styles.dot} style={{ left: at(mark.from) }} />
            ) : (
              <span className={styles.range} style={{ left: at(mark.from), width: at(mark.to - mark.from) }} />
            )}
          </span>
        </li>
      ))}
      <li className={styles.lane}>
        <span className={styles.laneLabel}>
          Older than this, the layer reports the hand as lost
          <span className={styles.laneValue}>{STALE} ms</span>
        </span>
        <span className={styles.track} aria-hidden="true">
          <span className={`${styles.stale} ${styles.staleMarked}`} style={{ left: at(STALE) }} />
        </span>
      </li>
    </ol>
    <div className={styles.axis} aria-hidden="true">
      <span className={styles.axisSpacer} />
      <span className={styles.axisTicks}>
        {ticks.map((tick) => (
          <span key={tick} style={{ left: at(tick) }}>
            {tick}
          </span>
        ))}
        <span className={styles.axisUnit}>ms after exposure</span>
      </span>
    </div>
  </CaseFigure>
)
