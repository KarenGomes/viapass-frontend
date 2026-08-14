import { Card, Divider, Heading, Icon, Text } from '@ds'
import { formatCurrency, formatEventWeekdayTime, formatEventDate } from '@/shared/format'
import { resolveAssetUrl, type Order } from '@/shared/api'
import styles from './OrderSummary.module.css'

interface OrderSummaryProps {
  order: Order
  /**
   * Proteção marcada na etapa 2 mas ainda não paga. O resumo precisa refletir
   * a escolha na hora — o valor só é gravado no pedido ao pagar.
   */
  pendingProtection: boolean
  protectionUnitPrice: number
}

/**
 * Resumo do pedido, seguindo o desenho da tela de recebimento do ingresso.
 *
 * A capa do evento vem em card próprio no topo, e a conta abaixo, linha a
 * linha: ingressos, entrega, taxas e — quando marcada — a proteção. Mostrar só
 * o total esconderia justamente o que o cliente quer conferir antes de pagar.
 */
export function OrderSummary({ order, pendingProtection, protectionUnitPrice }: OrderSummaryProps) {
  const ticketCount = order.items.length

  /**
   * Enquanto o pedido está pendente, a proteção exibida é a escolha corrente da
   * etapa 2, não a gravada — o back-end só recalcula ao pagar. Depois de pago,
   * vale o que está no pedido.
   */
  const isPaid = order.status === 'paid'
  const showsProtection = isPaid ? order.hasProtection : pendingProtection
  const protectionAmount = isPaid
    ? Number(order.protectionFee)
    : pendingProtection
      ? ticketCount * protectionUnitPrice
      : 0

  const total = Number(order.subtotalAmount) + Number(order.serviceFee) + protectionAmount

  // Setores distintos presentes no pedido, para o cabeçalho "PLATEIA A".
  const sectors = [
    ...new Set(
      order.items
        .map((item) => item.seatLabel?.split('·')[0]?.trim())
        .filter((sector): sector is string => Boolean(sector)),
    ),
  ]

  return (
    <div className={styles.wrapper}>
      {order.event && (
        <Card variant="outlined" padding="sm" className={styles.eventCard}>
          {order.event.imageUrl && (
            <img
              src={resolveAssetUrl(order.event.imageUrl)}
              alt=""
              className={styles.thumb}
              loading="lazy"
              width={64}
              height={64}
            />
          )}
          <div className={styles.eventInfo}>
            <Text as="span" variant="bodySm" weight="bold" tone="strong" uppercase>
              {order.event.name}
            </Text>
            <span className={styles.eventVenue}>
              <Icon name="pin" size="sm" />
              <Text as="span" variant="caption" tone="subtle" uppercase>
                {order.event.venueName ?? '—'}
              </Text>
            </span>
          </div>
        </Card>
      )}

      <Card variant="outlined" padding="lg" as="aside" className={styles.card}>
        <Heading level={2} size="titleSm">
          Resumo do Pedido
        </Heading>
        <Divider />

        <Text variant="bodySm" tone="default">
          {order.event
            ? `${formatEventWeekdayTime(order.event.eventDate, order.event.eventTime)} — ${formatEventDate(order.event.eventDate)}`
            : '—'}
        </Text>

        {sectors.map((sector) => (
          <Text key={sector} variant="bodySm" weight="bold" tone="strong" uppercase>
            {sector}
          </Text>
        ))}

        <div className={styles.line}>
          <div className={styles.lineLabel}>
            <Text as="span" variant="bodySm" tone="default">
              {ticketCount} {ticketCount === 1 ? 'inteira' : 'inteiras'}
            </Text>
            <Text as="span" variant="caption" tone="subtle">
              ({formatCurrency(Number(order.subtotalAmount) / Math.max(ticketCount, 1))} cada)
            </Text>
          </div>
          <Text as="span" variant="bodySm" weight="semibold" tone="strong">
            {formatCurrency(Number(order.subtotalAmount))}
          </Text>
        </div>

        <Divider />

        <Text variant="bodySm" weight="semibold" tone="strong">
          Forma de entrega
        </Text>
        <div className={styles.line}>
          <Text as="span" variant="bodySm" tone="default">
            Disponível no celular e para impressão
          </Text>
          <Text as="span" variant="bodySm" weight="semibold" tone="strong">
            {formatCurrency(0)}
          </Text>
        </div>

        <div className={styles.line}>
          <Text as="span" variant="bodySm" tone="default">
            Taxa de serviço
          </Text>
          <Text as="span" variant="bodySm" weight="semibold" tone="strong">
            {formatCurrency(Number(order.serviceFee))}
          </Text>
        </div>

        {showsProtection && (
          <div className={styles.line}>
            <Text as="span" variant="bodySm" tone="brand" weight="semibold">
              Proteção para imprevistos
            </Text>
            <Text as="span" variant="bodySm" weight="semibold" tone="brand">
              {formatCurrency(protectionAmount)}
            </Text>
          </div>
        )}

        <Divider />

        <div className={styles.totalRow}>
          <div className={styles.lineLabel}>
            <Text as="span" variant="titleSm" weight="bold" tone="strong">
              Total
            </Text>
            <Text as="span" variant="caption" tone="subtle">
              ({ticketCount} {ticketCount === 1 ? 'item' : 'itens'})
            </Text>
          </div>
          <Text as="span" variant="titleSm" weight="bold" tone="brand" className={styles.total}>
            {formatCurrency(total)}
          </Text>
        </div>
      </Card>
    </div>
  )
}
