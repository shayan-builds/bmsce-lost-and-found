import React from 'react'
import { AdminScreen, User } from '../../types'
import Brand from '../common/Brand'
import {
  LayoutDashboard,
  ClipboardList,
  FileCheck2,
  Vault,
  Trash2,
  FileText,
  BarChart3,
  ArrowLeft,
  ShieldAlert,
  ShieldCheck,
  LogOut,
} from 'lucide-react'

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
  pendingClaimsCount = 3,
  overdueDisposalsCount = 2,
}) => {
  const menuItems = [
    {
      id: 'overview' as AdminScreen,
      label: 'Security Overview',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'queue' as AdminScreen,
      label: 'Verification Queue',
      icon: ClipboardList,
      badge: pendingClaimsCount > 0 ? `${pendingClaimsCount} Pending` : null,
      badgeColor: 'bg-amber-950 text-amber-300 border-amber-500/40',
    },
    {
      id: 'item-reports' as AdminScreen,
      label: 'Item Reports',
      icon: FileCheck2,
      badge: null,
    },
    {
      id: 'vault' as AdminScreen,
      label: 'Vault & Physical Storage',
      icon: Vault,
      badge: '26 Stored',
      badgeColor: 'bg-blue-950 text-blue-300 border-blue-500/40',
    },
    {
      id: 'disposal' as AdminScreen,
      label: 'Disposal Schedule',
      icon: Trash2,
      badge: overdueDisposalsCount > 0 ? `${overdueDisposalsCount} Alerts` : null,
      badgeColor: 'bg-rose-950 text-rose-300 border-rose-500/40',
    },
    {
      id: 'audit' as AdminScreen,
      label: 'Staff Audit Logs',
      icon: FileText,
      badge: null,
    },
    {
      id: 'analytics' as AdminScreen,
      label: 'Recovery Analytics',
      icon: BarChart3,
      badge: null,
    },
  ]

  return (
    <aside className="w-68 shrink-0 bg-zinc-950 border-r border-zinc-800 flex flex-col justify-between min-h-screen text-left">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-zinc-800">
          <Brand subtitle="Chief Proctor & Security Admin" />
          <div className="mt-3 px-2.5 py-1 rounded-lg bg-indigo-950/80 border border-indigo-500/30 text-[11px] font-bold text-indigo-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <ShieldAlert size={12} className="text-indigo-400" />
              ADMIN PRIVILEGES
            </span>
            <span className="font-mono text-[10px]">AUTH_OK</span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = currentScreen === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                  isActive
                    ? 'bg-zinc-800 text-white shadow-sm border border-zinc-700/80'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <Icon size={16} className={isActive ? 'text-teal-400' : 'text-zinc-500'} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${item.badgeColor || 'bg-zinc-800 text-zinc-300'}`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Footer & User Profile */}
      <div className="p-4 border-t border-zinc-800/80 space-y-3">
        {/* Switch back to Student View */}
        <button
          type="button"
          onClick={onBackToStudent}
          className="w-full px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} className="text-teal-400" />
          <span>Switch to Student View</span>
        </button>

        {/* Staff Profile Card */}
        <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-between text-xs">
          <div className="min-w-0">
            <p className="font-bold text-zinc-200 truncate">{user.name}</p>
            <p className="text-[10px] text-zinc-500 font-mono truncate">{user.staffId || 'BMS-STAFF-019'}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Sign out"
            className="p-1.5 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-zinc-800 transition-colors"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  )
}

export default AdminSidebar
