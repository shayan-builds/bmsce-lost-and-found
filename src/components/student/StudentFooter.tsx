import React from 'react'
import { motion } from 'motion/react'
import { fadeUp } from '../../lib/motion'
import { StudentScreen } from '../../types'
import { CAMPUS_HELP_PLACEHOLDERS, POLICY_PLACEHOLDERS } from '../../data/footerLinks'
import Brand from '../common/Brand'

interface StudentFooterProps {
  onNavigate: (screen: StudentScreen) => void
}

const QUICK_LINKS: { label: string; screen: StudentScreen }[] = [
  { label: 'Browse Items', screen: 'dashboard' },
  { label: 'Report Item', screen: 'report' },
  { label: 'My Claims', screen: 'claims' },
  { label: 'Analytics', screen: 'analytics' },
]

export default function StudentFooter({ onNavigate }: StudentFooterProps) {
  return (
    <motion.footer variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} className="mt-auto border-t border-line bg-page">
      <div className="mx-auto grid max-w-7xl gap-9 px-4 py-10 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr] lg:px-8">
        <div>
          <Brand />
          <p className="mt-3 text-sm font-semibold tracking-wide text-body">Find · Claim · Reconnect</p>
        </div>

        <nav aria-label="Quick links">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-heading">Quick Links</h2>
          <ul className="space-y-2">
            {QUICK_LINKS.map(({ label, screen }) => (
              <li key={screen}>
                <button type="button" onClick={() => onNavigate(screen)} className="text-left text-sm text-muted transition-colors hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-heading">Campus Help</h2>
          <ul className="space-y-3">
            {CAMPUS_HELP_PLACEHOLDERS.map((contact) => (
              <li key={contact.label}>
                <p className="text-sm font-semibold text-body">{contact.label}</p>
                <p className="mt-0.5 text-xs text-muted">{contact.detail}</p>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-heading">Policies</h2>
          <ul className="space-y-2">
            {POLICY_PLACEHOLDERS.map((policy) => (
              <li key={policy} className="text-sm text-muted">{policy}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-muted sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <span>© 2026 BMSCE Lost &amp; Found</span>
          <span>Protected under BMSCE Student Privacy &amp; Asset Recovery Policies</span>
        </div>
      </div>
    </motion.footer>
  )
}
