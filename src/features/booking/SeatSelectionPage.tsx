import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Card, Heading, Icon, Skeleton, Text } from '@ds'
import { useQuery } from '@/shared/query'
import { formatEventDateShort } from '@/shared/format'
import {
  createOrder,
  eventKeys,
  fetchEventDetail,
  fetchSeatMap,
  groupSeats,
  type EventDetail,
} from '@/shared/api'
import { ReservationSummary } from './components/ReservationSummary'
import { SeatLegend } from './components/SeatLegend'
import { SeatMap } from './components/SeatMap'
import type { SeatInfo, SeatMapResponse } from '@/shared/api'
import styles from './SeatSelectionPage.module.css'

/** Teto por pedido, espelhando `MAX_TICKETS_PER_ORDER` do back-end. */
const MAX_SEATS = 8

const ZOOM = { min: 0.75, max: 1.75, step: 0.25 }

/**
 * Seleção de assentos (Figma 1:334).
 *
 * A reserva acontece **aqui**, ao prosseguir — não no fim do checkout. Segurar
 * os lugares só depois de preencher o formulário deixaria o cliente digitar
 * tudo para descobrir no último clique que alguém levou o assento.
 *
 * O mapa não fica fresco por muito tempo: outra pessoa pode estar comprando
 * agora. `staleTime: 0` faz a revalidação acontecer a cada visita.
 */
export function SeatSelectionPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [zoom, setZoom] = useState(1)
  const [isSubmitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // O detalhe já costuma estar em cache — o usuário chegou aqui pela tela do
  // evento — então isto normalmente não gera requisição.
  const { data: event } = useQuery<EventDetail>(
    eventKeys.detail(id),
    () => fetchEventDetail(id),
    { enabled: id !== '' },
  )

  const { data: seatMap, status } = useQuery<SeatMapResponse>(
    eventKeys.seatMap(id),
    () => fetchSeatMap(id),
    { enabled: id !== '', staleTime: 0 },
  )

  const sections = useMemo(() => groupSeats(seatMap?.seats ?? []), [seatMap])

  const seatsById = useMemo(
    () => new Map((seatMap?.seats ?? []).map((seat) => [seat.id, seat])),
    [seatMap],
  )

  const selectedSeats = useMemo(
    () => selectedIds.map((seatId) => seatsById.get(seatId)).filter(Boolean) as SeatInfo[],
    [selectedIds, seatsById],
  )

  const toggleSeat = useCallback((seat: SeatInfo) => {
    setError(null)
    setSelectedIds((current) => {
      if (current.includes(seat.id)) {
        return current.filter((seatId) => seatId !== seat.id)
      }

      if (current.length >= MAX_SEATS) {
        setError(`Máximo de ${MAX_SEATS} ingressos por pedido.`)
        return current
      }

      return [...current, seat.id]
    })
  }, [])

  const removeSeat = useCallback((seat: SeatInfo) => {
    setSelectedIds((current) => current.filter((seatId) => seatId !== seat.id))
  }, [])

  const handleProceed = useCallback(async () => {
    setSubmitting(true)
    setError(null)

    try {
      const order = await createOrder({ eventId: id, ticketIds: selectedIds })

      navigate(`/checkout/${order.id}`)
    } catch (cause) {
      // O 409 aqui é o caso real de outra pessoa ter levado o assento entre a
      // renderização do mapa e o clique. A mensagem do back-end já explica.
      const message =
        cause && typeof cause === 'object' && 'msg' in cause
          ? String((cause as { msg: unknown }).msg)
          : 'Não foi possível reservar. Tente novamente.'

      setError(message)
      setSelectedIds([])
      setSubmitting(false)
    }
  }, [id, selectedIds, navigate])

  if (status === 'loading' || status === 'idle') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Carregando mapa de assentos">
        <Skeleton variant="rectangular" height="8rem" />
        <div className={styles.columns}>
          <Skeleton variant="rectangular" height="28rem" />
          <Skeleton variant="rectangular" height="20rem" />
        </div>
      </div>
    )
  }

  if (seatMap?.seatType === 'general_admission') {
    return (
      <div className={styles.feedback}>
        <Heading level={1} size="title">
          Este evento é de pista
        </Heading>
        <Text variant="body">
          Não há assentos marcados — a compra é por quantidade. A tela de pista ainda não foi
          implementada.
        </Text>
        <Button variant="secondary" onClick={() => navigate(`/eventos/${id}`)}>
          Voltar ao evento
        </Button>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <Card variant="outlined" padding="lg" className={styles.eventCard}>
        <Heading level={1} size="displaySm">
          {event?.name ?? <Skeleton width="20rem" />}
        </Heading>
        <div className={styles.eventFacts}>
          <span className={styles.fact}>
            <Icon name="calendar" size="sm" />
            {formatEventDateShort(event?.eventDate, event?.eventTime)}
          </span>
          {event?.venue && (
            <span className={styles.fact}>
              <Icon name="pin" size="sm" />
              {[event.venue.name, event.venue.city].filter(Boolean).join(', ')}
            </span>
          )}
        </div>
      </Card>

      <div className={styles.columns}>
        <Card variant="outlined" padding="lg" className={styles.mapCard}>
          <div className={styles.mapHeader}>
            <Heading level={2} size="titleSm">
              Selecione seus assentos
            </Heading>

            <div className={styles.zoom}>
              <button
                type="button"
                className={styles.zoomButton}
                onClick={() => setZoom((value) => Math.max(ZOOM.min, value - ZOOM.step))}
                disabled={zoom <= ZOOM.min}
                aria-label="Diminuir zoom do mapa"
              >
                −
              </button>
              <button
                type="button"
                className={styles.zoomButton}
                onClick={() => setZoom((value) => Math.min(ZOOM.max, value + ZOOM.step))}
                disabled={zoom >= ZOOM.max}
                aria-label="Aumentar zoom do mapa"
              >
                +
              </button>
            </div>
          </div>

          <SeatMap
            sections={sections}
            selectedIds={new Set(selectedIds)}
            zoom={zoom}
            onToggle={toggleSeat}
          />

          <SeatLegend />
        </Card>

        <ReservationSummary
          seats={selectedSeats}
          isSubmitting={isSubmitting}
          error={error}
          onRemove={removeSeat}
          onProceed={() => void handleProceed()}
        />
      </div>
    </div>
  )
}
