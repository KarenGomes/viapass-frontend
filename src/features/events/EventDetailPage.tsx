import { useCallback, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Heading, Skeleton, Text } from '@ds'
import { useQuery } from '@/shared/query'
import { eventKeys, fetchEventDetail } from '@/shared/api'
import { EventDescription } from './components/EventDescription'
import { EventHero } from './components/EventHero'
import { PurchaseCard } from './components/PurchaseCard'
import { SectorList } from './components/SectorList'
import type { EventDetail, Sector } from '@/shared/api'
import { useAuth } from '@/shared/auth'
import styles from './EventDetailPage.module.css'

/** Quanto tempo o detalhe fica fresco. Dentro disso, voltar à página não busca. */
const DETAIL_STALE_TIME = 5 * 60_000

/**
 * Detalhe do evento.
 *
 * O ganho de percepção está no `useQuery`: a listagem já semeou o cache com os
 * campos que ela conhece, então esta página **abre com conteúdo**, não com
 * spinner. A busca completa acontece em segundo plano e preenche o resto.
 *
 * Três estados possíveis ao entrar:
 * 1. veio da home → pinta na hora com dado parcial, revalida em segundo plano;
 * 2. já visitou há pouco → cache fresco, nenhuma requisição;
 * 3. abriu o link direto → carrega do zero, com skeleton.
 */
export function EventDetailPage() {
  const { id = '' } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [shareFeedback, setShareFeedback] = useState<string | null>(null)

  const { data, status, isFetching, isPlaceholder, error, refetch } = useQuery<EventDetail>(
    eventKeys.detail(id),
    () => fetchEventDetail(id),
    { staleTime: DETAIL_STALE_TIME, enabled: id !== '' },
  )

  const handleShare = useCallback(() => {
    const url = window.location.href

    // `navigator.share` só existe em contexto seguro e sobretudo no mobile;
    // a área de transferência é o caminho de sempre no desktop.
    if (navigator.share) {
      void navigator
        .share({ title: data?.name ?? 'ViaPass', url })
        .catch(() => undefined)
      return
    }

    void navigator.clipboard
      .writeText(url)
      .then(() => {
        setShareFeedback('Link copiado')
        window.setTimeout(() => setShareFeedback(null), 2000)
      })
      .catch(() => setShareFeedback(null))
  }, [data?.name])

  /**
   * Setor e botão de compra levam à mesma tela.
   *
   * O setor escolhido vai como parâmetro para a seleção destacar aquele bloco,
   * mas não restringe: o cliente que abriu pela Plateia A ainda pode escolher
   * um lugar no Mezanino sem voltar.
   *
   * Se o usuário não estiver logado, não navegamos. Apenas abrimos o modal de login
   * sobre a página atual. Quando o login tiver sucesso, a tela fará um reload.
   */
  const { isAuthenticated, openLoginModal } = useAuth()
  
  const goToSeatSelection = useCallback(
    (sector?: Sector) => {
      if (!isAuthenticated) {
        openLoginModal()
        return
      }

      const query = sector?.name ? `?setor=${encodeURIComponent(sector.name)}` : ''
      navigate(`/eventos/${id}/assentos${query}`)
    },
    [id, navigate, isAuthenticated, openLoginModal],
  )

  if (status === 'loading' || (status === 'idle' && id !== '')) {
    return <EventDetailSkeleton />
  }

  if (status === 'error' || !data) {
    return (
      <div className={styles.feedback}>
        <Heading level={1} size="title">
          Não foi possível carregar o evento
        </Heading>
        <Text variant="body">{error?.message ?? 'Tente novamente em instantes.'}</Text>
        <Button variant="secondary" onClick={() => void refetch()}>
          Tentar de novo
        </Button>
      </div>
    )
  }

  const isSoldOut = data.availableCapacity === 0 && !isPlaceholder

  return (
    <article className={styles.page}>
      <div className={styles.heroWrapper}>
        <EventHero
          event={data}
          isPartial={isPlaceholder}
          onShare={handleShare}
          shareFeedback={shareFeedback}
        />
      </div>

      <div className={styles.contentContainer}>
        <div className={styles.columns}>
          <div className={styles.main}>
            <EventDescription description={data.description} />
          </div>

          <PurchaseCard
            priceRange={data.priceRange}
            availableCapacity={data.availableCapacity}
            isSoldOut={isSoldOut}
            isLoading={isPlaceholder && isFetching}
            onBuy={() => goToSeatSelection()}
          />
        </div>

        <SectorList
          sectors={data.sectors}
          currency={data.priceRange?.currency ?? 'BRL'}
          isLoading={isPlaceholder && isFetching}
          onSelect={goToSeatSelection}
        />
      </div>
    </article>
  )
}

/** Esqueleto do acesso direto por link, quando não há nada em cache. */
function EventDetailSkeleton() {
  return (
    <div className={styles.page} aria-busy="true" aria-label="Carregando evento">
      <div className={styles.heroWrapper}>
        <Skeleton variant="rectangular" height="20rem" />
      </div>
      <div className={styles.contentContainer}>
        <div className={styles.columns}>
          <div className={styles.main}>
            <Skeleton width="16rem" height="2rem" />
            <Skeleton width="100%" />
            <Skeleton width="90%" />
            <Skeleton width="70%" />
          </div>
          <Skeleton variant="rectangular" height="12rem" />
        </div>
      </div>
    </div>
  )
}
