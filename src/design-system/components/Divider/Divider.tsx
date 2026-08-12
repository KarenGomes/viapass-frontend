import type { HTMLAttributes } from 'react'
import { cx } from '../../utils'
import styles from './Divider.module.css'

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
}

/**
 * Divisor de 1px. Usa `role="separator"` para que leitores de tela anunciem a
 * quebra de seção — uma borda CSS pura seria invisível para eles.
 */
export function Divider({ orientation = 'horizontal', className, ...rest }: DividerProps) {
  return (
    <div
      className={cx(styles.divider, className)}
      role="separator"
      aria-orientation={orientation}
      data-orientation={orientation}
      {...rest}
    />
  )
}
