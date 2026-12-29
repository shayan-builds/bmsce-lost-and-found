import React from "react"
import { BarChart3, ClipboardCheck, Compass, Plus } from "lucide-react"
import { StudentScreen } from "../../types"

interface MobileTabBarProps {
  currentScreen: StudentScreen
  onNavigate: (screen: StudentScreen) => void
}

const items = [
  { id: "dashboard" as StudentScreen, label: "Browse", icon: Compass },
  { id: "report" as StudentScreen, label: "Report", icon: Plus },
  { id: "claims" as StudentScreen, label: "My Claims", icon: ClipboardCheck },
  { id: "analytics" as StudentScreen, label: "Analytics", icon: BarChart3 },
]

export default function MobileTabBar({
  currentScreen,
  onNavigate,
}: MobileTabBarProps) {
  return (
    <nav
      aria-label="Primary"
      className="student-mobile-nav fixed inset-x-0 bottom-0 z-40 grid h-[calc(72px+env(safe-area-inset-bottom))] grid-cols-4 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(15,23,42,0.06)] backdrop-blur-xl supports-[backdrop-filter]:bg-surface/90 lg:hidden"
    >
      {items.map(({ id, label, icon: Icon }) => {
        const active = currentScreen === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => onNavigate(id)}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 flex-col items-center justify-center gap-1 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-accent-fg/60 focus-visible:ring-offset-2 focus-visible:ring-offset-page ${
              active ? "text-accent-fg" : "text-muted hover:text-heading"
            }`}
          >
            <Icon size={18} aria-hidden="true" />
            <span className={active ? "font-semibold text-heading" : ""}>
              {label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}
