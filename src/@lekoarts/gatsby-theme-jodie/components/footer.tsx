import React from "react"
import { EMAIL } from "../../../data/contact"

const Footer = () => (
  <footer className="site-footer">
    <p>© {new Date().getFullYear()} Nathan Rihet</p>
    <p>Full Stack Engineer · Osaka, Japan</p>
    <nav aria-label="Footer navigation">
      <a href={`mailto:${EMAIL}`}>Email</a>
      <a href="https://github.com/NathanKneT">GitHub</a>
      <a href="https://www.linkedin.com/in/nathan-rihet/">LinkedIn</a>
    </nav>
  </footer>
)

export default Footer
