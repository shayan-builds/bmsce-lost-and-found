import React, { useEffect, useRef, useState } from "react"
import {
  BarChart3,
  Bell,
  ClipboardCheck,
  Compass,
  LogOut,
  Plus,
  Search,
  Shield,
} from "lucide-react"
import { User, StudentScreen } from "../../types"
import Brand from "../common/Brand"
import ThemeToggle from "../common/ThemeToggle"

export interface StudentHeaderProps {
  currentScreen: StudentScreen
  onNavigate: (screen: StudentScreen) => void
  user: User
  onLogout: () => void
  onOpenSearch: () => void
  onSwitchToAdmin?: () => void
  unreadNotificationsCount?: number
}

const navItems = [
  { id: "dashboard" as StudentScreen, label: "Browse Items", icon: Compass },
  { id: "report" as StudentScreen, label: "Report Item", icon: Plus },
  { id: "claims" as StudentScreen, label: "My Claims", icon: ClipboardCheck },
  { id: "analytics" as StudentScreen, label: "Analytics", icon: BarChart3 },
]

export const StudentHeader: React.FC<StudentHeaderProps> = ({
  currentScreen,
  onNavigate,
  user,
  onLogout,
  onOpenSearch,
  onSwitchToAdmin,
  unreadNotificationsCount = 0,
}) => {
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const profileTrigger = useRef<HTMLButtonElement>(null)
  const notifTrigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const outside = (event: MouseEvent) => {
      if (!profileRef.current?.contains(event.target as Node))
        setProfileOpen(false)
      if (!notifRef.current?.contains(event.target as Node)) setNotifOpen(false)
    }
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (profileOpen) {
          setProfileOpen(false)
          profileTrigger.current?.focus()
        }
        if (notifOpen) {
          setNotifOpen(false)
          notifTrigger.current?.focus()
        }
      }
    }
    document.addEventListener("mousedown", outside)
    document.addEventListener("keydown", keys)
    return () => {
      document.removeEventListener("mousedown", outside)
      document.removeEventListener("keydown", keys)
    }
  }, [profileOpen, notifOpen])

  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-[100] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:rounded-control focus:bg-surface focus:px-4 focus:py-3 focus:text-heading"
      >
        Skip to content
      </a>
      <header className="student-topbar sticky top-0 z-50 w-full border-b border-line bg-surface/95 shadow-card backdrop-blur-xl supports-[backdrop-filter]:bg-surface/90">
        <div className="mx-auto flex min-h-[68px] max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">
          <Brand onClick={() => onNavigate("dashboard")} />
          <nav
            className="hidden h-full flex-1 items-center gap-1 whitespace-nowrap lg:flex"
            aria-label="Primary"
          >
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-current={currentScreen === id ? "page" : undefined}
                className={`relative flex h-10 items-center gap-2 rounded-control px-3 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-accent-fg/60 focus-visible:ring-offset-2 focus-visible:ring-offset-page ${
                  currentScreen === id
                    ? "bg-accent/10 text-accent-fg"
                    : "text-body hover:bg-surface-2 hover:text-heading"
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search"
              title="Search (Ctrl K)"
              className="flex h-10 items-center gap-2 rounded-control border border-line bg-surface px-3 text-body transition-colors hover:border-line-strong hover:bg-surface-2 hover:text-heading"
            >
              <Search size={18} aria-hidden="true" />
              <span className="hidden text-sm lg:inline">Search</span>
              <kbd className="hidden font-mono text-xs text-muted lg:inline">
                Ctrl K
              </kbd>
            </button>
            <ThemeToggle defaultTheme="light" />
            <div className="relative" ref={notifRef}>
              <button
                ref={notifTrigger}
                type="button"
                onClick={() => {
                  setProfileOpen(false)
                  setNotifOpen(!notifOpen)
                }}
                aria-label="Notifications"
                aria-haspopup="dialog"
                aria-expanded={notifOpen}
                className="relative flex h-10 w-10 items-center justify-center rounded-control border border-line bg-surface text-body transition-colors hover:border-line-strong hover:bg-surface-2 hover:text-heading"
              >
                <Bell size={18} aria-hidden="true" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-page bg-danger px-0.5 text-[10px] text-heading">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div
                  role="dialog"
                  aria-label="Notifications"
                  className="absolute right-0 z-50 mt-2 w-80 rounded-card border border-line bg-surface-2 p-3 shadow-overlay"
                >
                  <p className="mb-2 border-b border-line pb-2 text-xs font-semibold text-heading">
                    Notifications
                  </p>
                  <div className="rounded-control border border-line bg-surface p-4 text-center">
                    <Bell
                      size={18}
                      className="mx-auto text-muted"
                      aria-hidden="true"
                    />
                    <p className="mt-2 text-sm font-medium text-heading">
                      No notifications to show
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Check claim status on the My Claims page.
                    </p>
                  </div>
                </div>
              )}
            </div>
            <div className="relative" ref={profileRef}>
              <button
                ref={profileTrigger}
                type="button"
                onClick={() => {
                  setNotifOpen(false)
                  setProfileOpen(!profileOpen)
                }}
                aria-label="Account menu"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-accent-fg/20 bg-accent/10 text-sm font-bold text-accent-fg transition-colors hover:bg-accent/15"
              >
                {user.avatar || user.name.slice(0, 2).toUpperCase()}
              </button>
              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 z-50 mt-2 w-64 rounded-card border border-line bg-surface-2 p-2 shadow-overlay"
                >
                  <div className="border-b border-line px-3 py-2">
                    <p className="text-sm font-semibold text-heading">
                      {user.name}
                    </p>
                    <p className="truncate font-mono text-xs text-muted">
                      {user.email}
                    </p>
                  </div>
                  {user.role === "admin" && onSwitchToAdmin && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false)
                        onSwitchToAdmin()
                      }}
                      className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm text-body hover:bg-surface"
                    >
                      <Shield size={15} />
                      Admin Portal
                    </button>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false)
                      onLogout()
                    }}
                    className="flex w-full items-center gap-2 rounded-control px-3 py-2 text-left text-sm text-danger hover:bg-surface"
                  >
                    <LogOut size={15} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  )
}

export default StudentHeader
