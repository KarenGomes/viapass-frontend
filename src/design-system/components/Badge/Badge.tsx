import type { HTMLAttributes } from 'react'
import { cx } from '../../utils'
import styles from './Badge.module.css'

export type BadgeTone = 'primary' | 'neutral' | 'success' | 'danger' | 'warning'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** `primary` = ACESSO VIP / DESTAQUE EXCLUSIVO; `neutral` = NOVO. */
  tone?: BadgeTone
  /** Caixa alta com tracking, como nas etiquetas sobre as imagens do Figma. */
  uppercase?: boolean
}

export function Badge({
  tone = 'primary',
  uppercase = true,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cx(styles.badge, className)}
      data-tone={tone}
      data-uppercase={uppercase || undefined}
      {...rest}
    >
      {children}
    </span>
  )
}
