import React from 'react'
import { StudentScreen } from '../../types'
import { CAMPUS_HELP_PLACEHOLDERS, POLICY_PLACEHOLDERS } from '../../data/footerLinks'
import Brand from '../common/Brand'

interface StudentFooterProps { onNavigate: (screen: StudentScreen) => void }
const QUICK_LINKS: { label: string; screen: StudentScreen }[] = [
  { label: 'Browse Items', screen: 'dashboard' },
  { label: 'Report Item', screen: 'report' },
  { label: 'My Claims', screen: 'claims' },
  { label: 'Analytics', screen: 'analytics' },
]

export default function StudentFooter({ onNavigate }: StudentFooterProps) {
  return <footer className="mt-auto border-t border-line bg-page">
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row sm:px-6 lg:px-8">
      <Brand />
      <nav aria-label="Quick links" className="flex flex-wrap justify-center gap-x-4 gap-y-2">
        {QUICK_LINKS.map(({ label, screen }) => <button key={screen} type="button" onClick={() => onNavigate(screen)} className="text-[13px] text-muted transition-colors hover:text-heading">{label}</button>)}
        {CAMPUS_HELP_PLACEHOLDERS.map((contact) => <span key={contact.label} title={contact.detail} className="text-[13px] text-muted">{contact.label}</span>)}
        {POLICY_PLACEHOLDERS.map((policy) => <span key={policy} className="text-[13px] text-muted">{policy}</span>)}
      </nav>
      <span className="font-mono text-xs text-muted">© 2026 BMSCE Lost &amp; Found</span>
    </div>
  </footer>
}
