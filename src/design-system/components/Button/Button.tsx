import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cx } from '../../utils'
import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type ButtonShape = 'rounded' | 'pill'

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Hierarquia visual. `primary` é o azul-marinho da marca; use um por tela. */
  variant?: ButtonVariant
  size?: ButtonSize
  /** `rounded` (4px) é o padrão do checkout; `pill` é o padrão da busca/filtros. */
  shape?: ButtonShape
  /** Ocupa toda a largura do container (padrão do "Finalizar Compra"). */
  fullWidth?: boolean
  /**
   * Bloqueia o botão e anuncia estado ocupado. Trocar o rótulo por um spinner
   * some com o contexto para leitores de tela — por isso mantemos o texto e
   * usamos `aria-busy`.
   */
  loading?: boolean
  startIcon?: ReactNode
  endIcon?: ReactNode
  /**
   * Explícito porque o padrão do HTML é `submit`, que envia formulários por
   * acidente. Todo botão do sistema declara sua intenção.
   */
  type?: 'button' | 'submit' | 'reset'
}

export function Button({
  variant = 'primary',
  size = 'md',
  shape = 'rounded',
  fullWidth = false,
  loading = false,
  disabled = false,
  startIcon,
  endIcon,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      className={cx(styles.button, fullWidth && styles.fullWidth, className)}
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      data-loading={loading || undefined}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <span className={styles.spinner} data-testid="button-spinner" aria-hidden="true" />
      ) : (
        startIcon && (
          <span className={styles.icon} aria-hidden="true">
            {startIcon}
          </span>
        )
      )}
      <span className={styles.label}>{children}</span>
      {!loading && endIcon && (
        <span className={styles.icon} aria-hidden="true">
          {endIcon}
        </span>
      )}
    </button>
  )
}
