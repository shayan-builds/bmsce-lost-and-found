import React from 'react'
import { ItemStatus, ClaimStatus } from '../../types'
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  XCircle,
  FileSearch,
  PackageCheck,
  AlertTriangle,
} from 'lucide-react'

export interface StatusBadgeProps {
  status: ItemStatus | ClaimStatus | 'Approaching' | 'Overdue' | 'Active'
  className?: string
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const getBadgeConfig = () => {
    switch (status) {
      case 'Lost':
        return {
          bg: 'bg-rose-950/70 text-rose-300 border-rose-500/40',
          icon: <HelpCircle size={12} className="text-rose-400" />,
          label: 'Lost Item',
        }
      case 'Found':
        return {
          bg: 'bg-teal-950/70 text-teal-300 border-teal-500/40',
          icon: <CheckCircle2 size={12} className="text-teal-400" />,
          label: 'Found on Campus',
        }
      case 'In Vault':
        return {
          bg: 'bg-blue-950/70 text-blue-300 border-blue-500/40',
          icon: <Lock size={12} className="text-blue-400" />,
          label: 'In Central Vault',
        }
      case 'Claimed':
      case 'Collected':
        return {
          bg: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40',
          icon: <PackageCheck size={12} className="text-emerald-400" />,
          label: 'Reunited ✓',
        }
      case 'Pending':
        return {
          bg: 'bg-amber-950/70 text-amber-300 border-amber-500/40',
          icon: <Clock size={12} className="text-amber-400" />,
          label: 'Pending Review',
        }
      case 'Under Review':
        return {
          bg: 'bg-amber-950/70 text-amber-300 border-amber-500/40',
          icon: <Clock size={12} className="text-amber-400 animate-pulse" />,
          label: 'Under Review',
        }
      case 'Proof Requested':
        return {
          bg: 'bg-purple-950/70 text-purple-300 border-purple-500/40',
          icon: <FileSearch size={12} className="text-purple-400" />,
          label: 'Proof Requested',
        }
      case 'Approved':
      case 'Collection Scheduled':
        return {
          bg: 'bg-teal-950/70 text-teal-300 border-teal-500/40',
          icon: <CheckCircle2 size={12} className="text-teal-400" />,
          label: 'Ready for Collection',
        }
      case 'Rejected':
        return {
          bg: 'bg-red-950/70 text-red-300 border-red-500/40',
          icon: <XCircle size={12} className="text-red-400" />,
          label: 'Rejected',
        }
      case 'Approaching':
        return {
          bg: 'bg-amber-950/70 text-amber-300 border-amber-500/40',
          icon: <AlertTriangle size={12} className="text-amber-400 animate-pulse" />,
          label: 'Deadline Approaching',
        }
      case 'Overdue':
        return {
          bg: 'bg-red-950/70 text-red-300 border-red-500/40',
          icon: <AlertTriangle size={12} className="text-red-400" />,
          label: 'Overdue Retention',
        }
      default:
        return {
          bg: 'bg-zinc-800 text-zinc-300 border-zinc-700',
          icon: <Clock size={12} className="text-zinc-400" />,
          label: status,
        }
    }
  }

  const badge = getBadgeConfig()

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badge.bg} ${className}`}
    >
      {badge.icon}
      <span>{badge.label}</span>
    </span>
  )
}

export default StatusBadge
