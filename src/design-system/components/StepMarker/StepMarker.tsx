import type { HTMLAttributes } from 'react'
import { cx } from '../../utils'
import { Icon } from '../Icon'
import styles from './StepMarker.module.css'

export type StepState = 'idle' | 'active' | 'complete'

export interface StepMarkerProps extends HTMLAttributes<HTMLSpanElement> {
  /** Número da etapa, 1-indexado, como no checkout do Figma. */
  step: number
  state?: StepState
  /** Rótulo acessível da etapa, ex.: "Pagamento e dados do comprador". */
  label: string
}

/**
 * Marcador numerado das etapas do checkout (nós 2:641 / 2:770 / 2:886).
 * Concluída vira um "check"; o número segue disponível para leitores de tela
 * porque o ícone sozinho não diz de qual etapa se trata.
 */
export function StepMarker({ step, state = 'idle', label, className, ...rest }: StepMarkerProps) {
  const stateLabel =
    state === 'complete' ? 'concluída' : state === 'active' ? 'em andamento' : 'pendente'

  return (
    <span className={cx(styles.marker, className)} data-state={state} {...rest}>
      <span className={styles.visuallyHidden}>{`Etapa ${step}, ${label}, ${stateLabel}`}</span>
      <span aria-hidden="true" className={styles.glyph}>
        {state === 'complete' ? <Icon name="check" size="sm" /> : step}
      </span>
    </span>
  )
}
