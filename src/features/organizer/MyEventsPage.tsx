import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, Heading, Icon, Pagination, Skeleton, Text } from '@ds'
import { useQuery } from '@/shared/query'
import { formatCurrency, formatEventDateShort } from '@/shared/format'
import {
  createEvent,
  eventKeys,
  fetchEventDetail,
  fetchMyEvents,
  publishEvent,
  updateEvent,
  type EventDetail,
  type EventFormPayload,
  type EventsResponse,
  type EventSummary,
} from '@/shared/api'
import { EventFormModal } from './components/EventFormModal'
import { OccupancyModal } from './components/OccupancyModal'
import styles from './MyEventsPage.module.css'

/** Quatro por página, como a home. */
const PAGE_SIZE = 4

const STATUS_LABEL: Record<string, { label: string; tone: 'success' | 'warning' | 'neutral' | 'danger' }> = {
  draft: { label: 'Rascunho', tone: 'warning' },
  published: { label: 'Publicado', tone: 'success' },
  onsale: { label: 'À venda', tone: 'success' },
  offsale: { label: 'Fora de venda', tone: 'neutral' },
  canceled: { label: 'Cancelado', tone: 'danger' },
  completed: { label: 'Encerrado', tone: 'neutral' },
}

/**
 * Painel do organizador.
 *
 * O grid é o mesmo formato da home — quatro por página com paginação — para
 * que a leitura seja familiar. O que muda é o que cada card oferece: além de
 * "ver evento", há edição e conferência de ocupação.
 */
export function MyEventsPage() {
  const navigate = useNavigate()

  const [page, setPage] = useState(1)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<EventDetail | null>(null)
  const [occupancyFor, setOccupancyFor] = useState<EventSummary | null>(null)
  const [isSubmitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const params = useMemo(() => ({ page, size: PAGE_SIZE }), [page])

  const { data, status, refetch } = useQuery<EventsResponse>(
    eventKeys.mine(params),
    () => fetchMyEvents(params),
    { staleTime: 0 },
  )

  const events = data?.data ?? []
  const meta = data?.meta ?? { page, size: PAGE_SIZE, totalItems: 0, totalPages: 0 }

  const openCreate = useCallback(() => {
    setEditing(null)
    setFormError(null)
    setFormOpen(true)
  }, [])

  /**
   * A edição precisa do evento **completo** — a listagem não traz
   * `seatMapConfig` nem endereço. Buscamos antes de abrir para o formulário
   * não aparecer com campos vazios que o organizador acharia que perdeu.
   */
  const openEdit = useCallback(async (summary: EventSummary) => {
    setFormError(null)

    try {
      const detail = await fetchEventDetail(summary.id)

      setEditing(detail)
      setFormOpen(true)
    } catch {
      setFormError('Não foi possível carregar o evento para edição.')
    }
  }, [])

  const handleSubmit = useCallback(
    async (payload: EventFormPayload) => {
      setSubmitting(true)
      setFormError(null)

      try {
        if (editing) {
          await updateEvent(editing.id, payload)
        } else {
          /**
           * Criar e publicar em sequência: um evento em rascunho não tem pool
           * de ingressos e é invisível para o cliente. Deixar a publicação
           * como segundo passo manual faria o organizador criar o evento e não
           * entender por que ninguém o encontra.
           */
          const created = await createEvent(payload)
          await publishEvent(created.id)
        }

        setFormOpen(false)
        setEditing(null)
        await refetch()
      } catch (cause) {
        const message =
          cause && typeof cause === 'object' && 'msg' in cause
            ? String((cause as { msg: unknown }).msg)
            : 'Não foi possível salvar o evento.'

        setFormError(message)
      } finally {
        setSubmitting(false)
      }
    },
    [editing, refetch],
  )

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <Heading level={1} size="displaySm">
            Meus eventos
          </Heading>
          <Text variant="bodySm" tone="default">
            {meta.totalItems} {meta.totalItems === 1 ? 'evento criado' : 'eventos criados'}
          </Text>
        </div>

        <Button variant="primary" onClick={openCreate} startIcon={<Icon name="plus" size="sm" />}>
          Criar evento
        </Button>
      </header>

      {status === 'loading' || status === 'idle' ? (
        <div className={styles.grid} aria-busy="true" aria-label="Carregando eventos">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} variant="rectangular" height="14rem" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <Card variant="outlined" padding="lg" className={styles.empty}>
          <Text variant="body" tone="default">
            Você ainda não criou nenhum evento.
          </Text>
          <Button variant="primary" onClick={openCreate} startIcon={<Icon name="plus" size="sm" />}>
            Criar o primeiro
          </Button>
        </Card>
      ) : (
        <>
          <ul className={styles.grid} role="list">
            {events.map((event) => {
              const badge = STATUS_LABEL[event.status] ?? STATUS_LABEL.draft

              return (
                <li key={event.id}>
                  <Card variant="elevated" padding="none" className={styles.card}>
                    <div
                      className={styles.cover}
                      style={
                        event.imageUrl ? { backgroundImage: `url(${event.imageUrl})` } : undefined
                      }
                      aria-hidden="true"
                    />

                    <div className={styles.body}>
                      <div className={styles.cardHeader}>
                        <Text as="span" variant="titleSm" weight="bold" tone="strong">
                          {event.name}
                        </Text>
                        <Badge tone={badge?.tone ?? 'neutral'}>{badge?.label ?? 'Rascunho'}</Badge>
                      </div>

                      <span className={styles.fact}>
                        <Icon name="calendar" size="sm" />
                        {formatEventDateShort(event.eventDate, event.eventTime)}
                      </span>

                      {event.venue && (
                        <span className={styles.fact}>
                          <Icon name="pin" size="sm" />
                          {[event.venue.name, event.venue.city].filter(Boolean).join(', ')}
                        </span>
                      )}

                      <div className={styles.metrics}>
                        <Text as="span" variant="caption" tone="subtle">
                          {event.availableCapacity} de {event.totalCapacity} disponíveis
                        </Text>
                        {event.priceFrom !== null && (
                          <Text as="span" variant="caption" tone="subtle">
                            a partir de {formatCurrency(event.priceFrom)}
                          </Text>
                        )}
                      </div>

                      <div className={styles.actions}>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => navigate(`/eventos/${event.id}`)}
                        >
                          Ver evento
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => void openEdit(event)}
                          startIcon={<Icon name="pencil" size="sm" />}
                        >
                          Editar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setOccupancyFor(event)}
                          startIcon={<Icon name="grid" size="sm" />}
                        >
                          Ocupação
                        </Button>
                      </div>
                    </div>
                  </Card>
                </li>
              )
            })}
          </ul>

          {meta.totalPages > 1 && (
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          )}
        </>
      )}

      <EventFormModal
        isOpen={formOpen}
        event={editing}
        isSubmitting={isSubmitting}
        error={formError}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSubmit={(payload) => void handleSubmit(payload)}
      />

      {occupancyFor && (
        <OccupancyModal
          isOpen
          eventId={occupancyFor.id}
          eventName={occupancyFor.name}
          onClose={() => setOccupancyFor(null)}
        />
      )}
    </div>
  )
}
