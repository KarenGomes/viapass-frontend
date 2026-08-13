export interface Venue {
  id: string
  name: string
  city: string
  stateCode: string
}

export interface Classification {
  segmentName: string
  genreName: string
}

export interface EventSummary {
  id: string
  name: string
  description: string | null
  eventDate: string
  eventTime: string | null
  status: string
  venue: Venue | null
  classification: Classification | null
  imageUrl: string | null
  priceFrom: number | null
  availableCapacity: number
}

export interface EventsResponse {
  data: EventSummary[]
  meta: { page: number; size: number; totalItems: number; totalPages: number }
}
