/** @jsx jsx */
import { jsx, get } from "theme-ui"
import { Link } from "gatsby"
import * as React from "react"
import Logo from "../icons/logo"
import useJodieConfig from "../hooks/use-jodie-config"
import Navigation from "./navigation"

type SidebarProps = { bg: string }

const Sidebar = ({ bg }: SidebarProps) => {
  const { basePath } = useJodieConfig()
  const [isNavigationOpen, setIsNavigationOpen] = React.useState(false)

  return (
    <header
      className="site-sidebar"
      sx={{
        p: [3, 3, 4],
        width: (t) => [
          `100%`,
          `100%`,
          `100%`,
          get(t, `sidebar.normal`),
          get(t, `sidebar.wide`),
        ],
        backgroundColor: `var(--background)`,
        borderRight: [0, 0, 0, `1px solid var(--line)`],
        position: [`relative`, `relative`, `relative`, `fixed`],
        height: `100%`,
        display: `flex`,
        flexDirection: [`row`, `row`, `row`, `column`],
        alignItems: [`center`, `center`, `center`, `flex-start`],
        justifyContent: [
          `space-between`,
          `space-between`,
          `space-between`,
          `flex-start`,
        ],
        svg: { fill: `var(--text)` },
        variant: `sidebar`,
      }}
      data-testid="sidebar"
    >
      {/* The name, as it reads: the link's name starts with the words on screen (WCAG 2.5.3). */}
      <Link to={basePath} className="site-name-link">
        <Logo />
        <span className="visually-hidden">, home page</span>
      </Link>
      <button
        className="mobile-nav-toggle"
        type="button"
        aria-expanded={isNavigationOpen}
        aria-controls="primary-navigation"
        onClick={() => setIsNavigationOpen((isOpen) => !isOpen)}
      >
        <span className="visually-hidden">
          {isNavigationOpen ? "Close navigation" : "Open navigation"}
        </span>
        <span aria-hidden="true" />
        <span aria-hidden="true" />
      </button>
      <div sx={{ py: 3, display: [`none`, `none`, `none`, `block`] }} />
      <Navigation
        bg={bg}
        id="primary-navigation"
        isOpen={isNavigationOpen}
        onNavigate={() => setIsNavigationOpen(false)}
      />
    </header>
  )
}

export default Sidebar
