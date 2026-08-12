import type { ElementType, HTMLAttributes } from 'react'
import { cx } from '../../utils'
import styles from './Card.module.css'

export type CardVariant = 'elevated' | 'outlined' | 'flat'
export type CardPadding = 'none' | 'sm' | 'md' | 'lg'

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /**
   * `elevated` é o card de evento da home (borda + sombra suave);
   * `outlined` é o painel do checkout; `flat` não tem contorno.
   */
  variant?: CardVariant
  padding?: CardPadding
  /** Elemento renderizado. Um card de lista deve ser `li`, não `div`. */
  as?: Extract<ElementType, 'div' | 'article' | 'section' | 'li' | 'aside'>
  /** Aplica realce visual ao passar o mouse. Use apenas se o card for clicável. */
  interactive?: boolean
}

export function Card({
  variant = 'elevated',
  padding = 'md',
  as: Component = 'div',
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <Component
      className={cx(styles.card, className)}
      data-variant={variant}
      data-padding={padding}
      data-interactive={interactive || undefined}
      {...rest}
    >
      {children}
    </Component>
  )
}
