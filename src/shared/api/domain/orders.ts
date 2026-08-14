import { httpClient } from '../httpClient'
import { queryCache, type QueryKey } from '../../query'
import { eventKeys, type PaginationMeta } from './events'

/**
 * Acesso aos dados de pedido.
 *
 * Compartilhado por `booking` (cria a reserva), `checkout` (paga) e `orders`
 * (histórico) — três features, logo mora em `shared`.
 */

export interface OrderItem {
  id: string
  ticketId: string
  seatLabel: string | null
  unitPrice: string
  ticketStatus: string | null
}

export interface OrderEvent {
  id: string
  name: string
  eventDate: string
  eventTime: string | null
  venueName: string | null
  city: string | null
  imageUrl: string | null
}

export type OrderStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'refunded' | 'canceled'

export interface Order {
  id: string
  status: OrderStatus
  /**
   * Valores monetários chegam como string — a coluna é `decimal` no Postgres e
   * converter para `number` no meio do caminho introduz erro de ponto
   * flutuante em dinheiro.
   */
  subtotalAmount: string
  serviceFee: string
  protectionFee: string
  hasProtection: boolean
  totalAmount: string
  currency: string
  paymentMethod: string | null
  paymentId: string | null
  paidAt: string | null
  createdAt: string
  event: OrderEvent | null
  items: OrderItem[]
}

export interface OrdersResponse {
  data: Order[]
  meta: PaginationMeta
}

export type PaymentMethod = 'credit_card' | 'pix' | 'boleto'

export const orderKeys = {
  all: ['orders'] as const satisfies QueryKey,
  detail: (id: string): QueryKey => ['orders', 'detail', id],
  mine: (params: Record<string, string | number>): QueryKey => ['orders', 'mine', params],
}

export function fetchOrder(id: string): Promise<Order> {
  return httpClient.get<Order>(`/api/orders/${id}`)
}

export function fetchMyOrders(params: Record<string, string | number>): Promise<OrdersResponse> {
  return httpClient.get<OrdersResponse>('/api/orders/my', params).then((response) => {
    // Cada item da lista já é o pedido completo: semeia o detalhe para que
    // abrir um deles não gere requisição.
    for (const order of response.data) {
      queryCache.seed(orderKeys.detail(order.id), order)
    }

    return response
  })
}

export interface CreateOrderPayload {
  eventId: string
  ticketIds?: string[]
  quantity?: number
  protection?: boolean
}

/**
 * Cria o pedido e reserva os assentos.
 *
 * Depois da reserva, o mapa de assentos e o detalhe do evento ficam
 * desatualizados — os lugares que saíram do pool ainda apareceriam livres.
 */
export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const order = await httpClient.post<Order>('/api/orders', payload)

  queryCache.invalidate(eventKeys.seatMap(payload.eventId))
  queryCache.invalidate(eventKeys.detail(payload.eventId))

  return order
}

export interface PayPayload {
  paymentMethod: PaymentMethod
  cardNumber?: string
  protection?: boolean
}

export async function payOrder(orderId: string, payload: PayPayload): Promise<Order> {
  const order = await httpClient.post<Order>(`/api/orders/${orderId}/pay`, payload)

  queryCache.seed(orderKeys.detail(orderId), order)
  // Prefixo: a listagem de pedidos e a de ingressos mudam junto com o pagamento.
  queryCache.invalidate(orderKeys.all, { prefix: true })
  queryCache.invalidate(['tickets'], { prefix: true })

  return order
}
