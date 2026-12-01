import React, { useState, useEffect } from 'react'
import { User } from '../../types'
import { Search, ShieldAlert, Clock, Bell, UserCheck } from 'lucide-react'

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
}) => {
  const [currentTime, setCurrentTime] = useState<string>('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      )
    }
    updateTime()
    const timer = setInterval(updateTime, 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <header className="h-18 px-6 border-b border-zinc-800 bg-zinc-950/70 backdrop-blur-md flex items-center justify-between gap-4 text-left">
      <div>
        <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <span>{title}</span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800 text-teal-300 border border-zinc-700">
            PROCTOR CONSOLE
          </span>
        </h1>
        {subtitle && <p className="text-xs text-zinc-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {/* Live System Time */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono text-zinc-300">
          <Clock size={13} className="text-teal-400" />
          <span>{currentTime || '02:25:30'}</span>
        </div>

        {/* Global Search Button */}
        {onOpenSearch && (
          <button
            type="button"
            onClick={onOpenSearch}
            className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Search campus database"
          >
            <Search size={16} />
          </button>
        )}

        {/* Proctor Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
          <UserCheck size={14} className="text-indigo-400" />
          <span className="font-bold">{user.name}</span>
        </div>
      </div>
    </header>
  )
}

export default AdminHeader
