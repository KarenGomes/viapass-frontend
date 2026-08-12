import { useId } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { cx } from '../../utils'
import styles from './Input.module.css'

export type InputSize = 'md' | 'lg'

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Rótulo visível. Obrigatório: campo sem rótulo não passa em acessibilidade. */
  label: string
  /** Texto de apoio, exibido abaixo do campo quando não há erro. */
  hint?: string
  /** Mensagem de erro. Quando presente, substitui o hint e marca o campo. */
  error?: string
  inputSize?: InputSize
  startAdornment?: ReactNode
  endAdornment?: ReactNode
  /** Esconde o rótulo visualmente, mantendo-o para leitores de tela. */
  hideLabel?: boolean
}

export function Input({
  label,
  hint,
  error,
  inputSize = 'md',
  startAdornment,
  endAdornment,
  hideLabel = false,
  required,
  disabled,
  id,
  className,
  ...rest
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const hasError = Boolean(error)

  return (
    <div className={cx(styles.field, className)} data-disabled={disabled || undefined}>
      <label className={cx(styles.label, hideLabel && styles.visuallyHidden)} htmlFor={inputId}>
        {label}
        {required && (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className={styles.control} data-size={inputSize} data-invalid={hasError || undefined}>
        {startAdornment && (
          <span className={styles.adornment} aria-hidden="true">
            {startAdornment}
          </span>
        )}
        <input
          id={inputId}
          className={styles.input}
          required={required}
          disabled={disabled}
          aria-invalid={hasError || undefined}
          aria-describedby={hasError ? errorId : hint ? hintId : undefined}
          {...rest}
        />
        {endAdornment && (
          <span className={styles.adornment} aria-hidden="true">
            {endAdornment}
          </span>
        )}
      </div>

      {hasError ? (
        <p className={styles.error} id={errorId} role="alert">
          {error}
        </p>
      ) : (
        hint && (
          <p className={styles.hint} id={hintId}>
            {hint}
          </p>
        )
      )}
    </div>
  )
}
