import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { fadeIn } from '../../lib/motion'
import { User, StudentScreen } from '../../types'
import Brand from '../common/Brand'
import {
  Search,
  Plus,
  ClipboardCheck,
  BarChart3,
  Bell,
  ShieldCheck,
  ChevronDown,
  LogOut,
  Shield,
  Menu,
  X,
  Compass,
} from 'lucide-react'

export interface StudentHeaderProps {
  currentScreen: StudentScreen
  onNavigate: (screen: StudentScreen) => void
  user: User
  onLogout: () => void
  onOpenSearch: () => void
  onSwitchToAdmin?: () => void
  unreadNotificationsCount?: number
}

export const StudentHeader: React.FC<StudentHeaderProps> = ({
  currentScreen,
  onNavigate,
  user,
  onLogout,
  onOpenSearch,
  onSwitchToAdmin,
  unreadNotificationsCount = 2,
}) => {
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 8)
    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  const navItems = [
    { id: 'dashboard' as StudentScreen, label: 'Browse Items', icon: Compass },
    { id: 'report' as StudentScreen, label: 'Report Item', icon: Plus },
    { id: 'claims' as StudentScreen, label: 'My Claims', icon: ClipboardCheck },
    { id: 'analytics' as StudentScreen, label: 'Analytics', icon: BarChart3 },
  ]

  const closeMenus = () => {
    setProfileOpen(false)
    setNotifOpen(false)
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className={`navbar-glass sticky top-0 z-50 w-full ${isScrolled ? 'is-scrolled' : ''}`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Brand onClick={() => onNavigate('dashboard')} />

        <nav
          className="hidden h-[72px] flex-none items-center gap-1 whitespace-nowrap lg:flex"
          aria-label="Primary"
        >
          {navItems.map((item) => {
            const isActive = currentScreen === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  closeMenus()
                  onNavigate(item.id)
                }}
                className={`relative flex h-[72px] flex-none items-center whitespace-nowrap px-3.5 text-[13px] font-semibold transition-colors duration-200 ${
                  isActive ? 'text-heading' : 'text-body hover:text-heading'
                }`}
              >
                {item.label}
                {isActive ? (
                  <motion.span layoutId="active-student-nav" className="bg-primary-gradient absolute right-3 bottom-0 left-3 h-0.5 rounded-full" aria-hidden="true" />
                ) : null}
              </button>
            )
          })}
        </nav>

        <div className="hidden min-w-0 max-w-[420px] flex-1 items-center gap-2 xl:flex">
          {user.role === 'admin' && onSwitchToAdmin && (
            <button
              type="button"
              onClick={onSwitchToAdmin}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-primary-to/40 bg-primary-to/10 px-3 py-1.5 text-xs font-bold text-[#C4B0FF] transition-colors duration-200 hover:bg-primary-to/16"
              title="Switch to Chief Security Admin Portal"
            >
              <Shield size={13} aria-hidden="true" />
              <span>Admin Portal</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenSearch}
            className="flex min-w-0 w-full max-w-80 flex-1 items-center gap-2.5 truncate rounded-full border border-line bg-surface px-3.5 py-2 text-xs text-muted transition-colors duration-200 hover:border-white/16 hover:text-body"
            title="Press Cmd+K or Ctrl+K to search"
          >
            <Search size={14} className="shrink-0" aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate text-left">Search items, USN, locations...</span>
            <kbd className="rounded border border-line bg-page px-1.5 py-0.5 font-mono text-[10px] text-muted">
              Ctrl K
            </kbd>
          </button>

        </div>

        <div className="hidden min-w-0 flex-none items-center gap-2 lg:flex xl:hidden">
          <button
            type="button"
            onClick={onOpenSearch}
            className="rounded-full border border-line bg-surface p-2.5 text-body transition-colors hover:text-heading"
            aria-label="Open search"
            title="Search items"
          >
            <Search size={18} />
          </button>
        </div>

        <div className="hidden flex-none items-center gap-2 lg:flex">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen(false)
                setNotifOpen(!notifOpen)
              }}
              className="relative rounded-xl border border-line bg-surface p-2 text-body transition-colors duration-200 hover:text-heading"
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell size={18} aria-hidden="true" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-page bg-danger text-[10px] font-black text-white">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="surface-card absolute right-0 z-50 mt-2 w-80 p-3 text-left shadow-2xl">
                <div className="mb-2 flex items-center justify-between border-b border-line px-1 pb-2">
                  <span className="text-heading text-xs font-bold uppercase tracking-wider">Campus Alerts</span>
                  <span className="text-success text-[10px] font-semibold">2 New</span>
                </div>
                <div className="space-y-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('claims')
                      setNotifOpen(false)
                    }}
                    className="w-full rounded-xl border border-line bg-page p-2.5 text-left hover:border-white/16"
                  >
                    <p className="font-semibold text-success">Claim Approved: AirPods Pro</p>
                    <p className="text-body mt-0.5 text-[11px]">
                      Ready for collection at Chief Proctor Office Room 102.
                    </p>
                    <span className="text-muted mt-1 block text-[10px]">15m ago</span>
                  </button>
                  <div className="rounded-xl border border-line bg-page p-2.5">
                    <p className="font-semibold text-warning">New Item Handed In</p>
                    <p className="text-body mt-0.5 text-[11px]">Fossil wallet received for verification.</p>
                    <span className="text-muted mt-1 block text-[10px]">1h ago</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen(false)
                setProfileOpen(!profileOpen)
              }}
              className="flex items-center gap-2 rounded-full border border-line bg-surface p-1.5 text-left transition-colors duration-200 sm:px-2.5 sm:py-1.5"
              aria-expanded={profileOpen}
              aria-haspopup="menu"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-from/15 text-xs font-bold text-[#8FB0FF]">
                {user.avatar || 'AK'}
              </div>
              <div className="hidden 2xl:block">
                <div className="flex items-center gap-1 leading-none">
                  <span className="text-heading text-xs font-bold">{user.name}</span>
                  <ShieldCheck size={12} className="text-success" aria-hidden="true" />
                </div>
                <span className="text-muted mt-0.5 block font-mono text-[10px]">
                  {user.usn || user.staffId || '@bmsce.ac.in'}
                </span>
              </div>
              <ChevronDown size={14} className="text-muted hidden 2xl:block" aria-hidden="true" />
            </button>

            {profileOpen && (
              <div className="surface-card absolute right-0 z-50 mt-2 w-64 p-2 text-left shadow-2xl" role="menu">
                <div className="mb-1 border-b border-line p-3">
                  <p className="text-heading text-xs font-bold">{user.name}</p>
                  <p className="text-muted truncate font-mono text-[11px]">{user.email}</p>
                  <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
                    <ShieldCheck size={11} aria-hidden="true" /> Verified BMSCE Institutional Account
                  </div>
                </div>

                {user.role === 'admin' && onSwitchToAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      onSwitchToAdmin()
                    }}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#C4B0FF] transition-colors hover:bg-white/5"
                  >
                    <Shield size={14} aria-hidden="true" /> Admin Vault Portal
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false)
                    onNavigate('claims')
                  }}
                  className="text-body flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors hover:bg-white/5 hover:text-heading"
                >
                  <ClipboardCheck size={14} aria-hidden="true" /> My Submitted Claims
                </button>

                <div className="my-1 border-t border-line" />

                <button
                  type="button"
                  onClick={onLogout}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-danger transition-colors hover:bg-danger/10"
                >
                  <LogOut size={14} aria-hidden="true" /> Sign Out
                </button>
              </div>
            )}
          </div>

        </div>

        <div className="relative flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-xl border border-line bg-surface p-2 text-body hover:text-heading"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="space-y-1 border-t border-line bg-page px-4 pt-3 pb-4 lg:hidden"
          >
            <div className="mb-2 flex items-center gap-2">
            <button type="button" onClick={() => { onOpenSearch(); setMobileMenuOpen(false) }} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-xl border border-line bg-surface px-3.5 text-left text-sm text-muted" aria-label="Search items">
              <Search size={16} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">Search items, USN, locations...</span>
              <kbd className="rounded border border-line bg-page px-1.5 py-0.5 font-mono text-[10px] text-muted">Ctrl K</kbd>
            </button>
            <button type="button" onClick={() => setNotifOpen(!notifOpen)} className="relative rounded-xl border border-line bg-surface p-3 text-body" aria-label="Notifications" aria-expanded={notifOpen}>
              <Bell size={16} aria-hidden="true" />
              {unreadNotificationsCount > 0 && <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-page bg-danger text-[10px] font-black text-white">{unreadNotificationsCount}</span>}
            </button>
            </div>
            {notifOpen && <div className="mb-2 rounded-xl border border-line bg-surface p-3 text-xs"><p className="font-semibold text-success">Claim Approved: AirPods Pro</p><p className="mt-1 text-body">Ready for collection at Chief Proctor Office Room 102.</p><button type="button" onClick={() => { onNavigate('claims'); setNotifOpen(false); setMobileMenuOpen(false) }} className="mt-2 font-semibold text-heading">View my claims</button></div>}
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = currentScreen === item.id
              return (
                <button key={item.id} type="button" onClick={() => { onNavigate(item.id); setMobileMenuOpen(false) }} className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold ${isActive ? 'bg-surface text-heading border border-line' : 'text-body hover:bg-surface hover:text-heading'}`}>
                  <Icon size={16} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              )
            })}
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-heading">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
              <button type="button" onClick={() => setProfileOpen(!profileOpen)} aria-expanded={profileOpen} className="rounded-xl border border-line bg-surface px-3 py-2 text-xs font-semibold text-body">Account</button>
              <button type="button" onClick={() => { setMobileMenuOpen(false); onLogout() }} className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs font-semibold text-danger">Sign out</button>
            </div>
            {profileOpen && <div className="mt-2 rounded-xl border border-line bg-surface p-2">
              <p className="px-3 py-2 text-xs text-muted">{user.role === 'admin' ? 'Verified BMSCE Admin Account' : 'Verified BMSCE Student Account'}</p>
              {user.role === 'admin' && onSwitchToAdmin && <button type="button" onClick={() => { onSwitchToAdmin(); setProfileOpen(false); setMobileMenuOpen(false) }} className="block w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-body hover:bg-white/5">Admin Vault Portal</button>}
              <button type="button" onClick={() => { onNavigate('claims'); setProfileOpen(false); setMobileMenuOpen(false) }} className="block w-full rounded-lg px-3 py-2 text-left text-xs font-semibold text-body hover:bg-white/5">My Submitted Claims</button>
            </div>}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}

export default StudentHeader
