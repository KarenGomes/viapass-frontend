import { Button, Card, Divider, Heading, Icon, Text } from '@ds'
import { formatCurrency } from '@/shared/format'
import type { SeatInfo } from '@/shared/api'
import styles from './ReservationSummary.module.css'

interface ReservationSummaryProps {
  seats: SeatInfo[]
  isSubmitting: boolean
  error: string | null
  onRemove: (seat: SeatInfo) => void
  onProceed: () => void
}

/**
 * Resumo lateral da reserva.
 *
 * Os impostos aparecem como "inclusos" e não como linha separada porque nesta
 * etapa ainda não há pedido — taxa de serviço e proteção entram no checkout,
 * onde o back-end calcula. Antecipar um número aqui e mostrar outro depois é
 * o tipo de divergência que faz o cliente abandonar a compra.
 */
export function ReservationSummary({
  seats,
  isSubmitting,
  error,
  onRemove,
  onProceed,
}: ReservationSummaryProps) {
  const total = seats.reduce((sum, seat) => sum + (seat.price ?? 0), 0)

  return (
    <Card variant="outlined" padding="lg" as="aside" className={styles.card}>
      <Heading level={2} size="titleSm">
        Resumo da Reserva
      </Heading>
      <Divider />

      {seats.length === 0 ? (
        <Text variant="bodySm" tone="subtle" className={styles.empty}>
          Escolha os assentos no mapa ao lado para começar.
        </Text>
      ) : (
        <ul className={styles.seats} role="list">
          {seats.map((seat) => (
            <li key={seat.id} className={styles.seat}>
              <div className={styles.seatHeader}>
                <div className={styles.seatInfo}>
                  <Text as="span" variant="caption" uppercase weight="bold" tone="brand">
                    {seat.section ?? 'Pista'}
                  </Text>
                  <Text as="span" variant="body" weight="semibold" tone="strong">
                    Fileira {seat.row}, Assento {seat.number}
                  </Text>
                  <Text as="span" variant="caption" tone="subtle">
                    Adulto Padrão
                  </Text>
                </div>

                <button
                  type="button"
                  className={styles.remove}
                  onClick={() => onRemove(seat)}
                  aria-label={`Remover fileira ${seat.row}, assento ${seat.number}`}
                >
                  ×
                </button>
              </div>

              <div className={styles.seatPrice}>
                <Text as="span" variant="caption" uppercase tone="subtle">
                  Preço
                </Text>
                <Text as="span" variant="body" weight="semibold" tone="strong">
                  {formatCurrency(seat.price)}
                </Text>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Divider />

      <div className={styles.totalRow}>
        <Text variant="bodySm" tone="default">
          Total ({seats.length} {seats.length === 1 ? 'assento' : 'assentos'})
        </Text>
        <Text as="span" variant="titleSm" weight="bold" tone="strong" className={styles.total}>
          {formatCurrency(total)}
        </Text>
      </div>

      {error && (
        <Text variant="bodySm" tone="danger" weight="semibold" role="alert">
          {error}
        </Text>
      )}

      <Button
        variant="primary"
        size="lg"
        fullWidth
        disabled={seats.length === 0}
        loading={isSubmitting}
        onClick={onProceed}
        endIcon={<Icon name="arrowRight" size="sm" />}
      >
        Prosseguir para pagamento
      </Button>

      <Text variant="caption" tone="subtle" className={styles.secure}>
        <Icon name="lock" size="sm" />
        Checkout seguro e criptografado
      </Text>
    </Card>
  )
}
