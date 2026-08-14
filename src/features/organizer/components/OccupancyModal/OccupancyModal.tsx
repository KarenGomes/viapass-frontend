import { Modal, Seat, Skeleton, Text } from '@ds'
import { useQuery } from '@/shared/query'
import { eventKeys, fetchSeatMap, groupSeats, type SeatMapResponse } from '@/shared/api'
import styles from './OccupancyModal.module.css'

interface OccupancyModalProps {
  isOpen: boolean
  eventId: string
  eventName: string
  onClose: () => void
}

/**
 * Ocupação do evento, para o organizador.
 *
 * Reaproveita o mesmo endpoint e o mesmo agrupamento da tela de compra — a
 * diferença é o propósito: aqui os assentos não são clicáveis, porque o
 * organizador está conferindo, não comprando.
 *
 * `staleTime: 0` porque a ocupação muda a cada venda: exibir número velho aqui
 * é pior do que demorar um instante a mais para abrir.
 */
export function OccupancyModal({ isOpen, eventId, eventName, onClose }: OccupancyModalProps) {
  const { data, status } = useQuery<SeatMapResponse>(
    eventKeys.seatMap(eventId),
    () => fetchSeatMap(eventId),
    { enabled: isOpen && eventId !== '', staleTime: 0 },
  )

  const sections = groupSeats(data?.seats ?? [])
  const occupied = (data?.totalCount ?? 0) - (data?.availableCount ?? 0)
  const rate = data?.totalCount ? Math.round((occupied / data.totalCount) * 100) : 0

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Ocupação — ${eventName}`} size="lg">
      {status === 'loading' || status === 'idle' ? (
        <div className={styles.loading} aria-busy="true">
          <Skeleton variant="rectangular" height="4rem" />
          <Skeleton variant="rectangular" height="12rem" />
        </div>
      ) : (
        <div className={styles.content}>
          <dl className={styles.stats}>
            <div className={styles.stat}>
              <dt>Ocupados</dt>
              <dd>{occupied}</dd>
            </div>
            <div className={styles.stat}>
              <dt>Disponíveis</dt>
              <dd>{data?.availableCount ?? 0}</dd>
            </div>
            <div className={styles.stat}>
              <dt>Total</dt>
              <dd>{data?.totalCount ?? 0}</dd>
            </div>
            <div className={styles.stat} data-highlight="true">
              <dt>Taxa de ocupação</dt>
              <dd>{rate}%</dd>
            </div>
          </dl>

          {data?.seatType === 'general_admission' ? (
            <Text variant="bodySm" tone="default">
              Evento de pista — não há lugares marcados. A ocupação acima é por quantidade.
            </Text>
          ) : sections.length === 0 ? (
            <Text variant="bodySm" tone="default">
              Este evento ainda não foi publicado, então não há ingressos gerados.
            </Text>
          ) : (
            <div className={styles.map}>
              {sections.map((section) => (
                <section key={section.name} className={styles.section}>
                  <Text variant="caption" weight="bold" uppercase tone="brand">
                    {section.name}
                  </Text>

                  <div className={styles.rows}>
                    {section.rows.map((row) => (
                      <div key={row.label} className={styles.row}>
                        <span className={styles.rowLabel} aria-hidden="true">
                          {row.label}
                        </span>
                        {row.seats.map((seat) => (
                          <Seat
                            key={seat.id}
                            row={row.label}
                            number={seat.number ?? 0}
                            state={seat.available ? 'available' : 'occupied'}
                            // Conferência, não compra: nada aqui é clicável.
                            disabled
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      )}
    </Modal>
  )
}
