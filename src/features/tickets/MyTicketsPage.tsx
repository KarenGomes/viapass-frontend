import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, Heading, Icon, Skeleton, Text } from '@ds'
import { useQuery } from '@/shared/query'
import { formatEventDateShort } from '@/shared/format'
import {
  fetchMyTickets,
  groupTicketsByEvent,
  ticketKeys,
  type TicketsResponse,
} from '@/shared/api'
import { TicketCard } from './components/TicketCard'
import styles from './MyTicketsPage.module.css'

/**
 * Meus ingressos.
 *
 * Agrupado por evento e recolhido por padrão: quem tem ingressos para três
 * eventos quer achar o de hoje, não rolar por doze QR Codes.
 *
 * O QR de cada ingresso só é buscado quando o bloco abre — ver `TicketCard`.
 * O primeiro evento vem aberto porque é o mais próximo, e quase sempre é o que
 * a pessoa veio consultar.
 */
export function MyTicketsPage() {
  const params = useMemo(() => ({ page: 1, size: 100 }), [])

  const { data, status, error, refetch } = useQuery<TicketsResponse>(
    ticketKeys.mine(params),
    () => fetchMyTickets(params),
    { staleTime: 60_000 },
  )

  const groups = useMemo(() => groupTicketsByEvent(data?.data ?? []), [data])

  const [expanded, setExpanded] = useState<string | null>(null)
  // O primeiro grupo abre por padrão, mas sem travar: assim que o cliente
  // interage, `expanded` passa a mandar.
  const openId = expanded ?? groups[0]?.event.id ?? null

  if (status === 'loading' || status === 'idle') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Carregando ingressos">
        <Skeleton width="14rem" height="2rem" />
        <Skeleton variant="rectangular" height="8rem" />
        <Skeleton variant="rectangular" height="8rem" />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className={styles.page}>
        <Heading level={1} size="displaySm">
          Meus ingressos
        </Heading>
        <Text variant="body">{error?.message ?? 'Não foi possível carregar seus ingressos.'}</Text>
        <Button variant="secondary" onClick={() => void refetch()}>
          Tentar de novo
        </Button>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Heading level={1} size="displaySm">
          Meus ingressos
        </Heading>
        <Text variant="bodySm" tone="default">
          {groups.length === 0
            ? 'Nenhum ingresso por aqui ainda'
            : `${groups.length} ${groups.length === 1 ? 'evento' : 'eventos'}`}
        </Text>
      </header>

      {groups.length === 0 ? (
        <Card variant="outlined" padding="lg" className={styles.empty}>
          <Text variant="body" tone="default">
            Você ainda não tem ingressos. Que tal encontrar um evento?
          </Text>
          <Link to="/" className={styles.emptyAction}>
            Ver eventos
          </Link>
        </Card>
      ) : (
        <ul className={styles.list} role="list">
          {groups.map((group) => {
            const isOpen = openId === group.event.id
            const panelId = `tickets-${group.event.id}`
            const usedCount = group.tickets.filter((ticket) => ticket.status === 'used').length

            return (
              <li key={group.event.id}>
                <Card variant="outlined" padding="none" className={styles.group}>
                  <h2 className={styles.groupHeading}>
                    <button
                      type="button"
                      className={styles.trigger}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setExpanded(isOpen ? '' : group.event.id)}
                    >
                      <span className={styles.triggerInfo}>
                        <Text as="span" variant="titleSm" weight="bold" tone="strong">
                          {group.event.name}
                        </Text>
                        <span className={styles.facts}>
                          <span className={styles.fact}>
                            <Icon name="calendar" size="sm" />
                            {formatEventDateShort(group.event.eventDate, group.event.eventTime)}
                          </span>
                          {group.event.venueName && (
                            <span className={styles.fact}>
                              <Icon name="pin" size="sm" />
                              {[group.event.venueName, group.event.city]
                                .filter(Boolean)
                                .join(', ')}
                            </span>
                          )}
                        </span>
                      </span>

                      <span className={styles.triggerMeta}>
                        <Badge tone={usedCount === group.tickets.length ? 'neutral' : 'primary'}>
                          {group.tickets.length}{' '}
                          {group.tickets.length === 1 ? 'ingresso' : 'ingressos'}
                        </Badge>
                        <Icon
                          name="chevronDown"
                          size="sm"
                          className={isOpen ? styles.chevronOpen : undefined}
                        />
                      </span>
                    </button>
                  </h2>

                  {isOpen && (
                    <div id={panelId} className={styles.panel}>
                      {group.tickets.map((ticket) => (
                        <TicketCard key={ticket.id} ticket={ticket} isVisible={isOpen} />
                      ))}
                    </div>
                  )}
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
