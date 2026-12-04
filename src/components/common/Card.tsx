import React, { HTMLAttributes, ReactNode } from 'react'

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  padding?: boolean
  hover?: boolean
}

export const Card: React.FC<CardProps> = ({
  children,
  padding = true,
  hover = false,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`surface-card overflow-hidden transition-all duration-200 ${
        padding ? 'p-5' : ''
      } ${hover ? 'hover:-translate-y-1 hover:border-line-strong hover:shadow-raised' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}

export default Card
