import React from "react"
import logo from "../../assets/bmsce-lost-found-logo.svg"

export interface BrandProps {
  compact?: boolean
  onClick?: () => void
  className?: string
  subtitle?: string
}

export const Brand: React.FC<BrandProps> = ({
  compact = false,
  onClick,
  className = "",
  subtitle = "Lost & Found Recovery",
}) => {
  const content = (
    <>
      <div className="h-10 w-10 overflow-hidden rounded-lg bg-logo-surface p-0.5 shrink-0">
        <img
          src={logo}
          alt=""
          className="h-full w-full object-cover object-center"
        />
      </div>
      {!compact && (
        <div className="hidden min-[420px]:flex flex-col text-left min-w-0">
          <span className="text-heading text-[15px] font-extrabold tracking-tight leading-none">
            BMSCE Lost &amp; Found
          </span>
          <span className="text-muted mt-1 text-[11px] font-medium tracking-tight">
            {subtitle}
          </span>
        </div>
      )}
    </>
  )

  const classes = `inline-flex items-center gap-3 select-none ${
    onClick ? "cursor-pointer group" : ""
  } ${className}`

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={classes}
        aria-label="BMSCE Lost & Found home"
      >
        {content}
      </button>
    )
  }

  return <div className={classes}>{content}</div>
}

export default Brand
