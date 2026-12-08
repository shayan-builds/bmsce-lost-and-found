import React from "react"
import { ItemStatus, ClaimStatus } from "../../types"
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  XCircle,
  FileSearch,
  PackageCheck,
  AlertTriangle,
} from "lucide-react"

export interface StatusBadgeProps {
  status: ItemStatus | ClaimStatus | "Approaching" | "Overdue" | "Active"
  className?: string
}

const toneClasses: Record<string, string> = {
  accent: "bg-accent/20 text-accent-fg border-accent-fg/40",
  warning: "bg-warning/20 text-warning border-warning/40",
  info: "bg-info/20 text-info border-info/40",
  neutral: "bg-surface-2 text-neutral border-line",
  danger: "bg-danger/20 text-danger border-danger/40",
}

const toneIconColor: Record<string, string> = {
  accent: "text-accent-fg",
  warning: "text-warning",
  info: "text-info",
  neutral: "text-muted",
  danger: "text-danger",
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className = "",
}) => {
  const getBadgeConfig = () => {
    switch (status) {
      case "Lost":
        return {
          tone: "warning",
          icon: <HelpCircle size={12} />,
          label: "Lost Item",
        }
      case "Found":
        return {
          tone: "accent",
          icon: <CheckCircle2 size={12} />,
          label: "Found on Campus",
        }
      case "In Vault":
        return {
          tone: "accent",
          icon: <Lock size={12} />,
          label: "In Central Vault",
        }
      case "Claimed":
      case "Collected":
        return {
          tone: "accent",
          icon: <PackageCheck size={12} />,
          label: "Reunited",
        }
      case "Pending":
        return {
          tone: "neutral",
          icon: <Clock size={12} />,
          label: "Pending Review",
        }
      case "Under Review":
        return {
          tone: "neutral",
          icon: <Clock size={12} />,
          label: "Under Review",
        }
      case "Proof Requested":
        return {
          tone: "neutral",
          icon: <FileSearch size={12} />,
          label: "Proof Requested",
        }
      case "Approved":
      case "Collection Scheduled":
        return {
          tone: "accent",
          icon: <CheckCircle2 size={12} />,
          label: "Ready for Collection",
        }
      case "Rejected":
        return {
          tone: "danger",
          icon: <XCircle size={12} />,
          label: "Rejected",
        }
      case "Approaching":
        return {
          tone: "warning",
          icon: <AlertTriangle size={12} />,
          label: "Deadline Approaching",
        }
      case "Overdue":
        return {
          tone: "danger",
          icon: <AlertTriangle size={12} />,
          label: "Overdue Retention",
        }
      default:
        return {
          tone: "neutral",
          icon: <Clock size={12} />,
          label: String(status),
        }
    }
  }

  const badge = getBadgeConfig()

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${toneClasses[badge.tone]} ${className}`}
    >
      <span className={toneIconColor[badge.tone]}>{badge.icon}</span>
      <span>{badge.label}</span>
    </span>
  )
}

export default StatusBadge
