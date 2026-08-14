import { Button, Card, Icon, Text } from '@ds'
import { formatEventDate } from '@/shared/format'
import type { GateResponse, ValidationResult } from '../../api/gate.queries'
import styles from './ValidationResultCard.module.css'

interface ValidationResultCardProps {
  response: GateResponse
  onNext: () => void
}

/**
 * Veredito da leitura.
 *
 * O resultado precisa ser legível de relance, a um braço de distância, num
 * corredor com fila: por isso cor de fundo inteira, ícone grande e uma palavra
 * como título. Quem está na portaria não vai ler um parágrafo.
 *
 * Os quatro estados têm cores distintas — verde só para `valid`. "Já utilizado"
 * e "evento errado" ficam em âmbar porque não são fraude necessariamente, e
 * misturá-los com "inválido" faria a portaria tratar um erro honesto como
 * tentativa de golpe.
 */
const PRESENTATION: Record<
  ValidationResult,
  { title: string; icon: 'check' | 'close' | 'alert'; tone: string }
> = {
  valid: { title: 'Liberado', icon: 'check', tone: 'success' },
  already_used: { title: 'Já utilizado', icon: 'alert', tone: 'warning' },
  wrong_event: { title: 'Evento errado', icon: 'alert', tone: 'warning' },
  invalid: { title: 'Inválido', icon: 'close', tone: 'danger' },
}

export function ValidationResultCard({ response, onNext }: ValidationResultCardProps) {
  const presentation = PRESENTATION[response.result]

  return (
    <Card
      variant="outlined"
      padding="lg"
      className={styles.card}
      data-tone={presentation.tone}
      // `alert` para o veredito ser anunciado assim que aparece, sem precisar
      // que a portaria mova o foco.
      role="alert"
    >
      <div className={styles.header}>
        <span className={styles.icon} aria-hidden="true">
          <Icon name={presentation.icon} size="lg" />
        </span>
        <div>
          <Text as="span" variant="titleSm" weight="bold" className={styles.title}>
            {presentation.title}
          </Text>
          <Text as="span" variant="bodySm" className={styles.message}>
            {response.message}
          </Text>
        </div>
      </div>

      {response.ticket && (
        <dl className={styles.details}>
          <div className={styles.detail}>
            <dt>Código</dt>
            <dd>{response.ticket.code}</dd>
          </div>
          {response.ticket.holderName && (
            <div className={styles.detail}>
              <dt>Portador</dt>
              <dd>{response.ticket.holderName}</dd>
            </div>
          )}
          {response.ticket.seatLabel && (
            <div className={styles.detail}>
              <dt>Assento</dt>
              <dd>{response.ticket.seatLabel}</dd>
            </div>
          )}
          {response.ticket.eventName && (
            <div className={styles.detail}>
              <dt>Evento</dt>
              <dd>
                {response.ticket.eventName}
                {response.ticket.eventDate && ` — ${formatEventDate(response.ticket.eventDate)}`}
              </dd>
            </div>
          )}
        </dl>
      )}

      <Button variant="primary" size="lg" fullWidth onClick={onNext}>
        Ler próximo ingresso
      </Button>
    </Card>
  )
}
