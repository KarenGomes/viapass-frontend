import { describe, expect, it } from 'vitest'
import {
  formatCurrency,
  formatEventDate,
  formatEventDateShort,
  formatEventWeekdayTime,
  formatPriceRange,
  maxInstallments,
} from './format'

describe('formatEventDate', () => {
  it('formata com o mês por extenso e capitalizado', () => {
    expect(formatEventDate('2026-10-11')).toBe('11 de Outubro')
  })

  it('não perde um dia por causa de fuso', () => {
    // `new Date('2026-01-01')` é UTC e, em UTC-3, cairia em 31 de dezembro.
    expect(formatEventDate('2026-01-01')).toBe('1 de Janeiro')
  })

  it('ignora a parte de hora quando vem junto', () => {
    expect(formatEventDate('2026-10-11T19:00:00Z')).toBe('11 de Outubro')
  })

  it.each([null, undefined, '', 'data-invalida'])('devolve vazio para %s', (input) => {
    expect(formatEventDate(input)).toBe('')
  })
})

describe('formatEventWeekdayTime', () => {
  it('formata dia da semana e hora como no design', () => {
    // 11/10/2026 é um domingo.
    expect(formatEventWeekdayTime('2026-10-11', '16:00:00')).toBe('Domingo às 16h00')
  })

  it('devolve só o dia da semana quando a hora é indefinida', () => {
    expect(formatEventWeekdayTime('2026-10-11', null)).toBe('Domingo')
  })

  it('devolve vazio sem data', () => {
    expect(formatEventWeekdayTime(null, '16:00')).toBe('')
  })
})

describe('formatEventDateShort', () => {
  it('junta data e hora com bullet', () => {
    expect(formatEventDateShort('2026-11-15', '20:00:00')).toBe('15 de Novembro • 20:00')
  })

  it('omite o bullet sem hora', () => {
    expect(formatEventDateShort('2026-11-15', null)).toBe('15 de Novembro')
  })
})

describe('formatCurrency', () => {
  it('formata em real com duas casas', () => {
    // O Intl usa espaço não separável entre símbolo e valor.
    expect(formatCurrency(200).replace(/ /g, ' ')).toBe('R$ 200,00')
  })

  it('formata centavos', () => {
    expect(formatCurrency(99.9).replace(/ /g, ' ')).toBe('R$ 99,90')
  })

  it('formata zero — é diferente de "sem preço"', () => {
    expect(formatCurrency(0).replace(/ /g, ' ')).toBe('R$ 0,00')
  })

  it.each([null, undefined, NaN])('devolve vazio para %s', (input) => {
    expect(formatCurrency(input)).toBe('')
  })
})

describe('formatPriceRange', () => {
  it('formata a faixa com "e", como no design', () => {
    expect(formatPriceRange(60, 200).replace(/ /g, ' ')).toBe('R$ 60,00 e R$ 200,00')
  })

  it('mostra um valor só quando mínimo e máximo são iguais', () => {
    // "entre R$ 60,00 e R$ 60,00" o usuário lê como defeito.
    expect(formatPriceRange(60, 60).replace(/ /g, ' ')).toBe('R$ 60,00')
  })

  it('cai para o mínimo quando o máximo não veio', () => {
    expect(formatPriceRange(60, null).replace(/ /g, ' ')).toBe('R$ 60,00')
  })

  it('devolve vazio sem preço', () => {
    expect(formatPriceRange(null, null)).toBe('')
  })
})

describe('maxInstallments', () => {
  it('permite 12x em valores altos', () => {
    expect(maxInstallments(200)).toBe(12)
  })

  it('limita para não prometer parcela irrisória', () => {
    // R$ 30 em 12x seria R$ 2,50 — nenhuma operadora aceita.
    expect(maxInstallments(30)).toBe(6)
  })

  it('devolve 1 para valor baixo demais para parcelar', () => {
    expect(maxInstallments(4)).toBe(1)
  })

  it.each([null, undefined, 0, -10])('devolve 1 para %s', (input) => {
    expect(maxInstallments(input)).toBe(1)
  })
})
