# 04 — Testes

## Duas suítes, dois propósitos

| Suíte | Onde | Pergunta que responde |
| --- | --- | --- |
| **Unitários** | `src/**/*.test.tsx` | O componente se comporta como o usuário espera? |
| **Guarda de IA** | `tests/ai-guardrails/` | O código gerado respeitou as regras do projeto? |

A segunda existe porque a primeira não pega o modo de falha típico de código
gerado por IA: **passar nos testes fazendo a coisa errada**. Um botão com
`background: #003366` renderiza, clica e passa em todo teste de comportamento —
e mesmo assim destruiu o design system.

## Testes unitários

**Teste comportamento, não implementação.**

```tsx
// errado — quebra ao renomear a classe, e não afirma nada útil
expect(button.className).toContain('primary')

// certo — afirma o que o usuário percebe
expect(screen.getByRole('button', { name: 'Comprar ingressos' })).toBeEnabled()
```

Regras práticas:

- **Busque por papel e nome acessível.** `getByRole` primeiro; `getByTestId`
  é último recurso. Se o elemento não tem papel, provavelmente o HTML está errado
  — conserte o componente, não o teste.
- **Interaja com `userEvent`, não `fireEvent`.** `userEvent` simula a sequência
  real (foco, teclas, clique) e pega bugs que `fireEvent` atravessa.
- **Um comportamento por teste**, com nome que descreve a regra —
  `'desabilita assento ocupado'`, não `'testa seat'`.
- **Cubra também o caminho negativo.** Que o clique *não* dispara quando
  desabilitado vale mais que a versão feliz.
- **Não teste CSS.** Que a cor é a certa é papel do teste de token.

Cobertura mínima do design system: 90% de linhas, 85% de branches. O número não
é a meta — é o piso que denuncia esquecimento.

## Guarda de IA

Quatro arquivos, cada um fechando uma porta:

**`tokens-contract.test.ts`** — fixa os valores extraídos do Figma com o nó de
origem anotado. Se alguém mudar o azul da marca, quebra e obriga a decisão a ser
explícita.

**`no-magic-values.test.ts`** — varre o CSS e o TSX atrás de hex, `rgb()`, px
fora da escala, sombra inventada e família tipográfica solta.

**`architecture.test.ts`** — verifica a direção das dependências, ausência de
import profundo, vocabulário de domínio vazando para primitivos e a estrutura
obrigatória de cada componente.

**`documentation.test.ts`** — verifica que `CLAUDE.md`, as rules, `PROGRESSO.md`
e `NEXT-STEPS.md` existem e trazem as seções obrigatórias.

### A regra inegociável

**Guardrail que reprova não se afrouxa para o código passar.** Se ele acusou,
ou o código está errado (conserte o código), ou a regra está errada — e aí a
mudança é da regra **e** do documento que a descreve, no mesmo commit, com o
motivo em `docs/PROGRESSO.md`.

Afrouxar o teste para passar é a única forma de tornar todo este arquivo inútil.

## Comandos

```bash
npm test              # roda tudo, uma vez
npm run test:watch    # modo observação
npm run test:coverage # com relatório de cobertura
npm run verify        # lint + tipos + testes (rode antes de dizer "pronto")
```

## O que ainda não existe

Testes de integração de fluxo e end-to-end. Só fazem sentido depois que as
telas existirem — estão em `docs/NEXT-STEPS.md`.
