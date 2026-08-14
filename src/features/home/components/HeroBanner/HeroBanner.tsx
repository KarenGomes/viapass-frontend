import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { resolveAssetUrl, type EventSummary } from '@/shared/api'
import { formatEventDate } from '@/shared/format'
import { Badge, Icon, Text } from '@ds'
import styles from './HeroBanner.module.css'

interface HeroBannerProps {
  events: EventSummary[]
}

const ROTATION_MS = 6000

/**
 * Carrossel do topo, em três posições.
 *
 * O item central fica maior e nítido; os vizinhos aparecem atrás, recuados e
 * cortados pelas bordas. **Sem opacidade** — a versão anterior esmaecia as
 * laterais, o que dava a impressão de imagem quebrada ou ainda carregando. A
 * hierarquia vem de escala, sombra e recorte, não de transparência.
 *
 * Só o item central recebe o texto e o link: um card recuado e parcialmente
 * fora da tela não comporta leitura, e um alvo de clique cortado pela borda é
 * um alvo que erra.
 */
export const HeroBanner = ({ events }: HeroBannerProps) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (events.length <= 1 || isPaused) return

    const timer = window.setInterval(() => {
      setCurrentIndex((previous) => (previous + 1) % events.length)
    }, ROTATION_MS)

    return () => window.clearInterval(timer)
  }, [events.length, isPaused])

  if (events.length === 0) return null

  const go = (delta: number) =>
    setCurrentIndex((previous) => (previous + delta + events.length) % events.length)

  /** Posição relativa ao item ativo: -1 atrás à esquerda, 0 centro, 1 à direita. */
  const positionOf = (index: number): number => {
    const half = Math.floor(events.length / 2)
    let offset = index - currentIndex

    // Normaliza para o caminho mais curto, para o item não atravessar a tela.
    if (offset > half) offset -= events.length
    if (offset < -half) offset += events.length

    return offset
  }

  return (
    <section
      className={styles.banner}
      aria-roledescription="carrossel"
      aria-label="Eventos em destaque"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className={styles.stage}>
        {events.map((event, index) => {
          const position = positionOf(index)
          const isActive = position === 0
          // Além dos vizinhos imediatos, o item não é desenhado.
          const isVisible = Math.abs(position) <= 1

          return (
            <article
              key={event.id}
              className={styles.slide}
              data-position={isVisible ? position : 'hidden'}
              aria-hidden={!isActive}
              // Item recuado sai da ordem de tabulação: não é alcançável nem
              // legível, então não deve receber foco.
              inert={!isActive}
            >
              <div
                className={styles.image}
                style={
                  resolveAssetUrl(event.imageUrl)
                    ? { backgroundImage: `url(${resolveAssetUrl(event.imageUrl)})` }
                    : undefined
                }
                role="presentation"
              />

              {isActive && (
                <div className={styles.scrim}>
                  <div className={styles.content}>
                    <Badge tone="primary">Destaque exclusivo</Badge>

                    <h2 className={styles.title}>{event.name}</h2>

                    {event.description && (
                      <Text tone="inverse" variant="bodySm" className={styles.description}>
                        {event.description}
                      </Text>
                    )}

                    <span className={styles.date}>
                      <Icon name="calendar" size="sm" />
                      {formatEventDate(event.eventDate)}
                      {event.eventTime ? `, ${event.eventTime.slice(0, 5)}` : ''}
                    </span>

                    <Link to={`/eventos/${event.id}`} className={styles.cta}>
                      Comprar ingressos
                    </Link>
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>

      {events.length > 1 && (
        <>
          <button
            type="button"
            className={`${styles.nav} ${styles.prev}`}
            onClick={() => go(-1)}
            aria-label="Evento anterior"
          >
            <Icon name="chevronLeft" size="sm" />
          </button>

          <button
            type="button"
            className={`${styles.nav} ${styles.next}`}
            onClick={() => go(1)}
            aria-label="Próximo evento"
          >
            <Icon name="chevronRight" size="sm" />
          </button>

          <div className={styles.dots} role="tablist" aria-label="Escolher destaque">
            {events.map((event, index) => (
              <button
                key={event.id}
                type="button"
                role="tab"
                className={styles.dot}
                data-active={index === currentIndex || undefined}
                aria-selected={index === currentIndex}
                aria-label={event.name}
                onClick={() => setCurrentIndex(index)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
