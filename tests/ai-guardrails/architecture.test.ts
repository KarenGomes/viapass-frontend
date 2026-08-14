// @vitest-environment node
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DESIGN_SYSTEM_ROOT, SRC_ROOT, collect, tsxFiles } from './helpers/sources'

/**
 * FRONTEIRAS DE ARQUITETURA
 * =========================
 * A regra é uma só e é direcional: o design system não conhece o produto.
 *
 * Código gerado tende a "resolver" um problema puxando um import na direção
 * errada — um botão que importa o tipo `Evento`, um token que consulta uma
 * feature. Uma vez que isso acontece, o design system deixa de ser reutilizável
 * e vira parte da aplicação. Estes testes fecham essa porta.
 *
 * Detalhes e justificativa em docs/rules/02-arquitetura.md.
 */

const COMPONENTS_ROOT = join(DESIGN_SYSTEM_ROOT, 'components')

function componentDirectories(): string[] {
  return readdirSync(COMPONENTS_ROOT).filter((entry) =>
    statSync(join(COMPONENTS_ROOT, entry)).isDirectory(),
  )
}

describe('o design system não depende do produto', () => {
  it('nenhum arquivo do design system importa app, features ou shared', () => {
    const offenders: string[] = []
    const forbidden = /from\s+['"](@\/(app|features|shared)|\.\.\/\.\.\/(app|features|shared))/

    for (const file of collect(DESIGN_SYSTEM_ROOT, ['.ts', '.tsx'])) {
      if (forbidden.test(file.content)) {
        offenders.push(file.path)
      }
    }

    expect(offenders, 'o design system deve poder ser extraído para um pacote').toEqual([])
  })

  it('componentes do design system não conhecem tipos de domínio', () => {
    const offenders: string[] = []
    // Nomes do domínio do desafio. Um Button não deve saber o que é um Ingresso.
    const domainTerms = /\b(Evento|Ingresso|Reserva|Pedido|Organizador|Portaria)\b/

    for (const file of collect(COMPONENTS_ROOT, ['.ts', '.tsx'])) {
      if (file.path.endsWith('.test.tsx')) continue

      const code = file.content.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
      if (domainTerms.test(code)) {
        offenders.push(file.path)
      }
    }

    expect(offenders, 'primitivos são agnósticos de domínio').toEqual([])
  })
})

describe('o produto consome o design system pela API pública', () => {
  it('nada fora do design system faz import profundo em componentes internos', () => {
    const offenders: string[] = []

    for (const file of tsxFiles()) {
      if (file.path.startsWith('src/design-system/')) continue

      if (/from\s+['"]@ds\/(components|utils)\//.test(file.content)) {
        offenders.push(file.path)
      }
    }

    expect(offenders, "importe de '@ds', não de caminhos internos").toEqual([])
  })

  it('o barrel exporta todos os componentes', () => {
    const barrel = readFileSync(join(COMPONENTS_ROOT, 'index.ts'), 'utf8')
    const missing = componentDirectories().filter(
      (name) => !barrel.includes(`export * from './${name}'`),
    )

    expect(missing, 'componente sem export no barrel é componente invisível').toEqual([])
  })
})

describe('estrutura de cada componente', () => {
  it.each(componentDirectories())('%s tem implementação, estilo, barrel e teste', (name) => {
    const directory = join(COMPONENTS_ROOT, name)

    expect(existsSync(join(directory, `${name}.tsx`)), 'implementação').toBe(true)
    expect(existsSync(join(directory, `${name}.module.css`)), 'CSS Module').toBe(true)
    expect(existsSync(join(directory, 'index.ts')), 'barrel').toBe(true)
    expect(existsSync(join(directory, `${name}.test.tsx`)), 'teste').toBe(true)
  })

  it('nenhum componente usa CSS global — só CSS Modules', () => {
    const offenders = collect(COMPONENTS_ROOT, ['.tsx'])
      .filter((file) => !file.path.endsWith('.test.tsx'))
      .filter((file) => /import\s+['"][^'"]+\.css['"]/.test(file.content))
      .map((file) => file.path)

    expect(offenders, 'importe `styles from "./X.module.css"`').toEqual([])
  })
})

describe('camadas declaradas existem', () => {
  it('a árvore de pastas segue a arquitetura documentada', () => {
    for (const layer of ['app', 'design-system', 'features', 'shared', 'test']) {
      expect(existsSync(join(SRC_ROOT, layer)), `src/${layer} ausente`).toBe(true)
    }
  })
})

/**
 * FRONTEIRAS ENTRE FEATURES
 * =========================
 * Uma feature nunca importa de outra. Código que duas precisam sobe para
 * `shared/`.
 *
 * Esta regra estava escrita no CLAUDE.md desde o início e não era cobrada por
 * nenhum teste — resultado: catorze imports laterais se acumularam entre
 * `events`, `booking`, `checkout`, `organizer`, `gate` e `home`, e mexer em
 * `events` passou a quebrar as outras cinco. Regra sem teste é sugestão.
 */
describe('features não se conhecem', () => {
  const FEATURES_ROOT = join(SRC_ROOT, 'features')

  function featureOf(path: string): string | undefined {
    return /^src\/features\/([^/]+)\//.exec(path)?.[1]
  }

  it('nenhuma feature importa de outra feature', () => {
    const offenders: string[] = []

    for (const file of collect(FEATURES_ROOT, ['.ts', '.tsx'])) {
      const owner = featureOf(file.path)

      for (const match of file.content.matchAll(/from\s+['"]@\/features\/([^/'"]+)/g)) {
        const target = match[1]

        if (target && owner && target !== owner) {
          offenders.push(`${file.path} → @/features/${target}`)
        }
      }
    }

    expect(offenders, 'código compartilhado por 2+ features vai para @/shared').toEqual([])
  })

  it('nenhuma feature alcança outra por caminho relativo', () => {
    const offenders: string[] = []

    /**
     * O caminho é resolvido de verdade, em vez de casar padrão de `../`.
     * Contar níveis dá falso positivo em import interno legítimo:
     * `gate/components/X` importando `gate/api` sobe dois níveis e continua
     * dentro da própria feature.
     */
    for (const file of collect(FEATURES_ROOT, ['.ts', '.tsx'])) {
      const owner = featureOf(file.path)

      if (!owner) continue

      for (const match of file.content.matchAll(/from\s+['"](\.[^'"]*)['"]/g)) {
        const specifier = match[1]

        if (!specifier) continue

        const resolved = join(dirname(file.absolutePath), specifier)
        const [target] = relative(FEATURES_ROOT, resolved).split(sep)

        // Fora de `features/` (shared, design-system) ou dentro da própria: ok.
        if (!target || target === '..' || target === owner) continue

        offenders.push(`${file.path} → features/${target}`)
      }
    }

    expect(offenders, 'use @/shared em vez de subir níveis até outra feature').toEqual([])
  })

  it('o acesso a dados de domínio mora em shared/api', () => {
    // Se voltar a existir um módulo de query dentro de uma feature consumida
    // por outras, é sinal de que a camada compartilhada foi contornada.
    const shared = collect(join(SRC_ROOT, 'shared', 'api'), ['.ts']).map((file) => file.path)

    expect(shared.some((path) => path.includes('domain/events'))).toBe(true)
    expect(shared.some((path) => path.includes('domain/orders'))).toBe(true)
  })
})
