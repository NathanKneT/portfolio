import React, { useEffect, useRef, useState } from "react"
import { EMAIL } from "../../data/contact"

type State = "idle" | "copied" | "selected"

/**
 * The email address in plain text (a mailto link), and a button that copies it. The clipboard API
 * needs a click and a secure page; where it fails, the address is selected instead, ready for the
 * keyboard's copy. The button appears once the page's script runs: without it, it would do nothing.
 * The result is said in a status line for screen readers. CSS: "Copy email" in global.css.
 */
const CopyEmail = ({ className }: { className?: string }) => {
  const address = useRef<HTMLAnchorElement>(null)
  const [ready, setReady] = useState(false)
  const [state, setState] = useState<State>("idle")

  useEffect(() => setReady(true), [])

  // The button's label comes back after a moment.
  useEffect(() => {
    if (state === "idle") return undefined
    const timer = window.setTimeout(() => setState("idle"), 2000)
    return () => window.clearTimeout(timer)
  }, [state])

  const select = () => {
    const element = address.current
    const selection = window.getSelection()
    if (!element || !selection) return
    const range = document.createRange()
    range.selectNodeContents(element)
    selection.removeAllRanges()
    selection.addRange(range)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setState("copied")
    } catch {
      select()
      setState("selected")
    }
  }

  return (
    <span className={`copy-email${className ? ` ${className}` : ""}`}>
      <a ref={address} className="copy-email-address" href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
      {ready && (
        <button type="button" className="copy-email-button" onClick={copy}>
          {state === "copied" ? "Copied" : state === "selected" ? "Address selected" : "Copy address"}
        </button>
      )}
      <span className="visually-hidden" role="status">
        {state === "copied" ? "Address copied" : state === "selected" ? "Address selected, ready to copy" : ""}
      </span>
    </span>
  )
}

export default CopyEmail
