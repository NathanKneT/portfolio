import React from "react"
import ProjectCaseStudy from "../../components/project-case-study"
import ProjectSEO from "../../components/project-seo"
import LoopVideo from "../../components/loop-video"
import { RecoilFigure, RosaryFigure, ThrowFigure } from "../../components/case-study/sulfur-vr"
import { loops } from "../../components/case-study/media"
import { getProject } from "../../data/projects"

const project = getProject("sulfur-vr")
const titleOf = (figure: string) => project.caseStudy?.points.find((point) => point.figure === figure)?.title ?? ""

const SulfurVrPage = () => (
  <ProjectCaseStudy
    project={project}
    lead={{
      media: <LoopVideo cover={loops.sulfur} poster={loops.sulfur.poster} name={project.title} eager />,
      caption: "A pistol in each hand, from the repository’s GIF.",
    }}
    figures={{
      rosary: <RosaryFigure title={titleOf("rosary")} />,
      throw: <ThrowFigure title={titleOf("throw")} />,
      recoil: <RecoilFigure title={titleOf("recoil")} />,
    }}
  />
)

export default SulfurVrPage

export const Head = () => (
  <ProjectSEO
    project={project}
    description="SULFUR: Sanctum VR is a VR mod for SULFUR in C# with BepInEx and Harmony. Guns kick in the hand, and grenades are thrown with the speed of the arm."
    image={loops.sulfur.image}
    imageAlt={loops.sulfur.alt}
    imageWidth={loops.sulfur.width}
    imageHeight={loops.sulfur.height}
  />
)
