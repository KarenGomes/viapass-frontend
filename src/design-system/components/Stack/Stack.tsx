import type { CSSProperties, ElementType, HTMLAttributes } from 'react'
import { cx } from '../../utils'
import { space } from '../../tokens'
import type { SpaceToken } from '../../tokens'
import styles from './Stack.module.css'

export interface StackProps extends HTMLAttributes<HTMLElement> {
  direction?: 'row' | 'column'
  /** Só aceita tokens da escala — é isso que impede espaçamento arbitrário. */
  gap?: SpaceToken
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline'
  justify?: 'start' | 'center' | 'end' | 'between' | 'around'
  wrap?: boolean
  as?: Extract<ElementType, 'div' | 'section' | 'header' | 'footer' | 'ul' | 'ol' | 'li' | 'nav'>
}

/**
 * Primitivo de layout. Existe para que nenhum componente precise escrever
 * `display: flex; gap: 12px` à mão — o gap vem sempre da escala de tokens.
 */
export function Stack({
  direction = 'column',
  gap = 'md',
  align = 'stretch',
  justify = 'start',
  wrap = false,
  as: Component = 'div',
  className,
  style,
  children,
  ...rest
}: StackProps) {
  return (
    <Component
      className={cx(styles.stack, className)}
      data-direction={direction}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap || undefined}
      style={{ '--stack-gap': space[gap], ...style } as CSSProperties}
      {...rest}
    >
      {children}
    </Component>
  )
}
