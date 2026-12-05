import React from 'react'

export interface SkeletonProps {
  className?: string
  width?: string | number
  height?: string | number
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', width, height }) => {
  return (
    <div
      className={`animate-pulse rounded-chip bg-surface-2 border border-line ${className}`}
      style={{ width, height }}
    />
  )
}

export default Skeleton
