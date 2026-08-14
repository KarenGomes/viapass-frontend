import { httpClient } from '../httpClient'
import type { QueryKey } from '../../query'
import type { PaginationMeta } from './events'

/** Acesso aos dados de ingresso — usado por `tickets` e, no futuro, por `gate`. */

export interface TicketEvent {
  id: string
  name: string
  eventDate: string
  eventTime: string | null
  venueName: string | null
  city: string | null
}

export type TicketStatus = 'available' | 'reserved' | 'sold' | 'used' | 'canceled'

export interface Ticket {
  id: string
  code: string
  status: TicketStatus
  seatLabel: string | null
  seatSection: string | null
  seatRow: string | null
  seatNumber: number | null
  event: TicketEvent | null
}

export interface TicketWithQr extends Ticket {
  qrPayload: string
  /** PNG em data URI, pronto para `<img src>`. */
  qrDataUrl: string
}

export interface TicketsResponse {
  data: Ticket[]
  meta: PaginationMeta
}

export const ticketKeys = {
  all: ['tickets'] as const satisfies QueryKey,
  mine: (params: Record<string, string | number>): QueryKey => ['tickets', 'mine', params],
  detail: (id: string): QueryKey => ['tickets', 'detail', id],
}

export function fetchMyTickets(params: Record<string, string | number>): Promise<TicketsResponse> {
  return httpClient.get<TicketsResponse>('/api/tickets/my', params)
}

/**
 * Ingresso com o QR renderizado.
 *
 * Buscado sob demanda, ao expandir o evento — não junto da listagem. Cada QR é
 * um PNG gerado no servidor; trazer os de dez ingressos numa lista que talvez
 * nem seja aberta é trabalho e tráfego jogados fora.
 */
export function fetchTicketWithQr(id: string): Promise<TicketWithQr> {
  return httpClient.get<TicketWithQr>(`/api/tickets/${id}`)
}

export interface EventTicketGroup {
  event: TicketEvent
  tickets: Ticket[]
}

/**
 * Agrupa os ingressos por evento.
 *
 * É como o cliente pensa: "meus ingressos do show de sábado", não uma lista
 * plana de códigos.
 */
export function groupTicketsByEvent(tickets: Ticket[]): EventTicketGroup[] {
  const groups = new Map<string, EventTicketGroup>()

  for (const ticket of tickets) {
    if (!ticket.event) continue

    const existing = groups.get(ticket.event.id)

    if (existing) {
      existing.tickets.push(ticket)
    } else {
      groups.set(ticket.event.id, { event: ticket.event, tickets: [ticket] })
    }
  }

  // Evento mais próximo primeiro — é o que o cliente precisa achar com pressa.
  return [...groups.values()].sort((a, b) => a.event.eventDate.localeCompare(b.event.eventDate))
}
