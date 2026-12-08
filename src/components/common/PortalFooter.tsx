import React from "react"
import Brand from "./Brand"

export interface PortalFooterLink {
  label: string
  onSelect: () => void
}

export interface PortalFooterProps {
  links: PortalFooterLink[]
  tagline?: string
  description?: string
}

export default function PortalFooter({
  links,
  tagline = "A campus service for reporting and recovering belongings.",
  description = "Browse campus reports, submit an item report, and follow claim updates through one BMSCE campus portal.",
}: PortalFooterProps) {
  return (
    <footer className="mt-auto border-t border-line bg-page">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_1fr] lg:gap-12 lg:px-8 lg:py-10">
        <section aria-label="BMSCE Lost & Found">
          <Brand subtitle="Campus Lost & Found" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-body">
            {tagline}
          </p>
        </section>

        <nav aria-label="Quick links">
          <h2 className="mb-3 text-sm font-semibold text-heading">
            Quick links
          </h2>
          <ul className="grid gap-2">
            {links.map(({ label, onSelect }) => (
              <li key={label}>
                <button
                  type="button"
                  onClick={onSelect}
                  className="rounded-sm text-left text-sm text-muted transition-colors hover:text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-fg"
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <section aria-labelledby="portal-footer-information">
          <h2
            id="portal-footer-information"
            className="mb-3 text-sm font-semibold text-heading"
          >
            For the BMSCE campus
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-body">
            {description}
          </p>
        </section>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto max-w-7xl px-4 py-4 text-xs text-muted sm:px-6 lg:px-8">
          © {new Date().getFullYear()} B.M.S. College of Engineering
        </div>
      </div>
    </footer>
  )
}
