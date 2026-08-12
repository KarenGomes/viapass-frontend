// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  DESIGN_SYSTEM_ROOT,
  PROJECT_ROOT,
  componentCssFiles,
  declaredTokenNames,
  stripCssComments,
  tokenValue,
  tsxFiles,
} from './helpers/sources'

/**
 * CONTRATO DE TOKENS
 * ==================
 * Este arquivo é a tradução executável do Figma.
 *
 * Se a IA (ou uma pessoa) mudar um valor de marca sem que o design tenha
 * mudado, o teste quebra e obriga a decisão a ser explícita: ou o Figma mudou
 * — e então este arquivo é atualizado junto, no mesmo commit — ou foi engano.
 *
 * Fonte: Figma "via pass — visão do cliente", file key IhjCA9bs5nEEOEi33enwiT.
 */

/** Valores lidos diretamente dos nós do Figma. Não altere sem atualizar o design. */
const FIGMA_VALUES: Record<string, { value: string; origin: string }> = {
  '--vp-color-primary': { value: '#002b5b', origin: 'nó 0:26 — botão "Comprar Ingressos"' },
  '--vp-color-ink': { value: '#1a1c1c', origin: 'nó 1:218 — título do card de evento' },
  '--vp-color-ink-muted': { value: '#4d4635', origin: 'nó 1:223 — descrição do card' },
  '--vp-color-ink-subtle': { value: '#5e5e5e', origin: 'nó 1:40 — placeholder da busca' },
  '--vp-color-ink-on-dark': { value: '#e8e8eb', origin: 'nó 0:22 — parágrafo sobre o hero' },
  '--vp-color-surface': { value: '#ffffff', origin: 'nó 1:211 — fundo do card' },
  '--vp-color-surface-muted': { value: '#f9f9fc', origin: 'nó 0:5 — fundo da seção do carrossel' },
  '--vp-color-border': { value: '#e2e2e5', origin: 'nó 1:211 — borda do card' },
  '--vp-color-border-subtle': { value: '#e8e8eb', origin: 'nó 0:150 — borda do TopNavBar' },
  '--vp-color-border-strong': {
    value: '#c8c6c5',
    origin: 'nó 0:41 — indicador inativo do carrossel',
  },
  '--vp-radius-sm': { value: '4px', origin: 'nó 0:18 — badge "DESTAQUE EXCLUSIVO"' },
  '--vp-radius-md': { value: '8px', origin: 'nó 1:211 — card de evento' },
  '--vp-radius-pill': { value: '9999px', origin: 'nó 1:34 — barra de busca' },
  '--vp-shadow-md': {
    value: '0 4px 20px rgba(0, 0, 0, 0.04)',
    origin: 'nó 1:211 — sombra do card',
  },
  '--vp-shadow-xl': {
    value: '0 25px 50px -12px rgba(0, 0, 0, 0.3)',
    origin: 'nó 0:14 — item ativo do carrossel',
  },
  '--vp-shadow-primary': {
    value: '0 4px 7.5px rgba(0, 43, 91, 0.2)',
    origin: 'nó 0:26 — botão primário',
  },
  '--vp-layout-max-width': { value: '1200px', origin: 'nó 0:151 — largura máxima do conteúdo' },
  '--vp-header-height': { value: '5rem', origin: 'nó 0:151 — altura do TopNavBar (80px)' },
}

describe('contrato de tokens ↔ Figma', () => {
  it.each(Object.entries(FIGMA_VALUES))('%s corresponde ao Figma (%s)', (name, { value }) => {
    expect(tokenValue(name)).toBe(value)
  })

  it('mantém as duas famílias tipográficas do design', () => {
    expect(tokenValue('--vp-font-display')).toContain('Inter')
    expect(tokenValue('--vp-font-body')).toContain('Source Sans 3')
  })

  it('mantém a escala de espaçamento em base 4px', () => {
    const expected: Record<string, string> = {
      '--vp-space-2xs': '0.25rem',
      '--vp-space-xs': '0.5rem',
      '--vp-space-sm': '0.75rem',
      '--vp-space-md': '1rem',
      '--vp-space-lg': '1.5rem',
      '--vp-space-xl': '2rem',
      '--vp-space-2xl': '2.5rem',
      '--vp-space-3xl': '3rem',
      '--vp-space-4xl': '4rem',
    }

    for (const [name, value] of Object.entries(expected)) {
      expect(tokenValue(name), name).toBe(value)
    }
  })

  it('mantém os pares tamanho/entrelinha completos — um sem o outro quebra o ritmo', () => {
    const declared = declaredTokenNames()
    const sizes = Array.from(declared).filter((name) => name.startsWith('--vp-font-size-'))

    expect(sizes.length).toBeGreaterThan(0)

    for (const size of sizes) {
      const lineHeight = size.replace('--vp-font-size-', '--vp-line-height-')
      expect(declared.has(lineHeight), `${size} não tem ${lineHeight}`).toBe(true)
    }
  })
})

describe('integridade das referências', () => {
  it('todo var(--vp-*) usado em CSS existe em tokens.css', () => {
    const declared = declaredTokenNames()
    const dangling: string[] = []

    for (const file of componentCssFiles()) {
      const used = stripCssComments(file.content).matchAll(/var\(\s*(--vp-[a-z0-9-]+)/g)
      for (const match of used) {
        const name = match[1] as string
        if (!declared.has(name)) {
          dangling.push(`${file.path} → ${name}`)
        }
      }
    }

    expect(dangling).toEqual([])
  })

  it('todo var(--vp-*) referenciado no espelho tipado existe em tokens.css', () => {
    const declared = declaredTokenNames()
    const tokensTs = readFileSync(join(DESIGN_SYSTEM_ROOT, 'tokens', 'tokens.ts'), 'utf8')
    const dangling: string[] = []

    for (const match of tokensTs.matchAll(/var\(\s*(--vp-[a-z0-9-]+)\s*\)/g)) {
      const name = match[1] as string
      if (!declared.has(name)) {
        dangling.push(name)
      }
    }

    expect(dangling).toEqual([])
  })

  it('todo var(--vp-*) usado em TSX existe em tokens.css', () => {
    const declared = declaredTokenNames()
    const dangling: string[] = []

    for (const file of tsxFiles()) {
      // Ignora templates dinâmicos (`--vp-space-${token}`), validados pelos tipos.
      for (const match of file.content.matchAll(/var\(\s*(--vp-[a-z0-9-]+)\s*\)/g)) {
        const name = match[1] as string
        if (!declared.has(name) && !name.includes('$')) {
          dangling.push(`${file.path} → ${name}`)
        }
      }
    }

    expect(dangling).toEqual([])
  })

  it('a cor de tema do index.html acompanha o token de marca', () => {
    const html = readFileSync(join(PROJECT_ROOT, 'index.html'), 'utf8')
    const themeColor = html.match(/name="theme-color"\s+content="([^"]+)"/)?.[1]

    // O HTML não lê custom properties; esta é a única duplicação aceita do
    // valor de marca, e ela fica sob teste justamente por isso.
    expect(themeColor).toBe(tokenValue('--vp-color-primary'))
  })
})
