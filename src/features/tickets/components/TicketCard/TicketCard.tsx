import { Badge, Skeleton, Text } from '@ds'
import { useQuery } from '@/shared/query'
import { fetchTicketWithQr, ticketKeys, type Ticket, type TicketWithQr } from '@/shared/api'
import styles from './TicketCard.module.css'

interface TicketCardProps {
  ticket: Ticket
  /** Só busca o QR quando o bloco do evento está aberto. */
  isVisible: boolean
}

/**
 * Um ingresso com seu QR Code.
 *
 * O QR chega do servidor já renderizado, e a busca só dispara quando o cartão
 * fica visível — o `enabled` amarra a requisição à abertura do expander.
 *
 * Ingresso já utilizado mostra o QR esmaecido e uma tarja: esconder levaria o
 * cliente a achar que o ingresso sumiu, e a portaria recusa de qualquer forma.
 */
export function TicketCard({ ticket, isVisible }: TicketCardProps) {
  const { data, status } = useQuery<TicketWithQr>(
    ticketKeys.detail(ticket.id),
    () => fetchTicketWithQr(ticket.id),
    { enabled: isVisible, staleTime: 5 * 60_000 },
  )

  const isUsed = ticket.status === 'used'

  return (
    <article className={styles.card} data-used={isUsed || undefined}>
      <div className={styles.qrArea}>
        {status === 'success' && data ? (
          <img
            src={data.qrDataUrl}
            alt={`QR Code do ingresso ${ticket.code}`}
            className={styles.qr}
            width={160}
            height={160}
          />
        ) : (
          <Skeleton variant="rectangular" width="10rem" height="10rem" />
        )}

        {isUsed && (
          <span className={styles.usedStamp} aria-hidden="true">
            Utilizado
          </span>
        )}
      </div>

      <div className={styles.info}>
        <div className={styles.codeRow}>
          <Text as="span" variant="caption" uppercase tone="subtle">
            Código
          </Text>
          <Text as="span" variant="body" weight="bold" tone="strong" className={styles.code}>
            {ticket.code}
          </Text>
        </div>

        {ticket.seatLabel && (
          <Text variant="bodySm" tone="default">
            {ticket.seatLabel}
          </Text>
        )}

        <Badge tone={isUsed ? 'neutral' : 'success'}>{isUsed ? 'Utilizado' : 'Válido'}</Badge>

        <Text variant="caption" tone="subtle">
          Apresente este código na entrada. A leitura é feita pela portaria.
        </Text>
      </div>
    </article>
  )
}
