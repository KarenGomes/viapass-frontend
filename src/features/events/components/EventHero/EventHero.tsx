import { Badge, Heading, Icon, Skeleton, Text } from '@ds'
import { formatEventDate, formatEventWeekdayTime, maxInstallments } from '@/shared/format'
import { resolveAssetUrl, type EventDetail } from '@/shared/api'
import styles from './EventHero.module.css'

interface EventHeroProps {
  event: EventDetail
  /** Dados ainda parciais, vindos da listagem. Endereço completo não chegou. */
  isPartial: boolean
  onShare: () => void
  shareFeedback: string | null
}

/**
 * Topo da página: imagem do evento desfocada ao fundo, com os dados essenciais
 * por cima.
 *
 * A imagem entra como fundo em CSS, e não em `<img>`, porque é ambientação —
 * a informação está no texto. Um `<img>` aqui pediria um `alt` que só repetiria
 * o título logo abaixo.
 */
export function EventHero({ event, isPartial, onShare, shareFeedback }: EventHeroProps) {
  const installments = maxInstallments(event.priceRange?.max ?? event.priceFrom)
  const venueLine = [event.venue?.name, event.venue?.addressLine1, cityLine(event)]
    .filter(Boolean)
    .join(' - ')

  return (
    <section className={styles.hero} aria-labelledby="event-title">
      {event.imageUrl && (
        <div
          className={styles.backdrop}
          style={{ backgroundImage: `url(${resolveAssetUrl(event.imageUrl)})` }}
          aria-hidden="true"
        />
      )}
      <div className={styles.scrim} aria-hidden="true" />

      <div className={styles.content}>
        {event.classification?.segmentName && (
          <Badge tone="primary" className={styles.segment}>
            {event.classification.segmentName}
          </Badge>
        )}

        <Heading level={1} size="display" tone="inverse" id="event-title" className={styles.title}>
          {event.name}
        </Heading>

        <dl className={styles.facts}>
          <div className={styles.fact}>
            <dt className={styles.factIcon}>
              <Icon name="calendar" size="sm" />
              <span className={styles.srOnly}>Data</span>
            </dt>
            <dd className={styles.factValue}>{formatEventDate(event.eventDate)}</dd>
          </div>

          <div className={styles.fact}>
            <dt className={styles.factIcon}>
              <Icon name="clock" size="sm" />
              <span className={styles.srOnly}>Horário</span>
            </dt>
            <dd className={styles.factValue}>
              {formatEventWeekdayTime(event.eventDate, event.eventTime)}
              <span className={styles.factNote}>Horários referentes ao local do evento.</span>
            </dd>
          </div>

          <div className={styles.fact}>
            <dt className={styles.factIcon}>
              <Icon name="pin" size="sm" />
              <span className={styles.srOnly}>Local</span>
            </dt>
            <dd className={styles.factValue}>
              {/*
                O endereço completo só existe no detalhe. Enquanto a
                revalidação não chega, mostramos o skeleton em vez do nome
                sozinho — trocar "Teatro X" por "Teatro X - Rua Y" no meio da
                leitura desloca a linha e chama mais atenção que o carregamento.
              */}
              {isPartial && !event.venue?.addressLine1 ? (
                <Skeleton width="18rem" />
              ) : (
                venueLine || '—'
              )}
            </dd>
          </div>
        </dl>

        <div className={styles.actions}>
          <span className={styles.installments}>
            <Icon name="card" size="sm" />
            Parcele em até {installments}x
          </span>

          <button type="button" className={styles.shareButton} onClick={onShare}>
            <Icon name={shareFeedback ? 'check' : 'share'} size="sm" />
            {shareFeedback ?? 'Compartilhar'}
          </button>
        </div>

        {/* Confirmação anunciada por leitor de tela sem roubar o foco. */}
        <Text
          as="span"
          variant="caption"
          className={styles.srOnly}
          role="status"
          aria-live="polite"
        >
          {shareFeedback ?? ''}
        </Text>
      </div>
    </section>
  )
}

function cityLine(event: EventDetail): string {
  const { city, stateCode } = event.venue ?? {}

  return [city, stateCode].filter(Boolean).join(' - ')
}
