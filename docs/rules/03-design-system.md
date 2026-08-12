# 03 — Design System

## A regra

**Nenhum valor visual literal fora de `src/design-system/tokens/tokens.css`.**

Cor, espaçamento, raio, sombra, família e escala tipográfica, duração e
z-index vêm de `var(--vp-*)`. Sempre.

```css
/* errado */
.card {
  background: #ffffff;
  padding: 24px;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
}

/* certo */
.card {
  background: var(--vp-color-surface);
  padding: var(--vp-space-lg);
  border-radius: var(--vp-radius-md);
  box-shadow: var(--vp-shadow-md);
}
```

O segundo bloco não é mais bonito — é **rastreável**. Quando a marca mudar de
tom, um arquivo muda. No primeiro, alguém procura hex pelo projeto inteiro e
esquece três.

## Exceções, e só elas

| Exceção | Motivo |
| --- | --- |
| `0px`, `1px`, `2px` | Hairlines de borda e contorno. Não são escala de espaçamento. |
| `480 / 768 / 1024 / 1280px` em `@media` | Media query não aceita `var()`. Os valores vivem em `tokens.ts` como `breakpoint`. |
| Medidas em `rem` para larguras de conteúdo | `max-width: 26rem` numa coluna de formulário é medida de legibilidade, não espaçamento. |
| `theme-color` no `index.html` | HTML não lê custom property. É a única duplicação da cor de marca — e está sob teste. |

Qualquer outro valor solto reprova em `tests/ai-guardrails/no-magic-values.test.ts`.

## Precisa de um valor que não existe?

**Crie o token.** Não escreva o valor solto "só desta vez".

1. Adicione em `tokens.css`, na seção correspondente.
2. Comente a origem: nó do Figma, ou `[EXTENSÃO]` se você derivou.
3. Adicione a referência em `tokens.ts` se for consumido por JS.
4. Se vier do Figma, adicione ao contrato em `tokens-contract.test.ts`.

## Tokens `[EXTENSÃO]`

O Figma da ViaPass não cobre tudo. O que foi derivado está marcado com
`[EXTENSÃO]` no `tokens.css` e listado em [../design-system.md](../design-system.md):
estados de hover/active, cores de feedback (sucesso, erro, aviso), movimento e
anel de foco.

São decisões de implementação, não do design. Ao levar isso para o Figma, esta
lista é a pauta da conversa.

## Componentes

Estrutura obrigatória — cobrada por `architecture.test.ts`:

```
components/Nome/
  Nome.tsx           implementação
  Nome.module.css    estilo
  Nome.test.tsx      teste
  index.ts           export * from './Nome'
```

E o export em `components/index.ts`.

### Como escrever um primitivo

**Variantes viram `data-*`, não classes condicionais.** O componente escreve
`data-variant="primary"` e o CSS reage a `[data-variant='primary']`. Ganhos:
o estado fica inspecionável no DevTools, o teste afirma semântica em vez de
nome de classe hasheada, e some a lógica de `cx()` encadeado.

**Estenda o elemento nativo.** `ButtonProps extends ButtonHTMLAttributes`,
`InputProps extends InputHTMLAttributes`. O consumidor não deveria descobrir
que `aria-label` não passa.

**Sem noção de domínio.** Um primitivo nunca menciona Evento, Ingresso,
Reserva ou Portaria. `Seat` é a exceção deliberada e limitada: ele conhece
fileira, número e estado — vocabulário de mapa de assentos, definido no
próprio Figma, não regra de negócio.

**Acessibilidade junto, não depois.** Elemento certo, rótulo associado, foco
visível, `aria-*` quando o visual carrega informação que o DOM não carrega.

## Por que CSS Modules

Foi escolha, não default. As alternativas e o motivo de cada descarte:

- **Tailwind** — o Figma MCP devolve exatamente Tailwind, e colar aquilo
  produziria `text-[#4d4635] p-[24px]`: valor mágico com outro nome, e o
  contrário do que este documento exige. Além disso, o design system precisa
  ser legível como CSS por quem for portá-lo.
- **CSS-in-JS (styled-components, emotion)** — custo de runtime e de bundle
  para um ganho que os CSS Modules já entregam com escopo estático.
- **CSS global com BEM** — funciona, mas depende de disciplina de nomenclatura
  que ninguém sustenta sob prazo. Escopo automático resolve isso na ferramenta.

CSS Modules dá escopo sem runtime, mantém CSS como CSS e conversa direto com
custom properties. Para um design system baseado em tokens, é o encaixe natural.
