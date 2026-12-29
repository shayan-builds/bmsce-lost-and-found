import React from "react"
import type { StudentScreen } from "../../types"
import PortalFooter from "../common/PortalFooter"

interface StudentFooterProps {
  onNavigate: (screen: StudentScreen) => void
}

interface QuickLink {
  label: string
  screen: StudentScreen
}

const QUICK_LINKS: QuickLink[] = [
  { label: "Browse items", screen: "dashboard" },
  { label: "Report an item", screen: "report" },
  { label: "My claims", screen: "claims" },
  { label: "Analytics", screen: "analytics" },
]

export default function StudentFooter({ onNavigate }: StudentFooterProps) {
  return (
    <div className="student-footer">
      <PortalFooter
        links={QUICK_LINKS.map(({ label, screen }) => ({
          label,
          onSelect: () => onNavigate(screen),
        }))}
      />
    </div>
  )
}
