import { httpClient } from '@/shared/api'
import type { QueryKey } from '@/shared/query'

export type ValidationResult = 'valid' | 'invalid' | 'already_used' | 'wrong_event'

export interface GateResponse {
  result: ValidationResult
  message: string
  ticket: {
    code: string
    seatLabel: string | null
    holderName: string | null
    eventName: string | null
    eventDate: string | null
  } | null
  validatedAt: string
}

export const gateKeys = {
  history: (ticketId: string): QueryKey => ['gate', 'history', ticketId],
}

/**
 * Valida um ingresso.
 *
 * O endpoint responde **200 mesmo quando recusa** — o veredito está em
 * `result`. Uma leitura recusada não é erro de requisição: a portaria fez tudo
 * certo e a resposta é "não pode entrar".
 *
 * Não passa pelo cache de propósito: validar é escrita, e cada leitura precisa
 * chegar ao servidor. Um resultado servido de cache deixaria o mesmo ingresso
 * ser aceito duas vezes.
 */
export function validateTicket(payload: {
  payload: string
  eventId?: string
}): Promise<GateResponse> {
  return httpClient.post<GateResponse>('/api/gate/validate', payload)
}
