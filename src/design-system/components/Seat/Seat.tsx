import type { ButtonHTMLAttributes } from 'react'
import { cx } from '../../utils'
import styles from './Seat.module.css'

export type SeatState = 'available' | 'selected' | 'occupied' | 'vip'

export interface SeatProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** Estados da legenda do mapa de assentos (nó 1:334). */
  state: SeatState
  /** Fileira, ex.: "A". */
  row: string
  /** Número do assento dentro da fileira. */
  number: number
}

/**
 * Assento do mapa. É um `button` de verdade — não uma `div` clicável — para
 * ganhar foco, teclado e estado `aria-pressed` sem trabalho extra.
 *
 * Assento ocupado fica desabilitado: o desafio exige que o mesmo lugar não
 * seja vendido duas vezes, e a interface não deve nem sugerir que dá.
 */
export function Seat({ state, row, number, className, disabled, ...rest }: SeatProps) {
  const isOccupied = state === 'occupied'
  const stateLabel: Record<SeatState, string> = {
    available: 'disponível',
    selected: 'selecionado',
    occupied: 'ocupado',
    vip: 'VIP disponível',
  }

  return (
    <button
      type="button"
      className={cx(styles.seat, className)}
      data-state={state}
      aria-pressed={state === 'selected'}
      aria-label={`Fileira ${row}, assento ${number}, ${stateLabel[state]}`}
      disabled={disabled ?? isOccupied}
      {...rest}
    >
      <span aria-hidden="true">{number}</span>
    </button>
  )
}
