import React, { ReactNode } from "react"
import { LucideIcon, Loader2 } from "lucide-react"

export interface ButtonProps {
  children: ReactNode
  onClick?: () => void
  variant?: "primary" | "secondary" | "ghost" | "danger" | "white" | "dark" | "outline"
  icon?: LucideIcon
  iconRight?: LucideIcon
  disabled?: boolean
  loading?: boolean
  wide?: boolean
  type?: "button" | "submit"
  size?: "sm" | "md" | "lg"
  className?: string
  title?: string
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = "primary",
  icon: Icon,
  iconRight: IconRight,
  disabled,
  loading,
  wide,
  type = "button",
  size = "md",
  className = "",
  title,
}) => {
  const sizeClasses = {
    sm: "text-xs px-3 py-2 h-10 gap-1.5 rounded-control",
    md: "text-sm px-4 py-2.5 h-10 gap-2 rounded-control",
    lg: "text-base px-6 py-3 h-10 gap-2.5 rounded-control",
  }

  const variantClasses = {
    primary:
      "bg-accent text-accent-ink shadow-raised hover:bg-accent/90 active:scale-[0.98]",
    secondary:
      "bg-transparent text-body border border-line-strong hover:border-line-strong active:scale-[0.98]",
    ghost: "bg-transparent text-body hover:text-heading hover:bg-surface-2",
    danger:
      "bg-danger/10 text-danger border border-danger/30 hover:bg-danger/16 active:scale-[0.98]",
    white:
      "bg-surface text-heading font-semibold hover:bg-surface-2 active:scale-[0.98]",
    dark: "bg-page text-heading border border-line hover:border-line-strong active:scale-[0.98]",
    outline:
      "bg-transparent text-heading border border-line hover:border-line-strong hover:bg-surface-2/40 active:scale-[0.98]",
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      title={title}
      className={`inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-200 cursor-pointer select-none whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none focus-visible:ring-2 focus-visible:ring-accent-fg/60 focus-visible:ring-offset-2 focus-visible:ring-offset-page ${sizeClasses[size]} ${variantClasses[variant]} ${
        wide ? "w-full" : ""
      } ${className}`}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : Icon ? (
        <Icon
          size={size === "sm" ? 14 : size === "lg" ? 19 : 16}
          aria-hidden="true"
        />
      ) : null}
      <span>{children}</span>
      {IconRight && !loading && (
        <IconRight
          size={size === "sm" ? 14 : size === "lg" ? 19 : 16}
          aria-hidden="true"
        />
      )}
    </button>
  )
}

export default Button
