import React from "react"
import LoopVideo from "../loop-video"
import { CaseFigure, CodeLines } from "./primitives"
import { loops } from "./media"
import * as cases from "./cases.module.css"
import * as styles from "./sulfur-vr.module.css"

const repo = "https://github.com/NathanKneT/SulfurSanctumVR/blob/main/src/SulfurVR"

// ---- Critical point 1: the weapon rosary, from the repository's own GIF ----

export const RosaryFigure = ({ title }: { title: string }) => (
  <CaseFigure
    label={title}
    caption="The GIF from the repository, 3.5 seconds. It ends with a Molotov in the hand."
    source={{ label: "Hands/Rosary.cs", href: `${repo}/Hands/Rosary.cs` }}
  >
    <div className={cases.videoFrame}>
      <LoopVideo cover={loops.sulfurRosary} poster={loops.sulfurRosary.poster} name="SULFUR VR weapon rosary" />
    </div>
  </CaseFigure>
)

// ---- Critical point 2: how hard a throw goes, for the speed of the hand ----

// Hands/Throwing.cs, Strength(): the share of the game's own throw speed is (hand speed / full)^1.3, at most 1.
// `full` is the ThrowFullSpeed setting, 5 m/s by default (VRConfig.cs). Projectiles (knives, the snowball...) are
// full at 70 % of it and never under 40 %. Under MinThrowSpeed, 1 m/s, letting go is not a throw: the item stays
// in the hand. Nothing here is measured: the curves are the mod's own formula, drawn at its default setting.
const FULL_SPEED = 5
const EXPONENT = 1.3
const PROJECTILE_SHARE = 0.7
const PROJECTILE_FLOOR = 0.4
const MIN_THROW = 1

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const bodyStrength = (speed: number) => clamp01((speed / FULL_SPEED) ** EXPONENT)
const projectileStrength = (speed: number) =>
  Math.max(PROJECTILE_FLOOR, clamp01((speed / (FULL_SPEED * PROJECTILE_SHARE)) ** EXPONENT))

// The plot: 0 to 6 m/s across, 0 to 100 % up. The SVG is stretched to the plot's box (its text is HTML
// over it), so the lines keep 2 px whatever the width.
const MAX_SPEED = 6
const W = 600
const H = 100
const x = (speed: number) => (speed / MAX_SPEED) * W
const y = (share: number) => H - share * H
const left = (speed: number) => `${((speed / MAX_SPEED) * 100).toFixed(3)}%`
const bottom = (share: number) => `${(share * 100).toFixed(3)}%`

const curve = (strength: (speed: number) => number) => {
  const points: string[] = []
  for (let step = 0; step <= 120; step += 1) {
    const speed = MIN_THROW + ((MAX_SPEED - MIN_THROW) * step) / 120
    points.push(`${x(speed).toFixed(2)},${y(strength(speed)).toFixed(2)}`)
  }
  return `M${points.join(" L")}`
}

const TOSS = 2
const tossShare = bodyStrength(TOSS)
const percent = (share: number) => `${Math.round(share * 100)}%`
const speedTicks = [0, 1, 2, 3, 4, 5, 6]
const shareTicks = [0, 0.5, 1]

const KeyLine = ({ dashed }: { dashed?: boolean }) => (
  <svg width="20" height="8" viewBox="0 0 20 8" aria-hidden="true" focusable="false">
    <path d="M0 4 H20" className={dashed ? styles.lineProjectile : styles.lineBody} />
  </svg>
)

export const ThrowFigure = ({ title }: { title: string }) => (
  <CaseFigure
    label={title}
    caption={`Drawn from the formula in the mod at its default setting, a full throw at ${FULL_SPEED} m/s. Players can set it from 2.5 to 9 m/s.`}
    source={{ label: "Hands/Throwing.cs", href: `${repo}/Hands/Throwing.cs` }}
  >
    <ul className={styles.key}>
      <li>
        <KeyLine />
        Grenades, dynamite, a Molotov: full at {FULL_SPEED} m/s
      </li>
      <li>
        <KeyLine dashed />
        Knives, flicked from the wrist: full at {FULL_SPEED * PROJECTILE_SHARE} m/s, never under {percent(PROJECTILE_FLOOR)}
      </li>
    </ul>
    <div className={styles.throwChart}>
      <div className={styles.yAxis} aria-hidden="true">
        {shareTicks.map((share) => (
          <span key={share} style={{ bottom: bottom(share) }}>
            {percent(share)}
          </span>
        ))}
      </div>
      <div className={styles.plot}>
        <span className={styles.still} style={{ width: left(MIN_THROW) }} aria-hidden="true" />
        <svg className={styles.curves} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
          {shareTicks.map((share) => (
            <path key={share} d={`M0 ${y(share)} H${W}`} className={styles.grid} />
          ))}
          <path d={curve(projectileStrength)} className={styles.lineProjectile} />
          <path d={curve(bodyStrength)} className={styles.lineBody} />
        </svg>
        <span className={styles.stillLabel} aria-hidden="true">
          Under {MIN_THROW} m/s the item stays in the hand
        </span>
        <span className={styles.toss} style={{ left: left(TOSS), bottom: bottom(tossShare) }} aria-hidden="true" />
        <span className={styles.tossLabel} style={{ left: left(TOSS), bottom: bottom(tossShare) }} aria-hidden="true">
          A {TOSS} m/s toss: {percent(tossShare)}
        </span>
      </div>
      <div className={styles.xAxis} aria-hidden="true">
        {speedTicks.map((speed) => (
          <span key={speed} style={{ left: left(speed) }}>
            {speed}
          </span>
        ))}
      </div>
      <p className={styles.xTitle} aria-hidden="true">
        Hand speed at release, m/s
      </p>
      <p className={styles.yTitle} aria-hidden="true">
        Share of the game’s own throw speed
      </p>
    </div>
    <p className="visually-hidden">
      Share of the game’s throw speed for the hand’s speed at release. Under {MIN_THROW} m/s there is no throw. Grenades
      and other bodies: {percent(bodyStrength(2))} at 2 m/s, {percent(bodyStrength(3))} at 3, {percent(bodyStrength(4))} at
      4, full from {FULL_SPEED} m/s. Knives: never under {percent(PROJECTILE_FLOOR)}, {percent(projectileStrength(3))} at 3
      m/s, full from {FULL_SPEED * PROJECTILE_SHARE} m/s.
    </p>
  </CaseFigure>
)

// ---- Critical point 3: recoil in the gun, never in the view ----

// Four lines as they are in the source (GunRecoil.cs lines 30, 47 and 155; TwoHand.cs line 60, read on
// 2026-12-15). The marked one is the kick of one shot.
const recoilLines = [
  {
    line: "public const float BaseScale = 0.7f;",
    note: "Each shot lifts the gun by 70% of the flat game’s camera kick. The full kick was a bit strong in the headset.",
  },
  {
    line: "private const float MaxClimb = 35f;",
    note: "The gun stops climbing 35 degrees above the hand’s aim.",
  },
  {
    line: "public const float RecoilFactor = 0.5f;",
    note: "From TwoHand.cs. With both hands on a two-handed gun, each kick is halved.",
  },
  {
    line: "float k = amount * BaseScale * Strength * (two ? TwoHand.RecoilFactor : 1f);",
    note: "One shot’s kick in degrees. Amount is the game’s own kick for that gun, Strength the player’s recoil setting.",
  },
]

export const RecoilFigure = ({ title }: { title: string }) => (
  <CaseFigure label={title} source={{ label: "Hands/GunRecoil.cs", href: `${repo}/Hands/GunRecoil.cs` }}>
    <p className={styles.fileLabel}>Four lines from the source, unedited</p>
    <CodeLines lines={recoilLines} marked={[3]} />
  </CaseFigure>
)
