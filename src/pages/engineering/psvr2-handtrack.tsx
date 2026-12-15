import React from "react"
import ProjectCaseStudy from "../../components/project-case-study"
import ProjectSEO from "../../components/project-seo"
import LoopVideo from "../../components/loop-video"
import { BlockFigure, JointsFigure, LatencyFigure } from "../../components/case-study/psvr2-handtrack"
import { loops } from "../../components/case-study/media"
import { getProject } from "../../data/projects"

const project = getProject("psvr2-handtrack")
const titleOf = (figure: string) => project.caseStudy?.points.find((point) => point.figure === figure)?.title ?? ""

const Psvr2HandtrackPage = () => (
  <ProjectCaseStudy
    project={project}
    lead={{
      media: <LoopVideo cover={loops.handtrack} poster={loops.handtrack.poster} name={project.title} eager />,
      caption: "Both bottom cameras with the tracked hands drawn on top, from the repository’s demo.",
    }}
    figures={{
      joints: <JointsFigure title={titleOf("joints")} />,
      block: <BlockFigure title={titleOf("block")} />,
      latency: <LatencyFigure title={titleOf("latency")} />,
    }}
  />
)

export default Psvr2HandtrackPage

export const Head = () => (
  <ProjectSEO
    project={project}
    description="psvr2-handtrack tracks hands on PC from the PS VR2’s bottom cameras in Python with ONNX Runtime, and serves them to OpenXR apps as XR_EXT_hand_tracking through a C++ API layer."
    image={loops.handtrack.image}
    imageAlt={loops.handtrack.alt}
    imageWidth={loops.handtrack.width}
    imageHeight={loops.handtrack.height}
  />
)
