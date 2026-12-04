import React, { ReactNode } from 'react'
import { LucideIcon, Loader2 } from 'lucide-react'

export interface ButtonProps {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'white' | 'dark' | 'outline'
  icon?: LucideIcon
  iconRight?: LucideIcon
  disabled?: boolean
  loading?: boolean
  wide?: boolean
  type?: 'button' | 'submit'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  title?: string
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  variant = 'primary',
  icon: Icon,
  iconRight: IconRight,
  disabled,
  loading,
  wide,
  type = 'button',
  size = 'md',
  className = '',
  title,
}) => {
  const sizeClasses = {
    sm: 'text-xs px-3 py-2 h-10 gap-1.5 rounded-[var(--radius-control)]',
    md: 'text-sm px-4 py-2.5 h-10 gap-2 rounded-[var(--radius-control)]',
    lg: 'text-base px-6 py-3 h-10 gap-2.5 rounded-[var(--radius-control)]',
  }

  const variantClasses = {
    primary:
      'bg-accent text-accent-ink shadow-[0_8px_20px_rgba(20,217,181,0.25)] hover:bg-accent/90 active:scale-[0.98]',
    secondary:
      'bg-transparent text-body border border-line-strong hover:border-white/20 active:scale-[0.98]',
    ghost: 'bg-transparent text-body hover:text-heading hover:bg-white/5',
    danger:
      'bg-danger/10 text-danger border border-danger/30 hover:bg-danger/16 active:scale-[0.98]',
    white:
      'bg-white text-page font-semibold hover:bg-white/90 active:scale-[0.98]',
    dark: 'bg-page text-heading border border-line hover:border-white/20 active:scale-[0.98]',
    outline:
      'bg-transparent text-heading border border-white/16 hover:border-white/32 hover:bg-white/4 active:scale-[0.98]',
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      title={title}
      className={`inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-200 cursor-pointer select-none whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${sizeClasses[size]} ${variantClasses[variant]} ${wide ? 'w-full' : ''} ${className}`}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : Icon ? (
        <Icon size={size === 'sm' ? 14 : size === 'lg' ? 19 : 16} aria-hidden="true" />
      ) : null}
      <span>{children}</span>
      {IconRight && !loading && (
        <IconRight size={size === 'sm' ? 14 : size === 'lg' ? 19 : 16} aria-hidden="true" />
      )}
    </button>
  )
}

export default Button
