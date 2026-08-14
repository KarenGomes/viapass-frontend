// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PROJECT_ROOT } from './helpers/sources'

/**
 * DOCUMENTAÇÃO OBRIGATÓRIA
 * ========================
 * O CLAUDE.md manda documentar o que foi feito e o que vem a seguir. Uma
 * instrução em prosa que nada verifica é uma instrução que se ignora no dia
 * corrido. Aqui ela vira falha de build.
 *
 * Não testamos a qualidade do texto — isso é papel da revisão humana.
 * Testamos que os arquivos existem e que as seções obrigatórias estão lá.
 */

const read = (relativePath: string) => readFileSync(join(PROJECT_ROOT, relativePath), 'utf8')

const REQUIRED_FILES = [
  'CLAUDE.md',
  'README.md',
  'docs/PROGRESSO.md',
  'docs/NEXT-STEPS.md',
  'docs/design-system.md',
  'docs/USO-DE-IA.md',
  'docs/rules/README.md',
  'docs/rules/01-persona.md',
  'docs/rules/02-arquitetura.md',
  'docs/rules/03-design-system.md',
  'docs/rules/04-testes.md',
  'docs/rules/05-fluxo-de-trabalho.md',
]

describe('arquivos de contexto e documentação existem', () => {
  it.each(REQUIRED_FILES)('%s existe', (file) => {
    expect(existsSync(join(PROJECT_ROOT, file))).toBe(true)
  })
})

describe('CLAUDE.md carrega as ordens obrigatórias', () => {
  const claudeMd = () => read('CLAUDE.md')

  it('exige a leitura das rules antes de qualquer alteração', () => {
    expect(claudeMd()).toMatch(/docs\/rules/)
  })

  it('exige registrar o que foi feito', () => {
    expect(claudeMd()).toMatch(/docs\/PROGRESSO\.md/)
  })

  it('exige registrar os próximos passos', () => {
    expect(claudeMd()).toMatch(/docs\/NEXT-STEPS\.md/)
  })

  it('referencia as regras do projeto', () => {
    const content = claudeMd()
    // Aceita referência individual OU genérica (docs/rules/)
    const rulesFiles = REQUIRED_FILES.filter((file) => file.startsWith('docs/rules/0'))
    const hasIndividualRefs = rulesFiles.every((rule) => content.includes(rule))
    const hasGenericRef = /docs\/rules\//.test(content)

    expect(
      hasIndividualRefs || hasGenericRef,
      'CLAUDE.md deve referenciar as rules (individual ou genericamente)',
    ).toBe(true)
  })
})

describe('as rules definem a persona e as fronteiras', () => {
  it('a persona é de especialista em frontend com foco em arquitetura', () => {
    const persona = read('docs/rules/01-persona.md').toLowerCase()

    expect(persona).toMatch(/especialista/)
    expect(persona).toMatch(/front[- ]?end/)
    expect(persona).toMatch(/arquitetura/)
  })

  it('a regra de design system proíbe valores fora dos tokens', () => {
    expect(read('docs/rules/03-design-system.md')).toMatch(/tokens\.css/)
  })
})

describe('os documentos vivos estão preenchidos', () => {
  it.each(['docs/PROGRESSO.md', 'docs/NEXT-STEPS.md'])('%s não é um esqueleto vazio', (file) => {
    // Um documento "vivo" com 3 linhas é um documento que ninguém manteve.
    expect(read(file).trim().split('\n').length).toBeGreaterThan(10)
  })

  it('PROGRESSO.md registra a data da última atualização', () => {
    expect(read('docs/PROGRESSO.md')).toMatch(/\d{4}-\d{2}-\d{2}/)
  })

  it('NEXT-STEPS.md lista pendências acionáveis', () => {
    expect(read('docs/NEXT-STEPS.md')).toMatch(/- \[ \]/)
  })
})
