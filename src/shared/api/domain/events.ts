import { httpClient } from '../httpClient'
import { queryCache, type QueryKey } from '../../query'

/**
 * Acesso aos dados de evento.
 *
 * Mora em `shared` porque **cinco** features precisam disto: home, events,
 * booking, organizer e gate. Enquanto ficou dentro de `features/events`, as
 * outras quatro importavam de lá — uma seta lateral que a regra de arquitetura
 * proíbe e que, na prática, tornava `events` impossível de mexer sem quebrar
 * as demais.
 *
 * O que continua em cada feature: componentes, páginas e regras próprias.
 * O que sobe para cá: tipos do contrato da API e as funções que falam com ela.
 */

// ── Tipos do contrato ────────────────────────────────────────────────────────

export interface Venue {
  id: string
  name: string
  city: string
  stateCode: string
}

export interface VenueDetail {
  id: string
  name: string
  addressLine1: string | null
  city: string | null
  stateCode: string | null
  countryCode: string | null
  postalCode: string | null
}

export interface Classification {
  segmentName: string
  genreName: string
}

export interface Sector {
  name: string
  priceFrom: number
  priceTo: number
  totalSeats: number
  availableSeats: number
  soldOut: boolean
}

export interface EventPriceRange {
  min: number
  max: number
  currency: string
}

export interface Attraction {
  id: string
  name: string
  imageUrl: string | null
  segment: string | null
  genre: string | null
}

export interface EventImage {
  url: string
  ratio: string | null
  width: number | null
  height: number | null
  isFallback: boolean
}

export interface EventSummary {
  id: string
  name: string
  description: string | null
  eventDate: string
  eventTime: string | null
  eventDatetime: string | null
  status: string
  /** `mapped` = mapa de assentos; `general_admission` = pista. */
  seatType: 'mapped' | 'general_admission'
  venue: Venue | null
  classification: Classification | null
  imageUrl: string | null
  priceFrom: number | null
  totalCapacity: number
  availableCapacity: number
}

export interface EventDetail extends Omit<EventSummary, 'venue'> {
  tmEventId: string | null
  seatmapUrl: string | null
  saleStart: string | null
  saleEnd: string | null
  venue: VenueDetail | null
  attractions: Attraction[]
  images: EventImage[]
  sectors: Sector[]
  priceRange: EventPriceRange | null
  organizer: { id: string; name: string } | null
}

export interface PaginationMeta {
  page: number
  size: number
  totalItems: number
  totalPages: number
}

export interface EventsResponse {
  data: EventSummary[]
  meta: PaginationMeta
}

export interface SeatInfo {
  id: string
  section: string | null
  row: string | null
  number: number | null
  label: string | null
  price: number | null
  available: boolean
}

export interface SeatMapResponse {
  seatType: 'mapped' | 'general_admission'
  availableCount: number
  totalCount: number
  seats: SeatInfo[]
}

export interface SeatRow {
  label: string
  seats: SeatInfo[]
}

export interface SeatSection {
  name: string
  price: number | null
  rows: SeatRow[]
}

/** Local com eventos publicados, para o filtro da home. */
export interface EventLocation {
  city: string
  stateCode: string | null
  eventCount: number
}

// ── Chaves de cache ──────────────────────────────────────────────────────────

export const eventKeys = {
  /** Prefixo de tudo — `invalidate(eventKeys.all, { prefix: true })` derruba tudo. */
  all: ['events'] as const satisfies QueryKey,
  list: (params: Record<string, string | number>): QueryKey => ['events', 'list', params],
  detail: (id: string): QueryKey => ['events', 'detail', id],
  seatMap: (eventId: string): QueryKey => ['events', 'seats', eventId],
  locations: (): QueryKey => ['events', 'locations'],
  mine: (params: Record<string, string | number>): QueryKey => ['events', 'mine', params],
}

// ── Leitura ──────────────────────────────────────────────────────────────────

/**
 * Listagem pública, paginada e filtrável.
 *
 * Ao resolver, semeia o cache do detalhe de cada evento com os campos que a
 * listagem já traz. Clicar num card abre a página **com conteúdo** em vez de
 * spinner; o resto chega numa revalidação em segundo plano.
 */
export function fetchEventList(params: Record<string, string | number>): Promise<EventsResponse> {
  return httpClient.get<EventsResponse>('/api/events', params).then((response) => {
    for (const summary of response.data) {
      queryCache.seed(eventKeys.detail(summary.id), summaryAsDetail(summary), {
        placeholder: true,
      })
    }

    return response
  })
}

export function fetchEventDetail(id: string): Promise<EventDetail> {
  return httpClient.get<EventDetail>(`/api/events/${id}`)
}

export function fetchSeatMap(eventId: string): Promise<SeatMapResponse> {
  return httpClient.get<SeatMapResponse>(`/api/events/${eventId}/seats`)
}

/** Cidades com eventos publicados. Alimenta o filtro de local. */
export function fetchEventLocations(): Promise<{ data: EventLocation[] }> {
  return httpClient.get<{ data: EventLocation[] }>('/api/events/locations')
}

/** Eventos do organizador logado, incluindo rascunhos. */
export function fetchMyEvents(params: Record<string, string | number>): Promise<EventsResponse> {
  return httpClient.get<EventsResponse>('/api/events', { ...params, mine: 'true' })
}

/** Busca vários eventos por id, aproveitando o cache. Usado pelos favoritos. */
export async function fetchEventsByIds(ids: string[]): Promise<EventDetail[]> {
  const settled = await Promise.allSettled(
    ids.map((id) =>
      queryCache.fetchQuery(eventKeys.detail(id), () => fetchEventDetail(id), {
        staleTime: 60_000,
      }),
    ),
  )

  /**
   * Falhas individuais são descartadas em silêncio de propósito: um evento
   * favoritado pode ter sido excluído pelo organizador, e derrubar a lista
   * inteira por causa de um 404 seria pior que exibir os que restaram.
   */
  return settled
    .filter(
      (result): result is PromiseFulfilledResult<EventDetail> => result.status === 'fulfilled',
    )
    .map((result) => result.value)
}

// ── Escrita (organizador) ────────────────────────────────────────────────────

export interface SeatMapSectionInput {
  name: string
  price: number
  rows: Array<{ label: string; seats: number }>
}

export interface EventFormPayload {
  name: string
  description?: string
  imageUrl?: string
  eventDate: string
  eventTime?: string
  venue: {
    name: string
    addressLine1?: string
    city?: string
    stateCode?: string
    countryCode?: string
  }
  seatType: 'mapped' | 'general_admission'
  totalCapacity?: number
  price?: number
  seatMapConfig?: { sections: SeatMapSectionInput[] }
}

/**
 * Envia a capa do evento.
 *
 * Devolve o caminho relativo (`/uploads/…`) gravado pelo back-end; para
 * exibir, passe por `resolveAssetUrl`. O `httpClient` reconhece `FormData` e
 * deixa o `Content-Type` a cargo do fetch, que precisa incluir o boundary.
 */
export async function uploadEventImage(file: File): Promise<{ url: string }> {
  const formData = new FormData()
  formData.append('file', file)

  return httpClient.post<{ url: string }>('/api/upload/image', formData)
}

/**
 * Invalida tudo que muda quando um evento é criado, editado ou publicado.
 *
 * Prefixo em `['events']` porque a alteração aparece em quatro lugares: a
 * listagem pública, a do organizador, o detalhe e o mapa de assentos. Marcar
 * só o detalhe deixaria a grade mostrando o nome antigo.
 */
function invalidateEventViews(eventId?: string): void {
  queryCache.invalidate(eventKeys.all, { prefix: true })

  if (eventId) {
    queryCache.invalidate(eventKeys.detail(eventId))
    queryCache.invalidate(eventKeys.seatMap(eventId))
  }
}

export async function createEvent(payload: EventFormPayload): Promise<EventDetail> {
  const event = await httpClient.post<EventDetail>('/api/events', payload)

  invalidateEventViews(event.id)

  return event
}

export async function updateEvent(
  id: string,
  payload: Partial<EventFormPayload>,
): Promise<EventDetail> {
  const event = await httpClient.put<EventDetail>(`/api/events/${id}`, payload)

  invalidateEventViews(id)

  return event
}

export async function publishEvent(id: string): Promise<EventDetail> {
  const event = await httpClient.post<EventDetail>(`/api/events/${id}/publish`)

  invalidateEventViews(id)

  return event
}

// ── Transformações ───────────────────────────────────────────────────────────

/**
 * Agrupa a lista plana de assentos em setores e fileiras.
 *
 * Transformação de dados, não de apresentação — por isso fica aqui e pode ser
 * testada sem montar tela.
 */
export function groupSeats(seats: SeatInfo[]): SeatSection[] {
  const sections = new Map<string, SeatSection>()

  for (const seat of seats) {
    const sectionName = seat.section ?? 'Pista'

    let section = sections.get(sectionName)

    if (!section) {
      section = { name: sectionName, price: seat.price, rows: [] }
      sections.set(sectionName, section)
    }

    const rowLabel = seat.row ?? '—'
    let row = section.rows.find((candidate) => candidate.label === rowLabel)

    if (!row) {
      row = { label: rowLabel, seats: [] }
      section.rows.push(row)
    }

    row.seats.push(seat)
  }

  return [...sections.values()]
}

/**
 * Promove um item da listagem ao formato do detalhe.
 *
 * Os campos exclusivos do detalhe entram vazios de propósito — quem sinaliza
 * "ainda carregando" é o `isPlaceholder` do cache, não valores inventados aqui.
 */
function summaryAsDetail(summary: EventSummary): EventDetail {
  return {
    ...summary,
    venue: summary.venue
      ? {
          id: summary.venue.id,
          name: summary.venue.name,
          addressLine1: null,
          city: summary.venue.city,
          stateCode: summary.venue.stateCode,
          countryCode: null,
          postalCode: null,
        }
      : null,
    tmEventId: null,
    seatmapUrl: null,
    saleStart: null,
    saleEnd: null,
    attractions: [],
    images: summary.imageUrl
      ? [{ url: summary.imageUrl, ratio: null, width: null, height: null, isFallback: false }]
      : [],
    sectors: [],
    priceRange:
      summary.priceFrom !== null
        ? { min: summary.priceFrom, max: summary.priceFrom, currency: 'BRL' }
        : null,
    organizer: null,
  }
}
