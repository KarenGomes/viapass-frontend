import type { HTMLAttributes } from 'react'
import { cx } from '../../utils'
import styles from './Heading.module.css'

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6
export type HeadingSize = 'display' | 'displaySm' | 'title' | 'titleSm'
export type HeadingTone = 'default' | 'brand' | 'inverse'

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /**
   * Nível semântico do documento (h1…h6). Separado de `size` de propósito:
   * a hierarquia do outline não deve ser refém do tamanho visual.
   */
  level?: HeadingLevel
  size?: HeadingSize
  tone?: HeadingTone
}

export function Heading({
  level = 2,
  size = 'title',
  tone = 'default',
  className,
  children,
  ...rest
}: HeadingProps) {
  const Component = `h${level}` as const

  return (
    <Component
      className={cx(styles.heading, className)}
      data-size={size}
      data-tone={tone}
      {...rest}
    >
      {children}
    </Component>
  )
}
