// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { componentCssFiles, stripCssComments, tsxFiles } from './helpers/sources'

/**
 * SEM VALORES MÁGICOS
 * ===================
 * O modo de falha mais comum de código gerado por IA é acertar a aparência
 * com números soltos: `#003366` "quase" a cor da marca, `padding: 13px`,
 * uma sombra inventada. Fica parecido e destrói o sistema.
 *
 * Estas regras tornam esse atalho impossível de passar despercebido.
 * Exceções são explícitas e documentadas em docs/rules/03-design-system.md.
 */

/** px permitidos fora dos tokens: hairlines de borda/contorno e zero. */
const ALLOWED_PX = new Set(['0px', '1px', '2px'])

/** Breakpoints documentados em tokens.ts — media query não aceita var(). */
const ALLOWED_BREAKPOINTS = new Set(['480px', '768px', '1024px', '1280px'])

describe('CSS de componente não contém valores mágicos', () => {
  it('nenhuma cor literal (hex, rgb, hsl) fora de tokens.css', () => {
    const offenders: string[] = []

    for (const file of componentCssFiles()) {
      const css = stripCssComments(file.content)
      const literals = css.matchAll(/(#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\([^)]*\))/g)

      for (const match of literals) {
        offenders.push(`${file.path} → ${match[1]}`)
      }
    }

    expect(offenders, 'use var(--vp-color-*); adicione o token se ele não existir').toEqual([])
  })

  it('nenhum px fora da lista permitida, exceto breakpoints em @media', () => {
    const offenders: string[] = []

    for (const file of componentCssFiles()) {
      const css = stripCssComments(file.content)

      for (const line of css.split('\n')) {
        const isMediaQuery = line.includes('@media')

        for (const match of line.matchAll(/(-?\d+(?:\.\d+)?px)/g)) {
          const value = match[1] as string

          if (isMediaQuery) {
            if (!ALLOWED_BREAKPOINTS.has(value)) {
              offenders.push(`${file.path} → breakpoint ${value} não documentado`)
            }
            continue
          }

          if (!ALLOWED_PX.has(value.replace('-', ''))) {
            offenders.push(`${file.path} → ${value}`)
          }
        }
      }
    }

    expect(offenders, 'use a escala var(--vp-space-*) / var(--vp-radius-*)').toEqual([])
  })

  it('nenhuma sombra inventada — box-shadow só via token ou anel de foco', () => {
    const offenders: string[] = []

    for (const file of componentCssFiles()) {
      const css = stripCssComments(file.content)

      for (const match of css.matchAll(/box-shadow\s*:\s*([^;]+);/g)) {
        const value = (match[1] as string).trim()
        const isTokenised = /^var\(--vp-(shadow|focus-ring)/.test(value)

        if (!isTokenised && value !== 'none') {
          offenders.push(`${file.path} → ${value}`)
        }
      }
    }

    expect(offenders, 'use var(--vp-shadow-*) ou var(--vp-focus-ring)').toEqual([])
  })

  it('nenhuma família tipográfica literal — só os tokens de fonte', () => {
    const offenders: string[] = []

    for (const file of componentCssFiles()) {
      const css = stripCssComments(file.content)

      for (const match of css.matchAll(/font-family\s*:\s*([^;]+);/g)) {
        const value = (match[1] as string).trim()

        if (!/^var\(--vp-font-(display|body)\)$/.test(value) && value !== 'inherit') {
          offenders.push(`${file.path} → ${value}`)
        }
      }
    }

    expect(offenders, 'use var(--vp-font-display) ou var(--vp-font-body)').toEqual([])
  })
})

describe('TSX não contém valores mágicos', () => {
  it('nenhuma cor hexadecimal em componentes', () => {
    const offenders: string[] = []

    for (const file of tsxFiles()) {
      // Ignora este próprio arquivo de regras e o contrato de tokens.
      for (const match of file.content.matchAll(/#[0-9a-fA-F]{6}\b/g)) {
        offenders.push(`${file.path} → ${match[0]}`)
      }
    }

    expect(offenders, 'cores vivem em tokens.css, nunca em JSX').toEqual([])
  })

  it('nenhum estilo inline com px cru', () => {
    const offenders: string[] = []

    for (const file of tsxFiles()) {
      for (const match of file.content.matchAll(/style=\{\{([^}]*)\}\}/g)) {
        const declaration = match[1] as string

        for (const px of declaration.matchAll(/(\d+(?:\.\d+)?px)/g)) {
          offenders.push(`${file.path} → ${px[1]}`)
        }
      }
    }

    expect(offenders, 'estilo inline só pode carregar var(--vp-*)').toEqual([])
  })
})
