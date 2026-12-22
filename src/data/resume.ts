// The resume page's own words (src/pages/resume.tsx). Roles, teaching, education and skills come from
// experience.ts; titles and stacks of the projects from projects.ts.
// The PDF (static/nathan-rihet-resume.pdf) is built from these words: npm run resume-pdf, then
// npm run resume-text (the engineering filter reads its words).

import { education, mainSkillGroups, roles, skillLine, spokenLanguages, teaching } from "./experience"
import { getProject, statusLabel } from "./projects"
import type { ProjectSlug } from "./projects"

export const resumeHeadline = "Full Stack Engineer · Osaka, Japan"

export const resumeParts = {
  profile: "Profile",
  skills: "Technical skills",
  spokenLanguages: "Spoken Languages",
  experience: "Experience",
  teaching: "Teaching",
  education: "Education",
  projects: "Selected engineering projects",
}

export const resumeProfile =
  "Full Stack Engineer at Rokken in Osaka. I build client web applications in TypeScript, Next.js, Python and FastAPI on PostgreSQL and AWS. Before that I built enterprise generative AI applications at Capgemini. On my own time I work on rendering code in C++ and VR mods in C#."

// Side projects on the resume: the three on the home page, in its order, then Kororo last for the web stack.
// VRTRAKILL's bullets: its case study in projects.ts (problem, streamer view, the 18 test hooks).
export const selectedProjects: Array<{
  slug: ProjectSlug
  subtitle: string
  bullets: string[]
}> = [
  {
    slug: "duskonvita",
    subtitle: "Native PS Vita port of a decompiled GameCube game",
    bullets: [
      "Built the Vita side of a native port of the decompiled game: a renderer that turns GameCube GX commands into GXM draws, plus audio, input and memory.",
      "Raised an open-field scene from 18.3 to 29.1 FPS on the console. Fast paths are checked against the original code in a verify mode, and the measured runs are logged in a public file.",
    ],
  },
  {
    slug: "cloudpunk-vrevival",
    subtitle: "VR mod for Cloudpunk",
    bullets: [
      "Added VR to a shipped Unity 2018 IL2CPP game without its source: a BepInEx preloader patch turns on OpenVR, then the mod drives the game’s own cameras and input from the headset.",
      "Built an in-game test harness that replays scripted scenarios on SteamVR’s null headset driver, so changes are checked without wearing a headset.",
    ],
  },
  {
    slug: "vrtrakill",
    subtitle: "VR mod for ULTRAKILL",
    bullets: [
      "Updated the community VR mod for the game’s current Steam version and fixed the issues players reported most. Releases are signed and ship with a one-click installer.",
      "Added a steady streamer camera that renders at 60 fps into its own texture while the headset keeps 90 or 120 Hz. Built 18 test hooks that run checks inside a real level.",
    ],
  },
  {
    slug: "kororo",
    subtitle: "Browser-based 3D puzzle game",
    bullets: [
      "Built a 3D puzzle game where players push and pull blocks to create a path, with a deterministic simulation separated from rendering.",
      "Implemented undo and replay, level solving and validation in Web Workers, Vitest tests, keyboard and touch controls, and adaptive rendering quality.",
    ],
  },
]

/**
 * Every word the resume page prints, its headings and data included (not its buttons and links).
 * The engineering filter says a name "is not on my resume" only when it is nowhere in here.
 */
export const resumeText = () =>
  [
    resumeHeadline,
    ...Object.values(resumeParts),
    resumeProfile,
    ...mainSkillGroups().flatMap((group) => [group.area, skillLine(group)]),
    ...spokenLanguages.map((language) => `${language.name} (${language.level})`),
    ...roles.flatMap((role) => [
      role.company,
      role.title,
      role.note ?? "",
      role.period,
      role.location,
      ...role.highlights.map((highlight) => highlight.text),
    ]),
    teaching.institution,
    teaching.title,
    teaching.period,
    teaching.location,
    ...teaching.bullets,
    ...education.flatMap((entry) => [entry.degree, entry.school, entry.years, entry.place]),
    ...selectedProjects.flatMap((entry) => {
      const project = getProject(entry.slug)
      return [
        project.title,
        `${entry.subtitle} · ${statusLabel[project.status]}`,
        project.year ?? "",
        `Stack: ${project.stack.join(", ")}`,
        ...entry.bullets,
      ]
    }),
  ]
    .filter(Boolean)
    .join("\n")
