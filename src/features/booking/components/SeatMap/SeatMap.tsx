import { Seat, Text } from '@ds'
import type { SeatInfo, SeatSection } from '@/shared/api'
import styles from './SeatMap.module.css'

interface SeatMapProps {
  sections: SeatSection[]
  selectedIds: Set<string>
  /** Fator de ampliação aplicado ao mapa inteiro. */
  zoom: number
  onToggle: (seat: SeatInfo) => void
}

/**
 * Mapa de assentos: palco no topo, setores em sequência.
 *
 * O `Seat` do design system já resolve estado, foco e rótulo acessível — aqui
 * fica só o arranjo espacial.
 *
 * O zoom entra como `--seat-scale` no container e não como `transform: scale`
 * no mapa inteiro: escalar por transform aumentaria a área clicável junto com
 * a visual, mas o alvo de toque continuaria desalinhado do que se vê, e o
 * texto ficaria borrado.
 */
export function SeatMap({ sections, selectedIds, zoom, onToggle }: SeatMapProps) {
  return (
    <div className={styles.map} style={{ '--seat-scale': zoom } as React.CSSProperties}>
      <div className={styles.stage}>
        <Text as="span" variant="caption" weight="semibold" uppercase tone="brand">
          Palco
        </Text>
      </div>

      {sections.map((section) => (
        <section key={section.name} className={styles.section} aria-label={`Setor ${section.name}`}>
          <Text variant="caption" weight="bold" uppercase tone="brand" className={styles.sectionName}>
            {section.name}
          </Text>

          <div className={styles.rows}>
            {section.rows.map((row) => (
              <div key={row.label} className={styles.row}>
                <span className={styles.rowLabel} aria-hidden="true">
                  {row.label}
                </span>

                <div className={styles.seats}>
                  {row.seats.map((seat) => (
                    <Seat
                      key={seat.id}
                      row={row.label}
                      number={seat.number ?? 0}
                      state={seatState(seat, selectedIds.has(seat.id))}
                      onClick={() => onToggle(seat)}
                      className={styles.seat}
                    />
                  ))}
                </div>

                {/* Rótulo repetido à direita, como no design: em fileiras
                    largas o da esquerda sai do campo de visão. */}
                <span className={styles.rowLabel} aria-hidden="true">
                  {row.label}
                </span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function seatState(seat: SeatInfo, isSelected: boolean) {
  if (isSelected) return 'selected' as const
  if (!seat.available) return 'occupied' as const

  return 'available' as const
}
