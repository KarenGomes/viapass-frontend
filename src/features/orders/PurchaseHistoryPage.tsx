import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Badge, Button, Card, Divider, Heading, Icon, Skeleton, Text } from '@ds'
import { useQuery } from '@/shared/query'
import { formatCurrency, formatEventDateShort } from '@/shared/format'
import { fetchMyOrders, orderKeys, resolveAssetUrl, type Order } from '@/shared/api'
import styles from './PurchaseHistoryPage.module.css'

type OrdersResponse = Awaited<ReturnType<typeof fetchMyOrders>>

/** Rótulo e tom de cada status. */
const STATUS: Record<Order['status'], { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' }> = {
  paid: { label: 'Pago', tone: 'success' },
  pending: { label: 'Aguardando pagamento', tone: 'warning' },
  processing: { label: 'Processando', tone: 'warning' },
  failed: { label: 'Pagamento recusado', tone: 'danger' },
  canceled: { label: 'Cancelado', tone: 'neutral' },
  refunded: { label: 'Reembolsado', tone: 'neutral' },
}

/**
 * Histórico de compras.
 *
 * Chega-se aqui pelo menu do perfil ou por redirecionamento após o pagamento —
 * neste caso com `?destaque=<id>`, que realça o pedido recém-concluído. Sem o
 * destaque, quem acabou de comprar precisa procurar o próprio pedido numa
 * lista ordenada por data.
 */
export function PurchaseHistoryPage() {
  const [searchParams] = useSearchParams()
  const highlightId = searchParams.get('destaque')

  const params = useMemo(() => ({ page: 1, size: 20 }), [])

  const { data, status, error, refetch } = useQuery<OrdersResponse>(
    orderKeys.mine(params),
    () => fetchMyOrders(params),
    { staleTime: 0 },
  )

  if (status === 'loading' || status === 'idle') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Carregando pedidos">
        <Skeleton width="14rem" height="2rem" />
        <Skeleton variant="rectangular" height="10rem" />
        <Skeleton variant="rectangular" height="10rem" />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className={styles.page}>
        <Heading level={1} size="displaySm">
          Histórico de compras
        </Heading>
        <Text variant="body">{error?.message ?? 'Não foi possível carregar seus pedidos.'}</Text>
        <Button variant="secondary" onClick={() => void refetch()}>
          Tentar de novo
        </Button>
      </div>
    )
  }

  const orders = data?.data ?? []

  return (
    <div className={styles.page}>
      <Heading level={1} size="displaySm">
        Histórico de compras
      </Heading>

      {orders.length === 0 ? (
        <Card variant="outlined" padding="lg" className={styles.empty}>
          <Text variant="body" tone="default">
            Você ainda não fez nenhum pedido.
          </Text>
          {/* `Link` estilizado, e não `Button` envolvendo `Link`: um `button`
              com âncora dentro é HTML inválido e quebra a navegação por teclado. */}
          <Link to="/" className={styles.emptyAction}>
            Ver eventos
          </Link>
        </Card>
      ) : (
        <ul className={styles.list} role="list">
          {orders.map((order) => (
            <li key={order.id}>
              <Card
                variant="outlined"
                padding="lg"
                className={styles.order}
                data-highlight={order.id === highlightId || undefined}
              >
                <div className={styles.orderHeader}>
                  {order.event?.imageUrl && (
                    <img
                      src={resolveAssetUrl(order.event.imageUrl)}
                      alt=""
                      className={styles.thumb}
                      loading="lazy"
                      width={72}
                      height={72}
                    />
                  )}

                  <div className={styles.orderInfo}>
                    <Text as="span" variant="titleSm" weight="bold" tone="strong">
                      {order.event?.name ?? 'Evento removido'}
                    </Text>
                    <span className={styles.fact}>
                      <Icon name="calendar" size="sm" />
                      {formatEventDateShort(order.event?.eventDate, order.event?.eventTime)}
                    </span>
                    {order.event?.venueName && (
                      <span className={styles.fact}>
                        <Icon name="pin" size="sm" />
                        {[order.event.venueName, order.event.city].filter(Boolean).join(', ')}
                      </span>
                    )}
                  </div>

                  <div className={styles.orderMeta}>
                    <Badge tone={STATUS[order.status].tone}>{STATUS[order.status].label}</Badge>
                    <Text as="span" variant="titleSm" weight="bold" tone="strong">
                      {formatCurrency(Number(order.totalAmount), order.currency)}
                    </Text>
                  </div>
                </div>

                <Divider />

                <ul className={styles.items} role="list">
                  {order.items.map((item) => (
                    <li key={item.id} className={styles.item}>
                      <Text as="span" variant="bodySm" tone="default">
                        {item.seatLabel ?? 'Pista'}
                      </Text>
                      <Text as="span" variant="bodySm" weight="semibold" tone="strong">
                        {formatCurrency(Number(item.unitPrice), order.currency)}
                      </Text>
                    </li>
                  ))}
                </ul>

                <div className={styles.breakdown}>
                  <Text as="span" variant="caption" tone="subtle">
                    Taxa de serviço {formatCurrency(Number(order.serviceFee), order.currency)}
                    {order.hasProtection &&
                      ` · Proteção ${formatCurrency(Number(order.protectionFee), order.currency)}`}
                  </Text>
                  {order.status === 'pending' && (
                    <Link to={`/checkout/${order.id}`} className={styles.resume}>
                      Concluir pagamento
                    </Link>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
