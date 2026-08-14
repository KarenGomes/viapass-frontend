/**
 * Formatação de exibição, em pt-BR.
 *
 * Mora em `shared` porque a home e o detalhe do evento precisam das mesmas
 * regras — a data do card e a data do hero têm que sair iguais. Antes disso, o
 * `EventCard` carregava um `formatDate` próprio com um array de meses fixo;
 * duas telas com dois formatadores é onde nasce "12 de Nov" numa e
 * "12 de novembro" na outra.
 */

const MAX_INSTALLMENTS = 12

/**
 * Datas vêm da API como `YYYY-MM-DD` — sem fuso.
 *
 * `new Date('2026-10-11')` é interpretado como UTC e, no Brasil (UTC-3), volta
 * um dia antes. Por isso construímos a data pelos componentes locais em vez de
 * deixar o parser adivinhar.
 */
function parseLocalDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate)

  if (!match) return null

  const [, year, month, day] = match

  return new Date(Number(year), Number(month) - 1, Number(day))
}

/** `2026-10-11` → `11 de Outubro`. */
export function formatEventDate(isoDate: string | null | undefined): string {
  if (!isoDate) return ''

  const date = parseLocalDate(isoDate)

  if (!date) return ''

  const formatted = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long' }).format(date)

  // O Intl devolve o mês em minúscula; o design usa capitalizada.
  return formatted.replace(/de (\p{Ll})/u, (_, letter: string) => `de ${letter.toUpperCase()}`)
}

/** `2026-10-11` + `16:00:00` → `Domingo às 16h00`. Sem hora, só o dia da semana. */
export function formatEventWeekdayTime(
  isoDate: string | null | undefined,
  time: string | null | undefined,
): string {
  if (!isoDate) return ''

  const date = parseLocalDate(isoDate)

  if (!date) return ''

  const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(date)
  const capitalized = weekday.charAt(0).toUpperCase() + weekday.slice(1)

  if (!time) return capitalized

  const [hours, minutes] = time.split(':')

  return `${capitalized} às ${hours}h${minutes ?? '00'}`
}

/** `2026-10-11` + `16:00` → `11 de Outubro • 16:00`. Formato compacto do card. */
export function formatEventDateShort(
  isoDate: string | null | undefined,
  time: string | null | undefined,
): string {
  const date = formatEventDate(isoDate)

  if (!date) return ''

  return time ? `${date} • ${time.slice(0, 5)}` : date
}

/** `200` → `R$ 200,00`. */
export function formatCurrency(value: number | null | undefined, currency = 'BRL'): string {
  if (value === null || value === undefined || Number.isNaN(value)) return ''

  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(value)
}

/**
 * `60`, `200` → `R$ 60,00 e R$ 200,00`; valores iguais → `R$ 60,00`.
 *
 * Repetir o mesmo número dos dois lados de um "entre" é ruído que o usuário
 * lê como erro.
 */
export function formatPriceRange(
  min: number | null | undefined,
  max: number | null | undefined,
  currency = 'BRL',
): string {
  if (min === null || min === undefined) return ''
  if (max === null || max === undefined || max === min) return formatCurrency(min, currency)

  return `${formatCurrency(min, currency)} e ${formatCurrency(max, currency)}`
}

/**
 * Número de parcelas exibido no selo "Parcele em até 12x".
 *
 * Regra do front, não da API: o pagamento é simulado e não existe cálculo de
 * juros no back-end. Fica limitado a 12 e a parcelas de pelo menos R$ 5 — um
 * ingresso de R$ 30 em 12x seria R$ 2,50, número que nenhuma operadora aceita
 * e que faria o selo mentir.
 */
export function maxInstallments(price: number | null | undefined, minimumValue = 5): number {
  if (!price || price <= 0) return 1

  return Math.max(1, Math.min(MAX_INSTALLMENTS, Math.floor(price / minimumValue)))
}
