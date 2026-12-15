import React from "react"
import Picture from "../picture"
import { bootSteps, patchExcerpt, scenariosSource, wheelExample, wheelGrabSteps } from "../../data/cloudpunk-harness"
import type { FileExcerpt } from "../../data/cloudpunk-harness"
import { images } from "../../data/images.generated"
import { CaseFigure, CodeLines, ExtLink, FigureLabel, SHOT_SIZES, stepStyle } from "./primitives"
import * as styles from "./cloudpunk.module.css"

const repo = "https://github.com/NathanKneT/CloudpunkVRevival"
const stepsFolder = `${repo}/blob/main/tests/steps`

// ---- Real files, as code ----

// One line of a file, lightly marked: a comment is faint; in a step file the command (its first
// word) is bright and its arguments plain. No accent colour: nothing here is "now".
const marked = (line: string, steps: boolean) => {
  const trimmed = line.trimStart()
  if (trimmed.startsWith("#") || trimmed.startsWith("//")) return <span className={styles.comment}>{line}</span>
  if (!steps) return line
  const space = line.indexOf(" ")
  if (space < 0) return <span className={styles.command}>{line}</span>
  return (
    <>
      <span className={styles.command}>{line.slice(0, space)}</span>
      {line.slice(space)}
    </>
  )
}

/**
 * Lines of a file from the public repository, unchanged, with their line numbers, under the file's
 * path (a link to those lines on GitHub). Long lines wrap under their own number: nothing scrolls.
 */
const FileLines = ({ file, label }: { file: FileExcerpt; label: string }) => {
  const steps = file.path.endsWith(".txt")
  return (
    <div className={styles.file}>
      <p className={styles.fileName}>
        <ExtLink href={file.href} small>
          {label}
        </ExtLink>
      </p>
      <pre className={styles.code}>
        <code>
          {file.lines.map((line, index) => (
            <span key={index} className={styles.codeLine}>
              <span className={styles.lineNumber} aria-hidden="true">
                {file.firstLine + index}
              </span>
              <span className={styles.lineText}>{line ? marked(line, steps) : "\u00a0"}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}

// ---- Critical point 1: the code that adds "OpenVR" to globalgamemanagers ----

// The game's own file is not public, so its bytes cannot be shown: the figure is the patch's code.
export const BytesFigure = ({ title }: { title: string }) => (
  <CaseFigure
    label={title}
    className={styles.files}
    caption="The patch puts “OpenVR” first in the device list and writes the list back into the BuildSettings object. Other objects are copied as they are."
  >
    <FileLines file={patchExcerpt} label="GlobalGameManagersPatch.cs, lines 65 to 77" />
  </CaseFigure>
)

// ---- Critical point 2: the wheel ignores a hand that loses tracking ----

// Five lines of tests/steps/36-wheel.txt, as they are in the file, with the notes of
// src/data/cloudpunk-harness.ts. The marked one is the state the gauge shows.
const wheelLines = ["cmd wheel grab both", "cmd wheel turn 45", "cmd wheel jump left", "cmd wheel freeze left", "cmd wheel"].map(
  (line) => {
    const step = wheelExample.steps.find((candidate) => candidate.line === line)
    if (!step) throw new Error(`36-wheel.txt has no line "${line}"`)
    return step.line === "cmd wheel"
      ? { line: step.line, note: "Log the wheel’s state and run the checks." }
      : { line: step.line, note: step.note }
  },
)

// Where the gauge's marker sits, from −35° to +35°: illustrative, and the caption says so.
const MARKER = 0.64

export const WheelFigure = ({ title }: { title: string }) => (
  <CaseFigure
    label={title}
    reveal
    revealAt={0.5}
    caption="The marker position is illustrative. The 35° stop is the mod’s default."
    source={{ label: "tests/steps/36-wheel.txt", href: `${stepsFolder}/36-wheel.txt` }}
  >
    <div className={styles.wheel}>
      <div
        className={styles.gauge}
        role="img"
        aria-label="Steering gauge from minus 35 to plus 35 degrees. The left hand has lost tracking and is ignored. The wheel holds its angle."
      >
        <div className={styles.hands}>
          <span className={`${styles.hand} ${styles.handLost}`} data-step="rise" style={stepStyle(0, 350)}>
            <strong>Left hand</strong>
            tracking jumped, ignored
          </span>
          <span className={`${styles.hand} ${styles.handOn}`} data-step="rise" style={stepStyle(120, 350)}>
            <strong>Right hand</strong>
            on the rim, steering
          </span>
        </div>
        <div>
          <div className={styles.dial}>
            <span className={styles.dialTrack} data-step="draw-x" style={stepStyle(250, 450)} />
            <span className={styles.dialStop} style={{ left: 0 }} />
            <span className={styles.dialStop} style={{ right: 0 }} />
            <span className={styles.dialZero} />
            <span className={styles.dialMarkerAt} style={{ left: `${MARKER * 100}%` }}>
              <span className={styles.dialMarker} data-step="fade" style={stepStyle(700, 300)} />
            </span>
          </div>
          <div className={styles.dialScale}>
            <span>−35°, the stop</span>
            <span>0°</span>
            <span>+35°, the stop</span>
          </div>
        </div>
      </div>
      <div className={styles.wheelLines}>
        <FigureLabel><code>tests/steps/36-wheel.txt</code>, five of its lines</FigureLabel>
        <CodeLines lines={wheelLines} marked={[2]} />
      </div>
    </div>
  </CaseFigure>
)

// ---- Critical point 3: a real scenario file, and a capture a scenario saves ----

export const ScenariosFigure = ({ title }: { title: string }) => (
  <CaseFigure
    label={title}
    className={styles.files}
    caption="The first scenario file, replayed on SteamVR’s null headset driver."
    source={{ label: "tests/steps", href: scenariosSource }}
  >
    <FileLines file={bootSteps} label="tests/steps/01-boot.txt, the whole file" />
    <div className={styles.opened}>
      <div className={styles.openedLines}>
        <FileLines file={wheelGrabSteps} label="tests/steps/36-wheel.txt, lines 28 to 32" />
      </div>
      <figure className={styles.openedShot}>
        <span className={styles.shotFrame}>
          <Picture
            image={images.caseCloudpunkWheelGrab}
            alt="The harness capture 36-wheel-grab: both voxel hands on the HOVA’s wheel, seen in SteamVR’s null headset window, one view per eye"
            sizes={SHOT_SIZES}
          />
        </span>
        <figcaption>The capture saved by these lines. A developer command places the hands, so no controller is needed.</figcaption>
      </figure>
    </div>
  </CaseFigure>
)
