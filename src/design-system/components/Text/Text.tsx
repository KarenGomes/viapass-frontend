import type { ElementType, HTMLAttributes } from 'react'
import { cx } from '../../utils'
import styles from './Text.module.css'

export type TextVariant = 'caption' | 'bodySm' | 'body' | 'titleSm'
export type TextTone = 'default' | 'strong' | 'subtle' | 'inverse' | 'brand' | 'danger' | 'success'
export type TextWeight = 'regular' | 'semibold' | 'bold'

export interface TextProps extends HTMLAttributes<HTMLElement> {
  /** Par tamanho/entrelinha da escala. Nunca defina font-size solto. */
  variant?: TextVariant
  tone?: TextTone
  weight?: TextWeight
  as?: Extract<ElementType, 'p' | 'span' | 'div' | 'label' | 'dd' | 'dt' | 'li' | 'small'>
  uppercase?: boolean
}

export function Text({
  variant = 'body',
  tone = 'default',
  weight = 'regular',
  as: Component = 'p',
  uppercase = false,
  className,
  children,
  ...rest
}: TextProps) {
  return (
    <Component
      className={cx(styles.text, className)}
      data-variant={variant}
      data-tone={tone}
      data-weight={weight}
      data-uppercase={uppercase || undefined}
      {...rest}
    >
      {children}
    </Component>
  )
}
