import { Text } from '@ds'
import styles from './SeatLegend.module.css'

/**
 * Legenda do mapa.
 *
 * As amostras usam os mesmos tokens dos assentos (`--vp-seat-*`), não cores
 * copiadas: se o estado "ocupado" mudar de tom, a legenda muda junto. Legenda
 * que discorda do mapa é pior que não ter legenda.
 */
const ITEMS = [
  { key: 'available', label: 'Disponível' },
  { key: 'selected', label: 'Selecionado' },
  { key: 'occupied', label: 'Ocupado' },
  { key: 'vip', label: 'VIP' },
] as const

export function SeatLegend() {
  return (
    <ul className={styles.legend} role="list">
      {ITEMS.map((item) => (
        <li key={item.key} className={styles.item}>
          <span className={styles.swatch} data-state={item.key} aria-hidden="true" />
          <Text as="span" variant="caption" tone="subtle" uppercase>
            {item.label}
          </Text>
        </li>
      ))}
    </ul>
  )
}
