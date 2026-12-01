import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import "./index.css"
import { MotionConfig } from 'motion/react'

function MotionVisibilityPause() {
  React.useEffect(() => {
    const update = () => document.documentElement.classList.toggle('motion-paused', document.hidden)
    update()
    document.addEventListener('visibilitychange', update)
    return () => {
      document.removeEventListener('visibilitychange', update)
      document.documentElement.classList.remove('motion-paused')
    }
  }, [])
  return null
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <MotionVisibilityPause />
      <App />
    </MotionConfig>
  </React.StrictMode>,
)
