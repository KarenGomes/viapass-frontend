import type { HTMLAttributes } from 'react'
import { cx } from '../../utils'
import styles from './Skeleton.module.css'

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'rectangular' | 'circular'
  width?: string | number
  height?: string | number
}

export function Skeleton({
  variant = 'text',
  width,
  height,
  className,
  style,
  ...rest
}: SkeletonProps) {
  return (
    <div
      className={cx(styles.skeleton, className)}
      data-variant={variant}
      style={{ width, height, ...style }}
      aria-hidden="true"
      {...rest}
    />
  )
}
