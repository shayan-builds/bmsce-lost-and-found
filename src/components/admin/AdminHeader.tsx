import React from "react"
import type { User } from "../../types"
import { Search } from "lucide-react"
import ThemeToggle from "../common/ThemeToggle"

export interface AdminHeaderProps {
  title: string
  subtitle?: string
  user: User
  onOpenSearch?: () => void
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({
  title,
  subtitle,
  user,
  onOpenSearch,
}) => (
  <header className="flex min-h-16 items-center justify-between gap-4 border-b border-line bg-page px-4 py-3 text-left sm:px-6 lg:px-8">
    <div className="min-w-0">
      <p className="text-xs font-medium text-accent-fg">
        BMSCE Lost &amp; Found
      </p>
      <h1 className="truncate text-lg font-semibold leading-tight text-heading sm:text-xl">
        {title}
      </h1>
      {subtitle && (
        <p className="mt-1 hidden text-sm text-muted sm:block">{subtitle}</p>
      )}
    </div>

    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
      {onOpenSearch && (
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search campus items"
          title="Search campus items"
          className="rounded-control border border-line bg-surface p-2.5 text-body transition-colors hover:bg-surface-2 hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg"
        >
          <Search size={18} aria-hidden="true" />
        </button>
      )}
      <ThemeToggle />
      <div className="max-w-40 truncate rounded-control border border-line bg-surface px-3 py-2 text-sm font-medium text-heading sm:max-w-56">
        {user.name}
      </div>
    </div>
  </header>
)

export default AdminHeader
