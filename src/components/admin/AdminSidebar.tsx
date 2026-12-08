import React from "react"
import type { AdminScreen, User } from "../../types"
import Brand from "../common/Brand"
import {
  ArrowLeft,
  BarChart3,
  ClipboardList,
  FileCheck2,
  FileText,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Trash2,
  Vault,
} from "lucide-react"

export interface AdminSidebarProps {
  currentScreen: AdminScreen
  onNavigate: (screen: AdminScreen) => void
  onBackToStudent: () => void
  onLogout: () => void
  user: User
  pendingClaimsCount?: number
  overdueDisposalsCount?: number
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  currentScreen,
  onNavigate,
  onBackToStudent,
  onLogout,
  user,
  pendingClaimsCount = 0,
  overdueDisposalsCount = 0,
}) => {
  const menuItems = [
    { id: "overview" as AdminScreen, label: "Overview", icon: LayoutDashboard },
    {
      id: "queue" as AdminScreen,
      label: "Claim verification",
      icon: ClipboardList,
      badge: pendingClaimsCount > 0 ? pendingClaimsCount : undefined,
    },
    {
      id: "item-reports" as AdminScreen,
      label: "Item reports",
      icon: FileCheck2,
    },
    { id: "vault" as AdminScreen, label: "Vault and storage", icon: Vault },
    {
      id: "disposal" as AdminScreen,
      label: "Disposal schedule",
      icon: Trash2,
      badge: overdueDisposalsCount > 0 ? overdueDisposalsCount : undefined,
      alert: true,
    },
    { id: "audit" as AdminScreen, label: "Audit logs", icon: FileText },
    {
      id: "analytics" as AdminScreen,
      label: "Recovery analytics",
      icon: BarChart3,
    },
  ]

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-line bg-page text-left lg:min-h-screen lg:w-68 lg:justify-between lg:border-b-0 lg:border-r">
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3 sm:px-5 lg:block lg:p-5">
          <Brand subtitle="Admin workspace" />
          <div className="hidden items-center gap-2 rounded-control border border-line bg-surface px-2.5 py-1.5 text-xs text-body lg:mt-4 lg:inline-flex">
            <ShieldCheck
              size={14}
              className="text-accent-fg"
              aria-hidden="true"
            />
            Administrator access
          </div>
        </div>

        <nav
          aria-label="Admin navigation"
          className="flex gap-1 overflow-x-auto p-2 lg:flex-col lg:overflow-visible lg:p-3"
        >
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = currentScreen === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-10 w-max shrink-0 items-center justify-between gap-3 rounded-control border px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg lg:w-full ${
                  isActive
                    ? "border-line-strong bg-surface-2 text-heading"
                    : "border-transparent text-body hover:border-line hover:bg-surface hover:text-heading"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    size={18}
                    aria-hidden="true"
                    className={isActive ? "text-accent-fg" : "text-muted"}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-chip border px-2 py-0.5 text-xs font-medium tabular-nums ${
                      item.alert
                        ? "border-danger/30 bg-danger/10 text-danger"
                        : "border-line bg-surface-2 text-body"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2 border-t border-line p-3 lg:block lg:space-y-3 lg:p-4">
        <button
          type="button"
          onClick={onBackToStudent}
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-control border border-line bg-surface px-3 py-2 text-sm font-medium text-body transition-colors hover:bg-surface-2 hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg lg:w-full"
        >
          <ArrowLeft size={16} className="text-accent-fg" aria-hidden="true" />
          <span>Student view</span>
        </button>

        <div className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-card border border-line bg-surface px-3 py-2.5 text-sm lg:p-3">
          <div className="min-w-0">
            <p className="truncate font-medium text-heading">{user.name}</p>
            {user.staffId && (
              <p className="truncate text-xs text-muted">{user.staffId}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
            className="rounded-control p-2 text-muted transition-colors hover:bg-surface-2 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg"
          >
            <LogOut size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  )
}

export default AdminSidebar
