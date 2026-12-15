// Career data: roles, teaching, education and one skills list.
// The resume page, the About page's stack, the engineering page's Rokken block and the home hero read from here.
// The PDF (static/nathan-rihet-resume.pdf) is built from this data: npm run resume-pdf, then
// npm run resume-text.
//
// Facts only. A technology is listed with the contexts where it was really used: a role, the teaching
// post, or a project slug from projects.ts. An empty list means the context is still to be confirmed.

import { getProject } from "./projects"
import type { ProjectSlug } from "./projects"
import { stats } from "./stats"

export type RoleId = "rokken" | "freelance" | "capgemini" | "cawita"

// Where a skill was used: a role, the teaching post, this site, or a project.
export type ContextId = RoleId | "uca-teaching" | "portfolio" | ProjectSlug

// An organisation's mark, shown beside its name on the engineering page and the home timeline: a
// file in static/logos/, or "site" for this site's own "NR." mark (freelance work). Each file is the
// organisation's own mark in one tone (--text, its own shades kept as opacity), taken from its site:
//   rokken.png          rokken.tech, the black-and-white logo (rokken_logo_bw.png), mid tones lifted
//   univ-cotedazur.svg  univ-cotedazur.fr, "Nos logos", 2-line pack, white web SVG: the dot symbol
//   capgemini.svg       capgemini.com, the spade of its small-screen logo (capgemini-mobile-logo-white.svg)
//   cawita.png          cawita.com, the lion of its site icon (Favicon_cawita.png), without its dark disc
export type OrgMarkSource = "site" | `/logos/${string}`

export type RoleHighlight = {
  // Short topic, shown as a label on the engineering page.
  topic: string
  // Full sentence, shown as a bullet on the resume.
  text: string
}

export type Role = {
  id: RoleId
  company: string
  // The company's website, opened in a new tab from its mark and its name. None for freelance work.
  website?: string
  mark: OrgMarkSource
  title: string
  // ISO months, for the career timeline. No end: current role.
  start: string
  end?: string
  period: string
  location: string
  // One line under the title, for what the dates alone do not say.
  note?: string
  highlights: RoleHighlight[]
  // A few keywords for the home page's "Current focus" block.
  focus?: string[]
  // Technologies named for this role, in the order they are shown.
  stack: string[]
  // Projects that belong to this role; their case studies are linked where there is one.
  projects?: ProjectSlug[]
}

export const roles: Role[] = [
  {
    id: "rokken",
    company: "Rokken",
    // Rokken Inc., Osaka. The address picks the visitor's language (/en, /fr or /ja).
    website: "https://rokken.tech/",
    mark: "/logos/rokken.png",
    title: "Full Stack Engineer",
    start: "2025-09",
    period: "Sep 2025 – present",
    location: "Osaka, Japan",
    focus: [
      "Resumable video uploads",
      "Versioned human review",
      "PostgreSQL-backed GPU scheduler",
      "Temporal workflows",
    ],
    highlights: [
      {
        topic: "Application",
        text: "Wrote the spec with each client and made the product decisions. Built the application myself in Next.js and FastAPI on PostgreSQL and set up the AWS infrastructure.",
      },
      {
        topic: "Review platform",
        text: "Built the full-stack application around existing video-analysis pipelines: resumable uploads, secure playback, versioned human review and access-controlled sharing.",
      },
      {
        topic: "GPU scheduler",
        text: "Designed and implemented a PostgreSQL-backed GPU scheduler with fair capacity sharing between tenants, bounded admission, idempotent requests and worker draining.",
      },
      {
        topic: "Workflows",
        text: "Built background workflows with Temporal and PostgreSQL that handle retries, cancellation and failure recovery.",
      },
      {
        topic: "Tests and CI",
        text: "Expanded pytest and Cypress coverage and improved GitHub Actions pipelines with targeted test execution and Docker build caching.",
      },
    ],
    stack: [
      "TypeScript",
      "Next.js",
      "Python",
      "FastAPI",
      "PostgreSQL",
      "Temporal",
      "Docker",
      "OpenTofu",
      "pytest",
      "Cypress",
      "GitHub Actions",
    ],
  },
  {
    id: "freelance",
    company: "Freelance",
    // This site's mark, and no link: the freelance work's website is this one.
    mark: "site",
    title: "Full Stack Developer",
    start: "2024-05",
    end: "2025-08",
    period: "May 2024 – Aug 2025",
    location: "Remote",
    note: "Alongside Capgemini until Mar 2025",
    highlights: [
      {
        topic: "Client work",
        text: "Delivered client web applications, covering requirements, custom APIs, authentication, dashboards and deployment.",
      },
      {
        topic: "DocsRetriever",
        text: "Built and launched DocsRetriever, a B2B document-search SaaS using Next.js, NestJS, FastAPI and MongoDB. Maintained and supported it through Aug 2025; now offline.",
      },
    ],
    stack: ["Next.js", "NestJS", "FastAPI", "MongoDB"],
    projects: ["docs-retriever"],
  },
  {
    id: "capgemini",
    company: "Capgemini",
    website: "https://www.capgemini.com/",
    mark: "/logos/capgemini.svg",
    title: "Software Engineer",
    start: "2024-04",
    end: "2025-03",
    period: "Apr 2024 – Mar 2025",
    location: "Valbonne, France",
    highlights: [
      {
        topic: "Generative AI",
        text: "Developed enterprise generative-AI applications with React, Python, FastAPI and LangChain, first during an internship and then in a full-time role.",
      },
      {
        topic: "Migration",
        text: "Migrated backend services from Flask to FastAPI, reducing p95 latency from 500 ms to 200 ms.",
      },
      {
        topic: "Retrieval and delivery",
        text: "Implemented hybrid document retrieval and automated Azure deployments with Docker, Terraform and CI/CD.",
      },
    ],
    stack: [
      "React",
      "Python",
      "FastAPI",
      "Flask",
      "LangChain",
      "Azure",
      "Docker",
      "Terraform",
      "CI/CD",
    ],
  },
  {
    id: "cawita",
    company: "Cawita Technologies",
    website: "https://www.cawita.com/",
    mark: "/logos/cawita.png",
    title: "Full Stack Developer",
    start: "2022-09",
    end: "2023-08",
    period: "Sep 2022 – Aug 2023",
    location: "Antibes, France",
    highlights: [
      {
        topic: "Applications",
        text: "Developed and maintained full-stack applications and REST APIs with MongoDB, Express, Angular and Node.js.",
      },
      {
        topic: "Delivery",
        text: "Automated deployment workflows with Jenkins, Bash and Linux-based infrastructure.",
      },
    ],
    stack: [
      "MongoDB",
      "Express",
      "Angular",
      "Node.js",
      "REST APIs",
      "Jenkins",
      "Bash",
      "Linux",
    ],
  },
]

export const getRole = (id: RoleId) => {
  const role = roles.find((candidate) => candidate.id === id)

  if (!role) {
    throw new Error(`Unknown role: ${id}`)
  }

  return role
}

export const currentRole = () => getRole("rokken")

export const teaching = {
  id: "uca-teaching" as const,
  institution: "Université Côte d’Azur",
  website: "https://univ-cotedazur.fr/",
  mark: "/logos/univ-cotedazur.svg" as OrgMarkSource,
  title: "Academic Instructor · Conversational Agents",
  start: "2024-12",
  end: "2025-01",
  period: "Dec 2024 – Jan 2025",
  location: "Nice, France",
  bullets: [
    "Designed and delivered seven practical workshops to more than 20 Master’s students.",
    "Created hands-on material covering Python, FastAPI, LangChain, REST APIs and LLM application development.",
  ],
  stack: ["Python", "FastAPI", "LangChain", "REST APIs"],
  project: "conversational-agents-course" as ProjectSlug,
  materialsUrl: "https://github.com/NathanKneT/Master-AI-Chatbot-Course-2024",
}

// ---- Home page, career section (design-phase.md §11; approved copy: copy-review.md §1) ----

// The entries of the home timeline and of the list under it: the four roles and the teaching post.
export type CareerEntryId = RoleId | "uca-teaching"

// The order of the list under the timeline: the current role first, then by start date, newest first.
export const careerOrder: CareerEntryId[] = ["rokken", "uca-teaching", "freelance", "capgemini", "cawita"]

const highlightTexts = (id: RoleId, topics: string[]) =>
  getRole(id)
    .highlights.filter((highlight) => topics.includes(highlight.topic))
    .map((highlight) => highlight.text)

// One line of proof per entry, and what its open panel says. Capgemini leaves out the p95
// migration (taken off the home page, 2026-11-20); the sentence stays above for the resume.
export const careerHighlights: Record<CareerEntryId, { proof: string; panel: string[] }> = {
  rokken: {
    proof: "Current role",
    panel: [
      "At Rokken I write the spec with each client and make the product decisions. I build it myself in Next.js and FastAPI on PostgreSQL and set up the AWS infrastructure, and it has to hold up when several clients run GPU work at once.",
    ],
  },
  "uca-teaching": {
    proof: "7 workshops · 20+ students",
    panel: teaching.bullets,
  },
  freelance: {
    proof: "Client web applications · DocsRetriever SaaS",
    panel: highlightTexts("freelance", ["Client work", "DocsRetriever"]),
  },
  capgemini: {
    proof: "Enterprise generative-AI applications",
    panel: highlightTexts("capgemini", ["Generative AI", "Retrieval and delivery"]),
  },
  cawita: {
    proof: "Full-stack applications and REST APIs",
    panel: highlightTexts("cawita", ["Applications", "Delivery"]),
  },
}

// The exchange year at Université Laval, drawn on the home timeline. Education gives years only
// (2023–2024): the box fills the gap between Cawita and Capgemini, as on the approved canvas.
export const exchangeYear = {
  school: "Université Laval",
  place: "Canada",
  start: "2023-09",
  end: "2024-03",
}

export const education = [
  {
    degree: "Master’s in Applied Artificial Intelligence (MIAGE)",
    school: "Université Côte d’Azur",
    place: "France",
    years: "2022–2024",
  },
  {
    degree: "Computer Science Exchange · AI Specialization",
    school: "Université Laval",
    place: "Canada",
    years: "2023–2024",
  },
  {
    degree: "Bachelor’s in Computer Methods Applied to Business Management",
    school: "Université Côte d’Azur",
    place: "France",
    years: "2021–2022",
  },
]

// Facts for the home page's proof strip, each with its public source when there is one. Counts come
// from the fetched stats (src/data/stats.ts), never typed by hand. Approved by the owner (2026-12-15).
const count = (n: number) => n.toLocaleString("en-US")

export type ProofPoint = { value: string; label: string; href?: string }

export const proofPoints: ProofPoint[] = [
  {
    // capgemini highlight above: the Flask to FastAPI migration. Internal work, nothing public to link.
    value: "500 → 200 ms",
    label: "p95 latency after I moved Capgemini services from Flask to FastAPI",
  },
  {
    // Every file of every GitHub release.
    value: `${count(stats.github.DuskOnVita.downloads)} downloads`,
    label: "of DuskOnVita, my open-source C++ renderer for PS Vita",
    href: "https://github.com/NathanKneT/DuskOnVita/releases",
  },
  {
    // Thunderstore (every version) plus every GitHub release file.
    value: `${count(stats.thunderstore.VRTRAKILL.downloads + stats.github.VRTRAKILL.downloads)} downloads`,
    label: "VRTRAKILL (VR for ULTRAKILL) on Thunderstore and GitHub",
    href: stats.thunderstore.VRTRAKILL.url,
  },
  {
    // CompoundVR's own tier and wording, checked 2026-12-15.
    value: "Tier A",
    label: "Cloudpunk VRevival, rated Recommended on CompoundVR",
    href: "https://compoundvr.com/games/cloudpunk",
  },
]

export type Skill = {
  // Canonical spelling, as a recruiter or an ATS would search for it.
  name: string
  usedIn: ContextId[]
  // Named only on its project's page: left out of the resume and About lists to keep them short.
  detail?: true
}

export type SkillGroup = {
  area: string
  skills: Skill[]
}

// Curated with the owner (2026-11-26): only what carries weight and can be defended in an interview; tool details stay in the case-study text.
// Sources: the role bullets above, the About page (AWS services), and each project's stack in projects.ts.
export const skillGroups: SkillGroup[] = [
  {
    area: "Languages",
    skills: [
      {
        name: "TypeScript",
        usedIn: ["rokken", "docs-retriever", "kororo", "narrative-forge"],
      },
      // Confirmed by the owner (2026-11-20): Cawita Technologies.
      { name: "JavaScript", usedIn: ["cawita"] },
      {
        name: "Python",
        usedIn: [
          "rokken",
          "capgemini",
          "uca-teaching",
          "docs-retriever",
          "duskonvita",
          "rtht-3d",
          "psvr2-handtrack",
        ],
      },
      { name: "SQL", usedIn: ["rokken"] },
      { name: "C#", usedIn: ["cloudpunk-vrevival", "vrtrakill", "sulfur-vr"] },
      { name: "C++", usedIn: ["duskonvita", "psvr2-handtrack"] },
    ],
  },
  {
    area: "Frontend",
    skills: [
      { name: "React", usedIn: ["rokken", "capgemini", "kororo"] },
      {
        name: "Next.js",
        usedIn: ["rokken", "docs-retriever", "kororo", "narrative-forge"],
      },
      { name: "Angular", usedIn: ["cawita"] },
      { name: "Three.js", usedIn: ["kororo"] },
      { name: "React Three Fiber", usedIn: ["kororo"] },
      { name: "Web Workers", usedIn: ["kororo"] },
    ],
  },
  {
    area: "Backend & Data",
    skills: [
      {
        name: "FastAPI",
        usedIn: ["rokken", "capgemini", "uca-teaching", "docs-retriever"],
      },
      { name: "Node.js", usedIn: ["cawita"] },
      { name: "NestJS", usedIn: ["freelance", "docs-retriever"] },
      { name: "Express", usedIn: ["cawita"] },
      { name: "Flask", usedIn: ["capgemini"] },
      { name: "PostgreSQL", usedIn: ["rokken"] },
      { name: "MongoDB", usedIn: ["cawita", "freelance", "docs-retriever"] },
      { name: "REST APIs", usedIn: ["cawita", "uca-teaching"] },
      { name: "Keycloak", usedIn: ["docs-retriever"] },
      { name: "SSE", usedIn: ["docs-retriever"] },
    ],
  },
  {
    area: "Cloud & Delivery",
    skills: [
      // Confirmed by the owner (2026-11-20): AWS and its two services at Rokken.
      { name: "AWS", usedIn: ["rokken"] },
      { name: "Amazon S3", usedIn: ["rokken"] },
      { name: "Amazon ECS", usedIn: ["rokken"] },
      { name: "Azure", usedIn: ["capgemini"] },
      { name: "Docker", usedIn: ["rokken", "capgemini", "duskonvita"] },
      { name: "Terraform", usedIn: ["capgemini"] },
      // Confirmed by the owner (2026-12-15): AWS provisioning at Rokken.
      { name: "OpenTofu", usedIn: ["rokken"] },
      { name: "GitHub Actions", usedIn: ["rokken"] },
      { name: "Jenkins", usedIn: ["cawita"] },
      { name: "CI/CD", usedIn: ["rokken", "capgemini", "cawita"] },
      { name: "Linux", usedIn: ["cawita"] },
      { name: "CMake", usedIn: ["duskonvita"] },
    ],
  },
  {
    area: "Workflows & Testing",
    skills: [
      { name: "Temporal", usedIn: ["rokken"] },
      { name: "pytest", usedIn: ["rokken"] },
      { name: "Cypress", usedIn: ["rokken"] },
      { name: "Vitest", usedIn: ["kororo"] },
      { name: "integration and end-to-end testing", usedIn: ["rokken"] },
    ],
  },
  {
    area: "AI Applications",
    skills: [
      { name: "Computer vision integration", usedIn: ["rokken"] },
      { name: "GPU inference workflows", usedIn: ["rokken"] },
      { name: "RAG", usedIn: ["capgemini", "docs-retriever"] },
      {
        name: "LangChain",
        usedIn: ["capgemini", "uca-teaching", "docs-retriever"],
      },
      { name: "OpenAI", usedIn: ["docs-retriever", "narrative-forge"] },
      { name: "MediaPipe", usedIn: ["rtht-3d", "psvr2-handtrack"] },
      { name: "OpenCV", usedIn: ["rtht-3d", "psvr2-handtrack"] },
      // psvr2-handtrack runs MediaPipe's hand models on ONNX Runtime, with NumPy for the geometry.
      { name: "ONNX Runtime", usedIn: ["psvr2-handtrack"], detail: true },
      { name: "NumPy", usedIn: ["psvr2-handtrack"], detail: true },
    ],
  },
  {
    area: "VR, Games & Consoles",
    skills: [
      { name: "Unity", usedIn: ["cloudpunk-vrevival", "vrtrakill", "sulfur-vr"] },
      { name: "BepInEx", usedIn: ["cloudpunk-vrevival", "vrtrakill", "sulfur-vr"] },
      { name: "Harmony", usedIn: ["cloudpunk-vrevival", "vrtrakill", "sulfur-vr"] },
      { name: "OpenVR", usedIn: ["cloudpunk-vrevival", "vrtrakill", "sulfur-vr", "psvr2-handtrack"] },
      // Project pages only for now: in the resume and About lists they would need the resume PDF rebuilt.
      { name: "OpenXR", usedIn: ["psvr2-handtrack"] },
      // RTHT-3D drives a Blender scene; SULFUR VR's wrist gear is built by Blender scripts (tools/blender/).
      { name: "Blender", usedIn: ["rtht-3d", "sulfur-vr"], detail: true },
      { name: "GXM", usedIn: ["duskonvita"] },
      { name: "VitaSDK", usedIn: ["duskonvita"] },
      { name: "UDP", usedIn: ["rtht-3d"] },
    ],
  },
]

export const spokenLanguages = [
  { name: "French", level: "native" },
  { name: "English", level: "professional" },
  { name: "Japanese", level: "elementary" },
]

// The skills list as the resume and the About page show it: every group, without the project-only details.
export const mainSkillGroups = (): SkillGroup[] =>
  skillGroups.map((group) => ({
    area: group.area,
    skills: group.skills.filter((skill) => !skill.detail),
  }))

// The order of the groups where they sit in columns (the home stack ledger, the About page): three
// balanced columns on a wide screen (boards Main and M09). A group missing here still shows, at the end.
const SKILL_AREA_ORDER = [
  "Languages",
  "Frontend",
  "AI Applications",
  "Backend & Data",
  "Cloud & Delivery",
  "Workflows & Testing",
  "VR, Games & Consoles",
]

export const inColumnOrder = (groups: SkillGroup[]): SkillGroup[] => [
  ...SKILL_AREA_ORDER.map((area) => {
    const group = groups.find((candidate) => candidate.area === area)
    if (!group) throw new Error(`Unknown skill group: ${area}`)
    return group
  }),
  ...groups.filter((group) => !SKILL_AREA_ORDER.includes(group.area)),
]

// A phrase starts with a capital on screen ("Integration and end-to-end testing"); a name keeps its own
// spelling ("pytest").
export const skillDisplayName = (name: string) =>
  name.includes(" ") && name.charAt(0) === name.charAt(0).toLowerCase()
    ? name.charAt(0).toUpperCase() + name.slice(1)
    : name

// The same name however it was typed: case, spaces at the ends and between words do not count.
export const techKey = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase()

export const findSkill = (name: string): Skill | undefined => {
  const key = techKey(name)
  for (const group of skillGroups) {
    const skill = group.skills.find((candidate) => techKey(candidate.name) === key)
    if (skill) return skill
  }
  return undefined
}

// "AWS (Amazon S3, Amazon ECS)": the two services read better next to their platform.
export const skillLine = (group: SkillGroup) => {
  const names = group.skills.map((skill) => skill.name)
  const services = names.filter((name) => name.startsWith("Amazon "))

  return names
    .filter((name) => !services.includes(name))
    .map((name) =>
      name === "AWS" && services.length > 0
        ? `AWS (${services.join(", ")})`
        : name,
    )
    .join(", ")
}

const roleIds = roles.map((role) => role.id) as string[]

// A readable name for a context: the company, the teaching post, or the project's title.
export const contextLabel = (id: ContextId) => {
  if (id === "uca-teaching") return teaching.institution
  if (id === "portfolio") return "This site"
  if (roleIds.includes(id)) return getRole(id as RoleId).company

  return getProject(id as ProjectSlug).title
}
