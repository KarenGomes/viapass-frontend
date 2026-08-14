import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, Heading, Modal, Text } from '@ds'
import { useQuery } from '@/shared/query'
import { useFavorites } from '@/shared/favorites'
import { EventGrid } from '@/shared/components'
import { fetchEventsByIds, type EventDetail, type EventSummary } from '@/shared/api'
import styles from './FavoritesPage.module.css'

/**
 * Eventos favoritados.
 *
 * A lista de ids vem do navegador; os dados de cada evento vêm da API — e quase
 * sempre do cache, porque favoritar exige ter visto o evento antes.
 *
 * Reaproveita `EventGrid` da home em densidade `compact`: cards quadrados, até
 * quatro por linha. É vitrine de reconhecimento, não de leitura — quem chega
 * aqui já sabe o que salvou e está procurando pela capa.
 */
export function FavoritesPage() {
  const { ids, remove } = useFavorites()

  /** Confirmação pendente. `null` = nenhum modal aberto. */
  const [pendingRemoval, setPendingRemoval] = useState<EventSummary | null>(null)

  // A chave inclui os ids: descurtir muda a chave e a lista se refaz do cache,
  // sem requisição — os eventos restantes já estão lá.
  const key = useMemo(() => ['favorites', ids.join(',')] as const, [ids])

  const { data, status } = useQuery<EventDetail[]>(
    key,
    () => fetchEventsByIds(ids),
    { enabled: ids.length > 0, staleTime: 60_000 },
  )

  const confirmRemoval = useCallback(() => {
    if (!pendingRemoval) return

    remove(pendingRemoval.id)
    setPendingRemoval(null)
  }, [pendingRemoval, remove])

  /**
   * O detalhe traz `VenueDetail` (com campos anuláveis); a grade espera o
   * `Venue` do resumo. A conversão é explícita para o card não precisar
   * conhecer as duas formas.
   */
  const events: EventSummary[] = (data ?? []).map((event) => ({
    ...event,
    venue: event.venue
      ? {
          id: event.venue.id,
          name: event.venue.name,
          city: event.venue.city ?? '',
          stateCode: event.venue.stateCode ?? '',
        }
      : null,
  }))

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Heading level={1} size="displaySm">
          Eventos favoritados
        </Heading>
        <Text variant="bodySm" tone="default">
          {ids.length === 0
            ? 'Você ainda não favoritou nenhum evento'
            : `${ids.length} ${ids.length === 1 ? 'evento salvo' : 'eventos salvos'}`}
        </Text>
      </header>

      {ids.length === 0 ? (
        <Card variant="outlined" padding="lg" className={styles.empty}>
          <Text variant="body" tone="default">
            Toque no coração de um evento para salvá-lo aqui e encontrá-lo depois.
          </Text>
          <Link to="/" className={styles.emptyAction}>
            Explorar eventos
          </Link>
        </Card>
      ) : (
        <EventGrid
          events={events}
          isLoading={status === 'loading' || status === 'idle'}
          density="compact"
          emptyMessage="Não conseguimos carregar seus favoritos agora."
          onUnfavorite={setPendingRemoval}
        />
      )}

      {/*
        Descurtir aqui **remove o item da tela** — diferente da home, onde o
        card continua visível. Ação que faz conteúdo sumir pede confirmação:
        um toque errado no coração apagaria o evento da lista sem volta óbvia.
      */}
      <Modal
        isOpen={pendingRemoval !== null}
        onClose={() => setPendingRemoval(null)}
        title="Remover dos favoritos?"
        size="sm"
      >
        <div className={styles.confirm}>
          <Text variant="body" tone="default">
            <strong>{pendingRemoval?.name}</strong> sairá da sua lista de favoritos. Você pode
            favoritá-lo de novo a qualquer momento pela página do evento.
          </Text>

          <div className={styles.confirmActions}>
            <Button variant="secondary" onClick={() => setPendingRemoval(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={confirmRemoval}>
              Remover
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
