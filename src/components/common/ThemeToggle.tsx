import React, { useState } from "react"
import { Moon, Sun } from "lucide-react"

type Theme = "dark" | "light"

interface ThemeToggleProps {
  defaultTheme?: Theme
}

export default function ThemeToggle({ defaultTheme = "dark" }: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("bmsce-theme")
        if (stored === "light" || stored === "dark") return stored
      } catch {
        // Ignore storage errors
      }
      return document.documentElement.dataset.theme === "light"
        ? "light"
        : defaultTheme
    }
    return defaultTheme
  })
  const nextTheme: Theme = theme === "dark" ? "light" : "dark"
  const label = `Switch to ${nextTheme} theme`

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark"
    document.documentElement.dataset.theme = next
    setTheme(next)
    try {
      localStorage.setItem("bmsce-theme", next)
    } catch {
      // The selected theme still applies when storage is unavailable.
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-body hover:bg-surface-2 hover:text-heading focus-visible:ring-2 focus-visible:ring-accent-fg/60 focus-visible:ring-offset-2 focus-visible:ring-offset-page"
    >
      {theme === "dark" ? (
        <Sun size={18} aria-hidden="true" />
      ) : (
        <Moon size={18} aria-hidden="true" />
      )}
    </button>
  )
}
