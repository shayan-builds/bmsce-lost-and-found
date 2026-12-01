import React, { ReactNode } from 'react'

export interface SectionHeadingProps {
  eyebrow?: string
  title: ReactNode
  subtitle?: ReactNode
  actions?: ReactNode
  className?: string
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  actions,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-6 ${className}`}
    >
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-gradient-primary mb-2 text-[11px] font-extrabold tracking-[0.18em] uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="text-heading m-0 text-2xl font-extrabold tracking-tight sm:text-[30px]">
          {title}
        </h2>
        {subtitle ? <p className="text-muted mt-2 mb-0 text-sm">{subtitle}</p> : null}
      </div>
      {actions ? <div className="shrink-0">{actions}</div> : null}
    </div>
  )
}

export default SectionHeading
