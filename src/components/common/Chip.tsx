import React, { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react"

const chipClass = (selected: boolean, className: string) =>
  `inline-flex items-center justify-center gap-2 shrink-0 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
    selected
      ? "border-line-strong bg-surface-2 text-heading"
      : "border-line bg-transparent text-body hover:border-line-strong hover:text-heading"
  } ${className}`

type ChipButtonProps = {
  as?: "button"
  selected?: boolean
  icon?: ReactNode
  children: ReactNode
} & ButtonHTMLAttributes<HTMLButtonElement>

type ChipSpanProps = {
  as: "span"
  selected?: boolean
  icon?: ReactNode
  children: ReactNode
} & HTMLAttributes<HTMLSpanElement>

export type ChipProps = ChipButtonProps | ChipSpanProps

export const Chip: React.FC<ChipProps> = (props) => {
  const { children, selected = false, icon, className = "" } = props

  if (props.as === "span") {
    const {
      as: _as,
      selected: _selected,
      icon: _icon,
      children: _children,
      className: _className,
      ...rest
    } = props
    return (
      <span className={chipClass(selected, className)} {...rest}>
        {icon}
        {children}
      </span>
    )
  }

  const {
    as: _as,
    selected: _selected,
    icon: _icon,
    children: _children,
    className: _className,
    type = "button",
    ...rest
  } = props
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={`${chipClass(selected, className)} focus-visible:ring-2 focus-visible:ring-accent-fg/60 focus-visible:ring-offset-2 focus-visible:ring-offset-page`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}

export default Chip
