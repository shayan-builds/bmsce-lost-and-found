import React from "react"
import { LucideIcon } from "lucide-react"

export interface StatCardProps {
  label: string
  value: string | number
  note: string
  icon: LucideIcon
  tone?: "navy" | "teal" | "amber" | "blue" | "purple" | "emerald"
  onClick?: () => void
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  note,
  icon: Icon,
  tone = "teal",
  onClick,
}) => {
  const toneClasses = {
    teal: "bg-accent/10 border-accent-fg/20 text-accent-fg group-hover:border-accent-fg/40",
    amber:
      "bg-warning/10 border-warning/20 text-warning group-hover:border-warning/40",
    blue: "bg-info/10 border-info/20 text-info group-hover:border-info/40",
    navy: "bg-surface-2 border-line text-neutral group-hover:border-line-strong",
    purple: "bg-info/10 border-info/20 text-info group-hover:border-info/40",
    emerald:
      "bg-accent/10 border-accent-fg/20 text-accent-fg group-hover:border-accent-fg/40",
  }

  const content = (
    <>
      <div
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-control border transition-colors ${toneClasses[tone]}`}
      >
        <Icon size={24} />
      </div>
      <div className="flex flex-col min-w-0 flex-1">
        <span className="truncate text-sm font-medium text-muted">{label}</span>
        <span className="my-1 text-3xl font-semibold tabular-nums text-heading">
          {value == null ? "--" : value}
        </span>
        <span className="text-xs text-muted flex items-center gap-1 font-medium">
          {note}
        </span>
      </div>
    </>
  )

  const cardClassName =
    "group relative flex w-full items-start gap-4 rounded-card border border-line bg-surface p-5 text-left shadow-card transition-colors hover:border-line-strong"

  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={`${cardClassName} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-fg focus-visible:ring-offset-2 focus-visible:ring-offset-page`}
    >
      {content}
    </button>
  ) : (
    <div className={cardClassName}>{content}</div>
  )
}

export default StatCard
