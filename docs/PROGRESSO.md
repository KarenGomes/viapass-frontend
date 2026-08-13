# Progresso

Histórico do que foi feito, em ordem cronológica inversa. Toda entrega
acrescenta uma entrada aqui — a regra está em
[`rules/05-fluxo-de-trabalho.md`](rules/05-fluxo-de-trabalho.md).

---

## Estado Atual

> Seção de leitura rápida. A IA lê SÓ isto no início da sessão.
> O histórico completo está abaixo para consulta quando necessário.

- **Stack**: React 19 + Vite 8 + TypeScript 6
- **Design system**: 10 primitivos (Button, Input, Card, Badge, Text, Heading, Stack, Divider, StepMarker, Seat) com CSS Modules
- **Tokens**: extraídos do Figma, fonte única em `tokens.css`. Extensões marcadas com `[EXTENSÃO]`.
- **Testes**: 109 unitários + 4 guardrails de IA. Cobertura DS: 90%+ linhas, 85%+ branches.
- **Telas do produto**: nenhuma ainda (por pedido explícito). Vitrine em `src/app/showcase/`.
- **Verificação**: `npm run verify` passando.

---

## 2026-08-12 — Fundação do front-end e design system

Primeira entrega. O projeto sobe, o design system está implementado e testado,
**nenhuma tela de produto foi construída** — por pedido explícito.

### Feito

- Projeto React 19 + Vite 8 + TypeScript 6 em `viapass-frontend/`.
- Arquitetura em camadas (`app` → `features` → `shared` → `design-system`) com
  aliases `@` e `@ds`.
- Design tokens extraídos dos seis nós do Figma: cor, tipografia, espaçamento,
  raio, elevação, layout, movimento, foco, camadas e estados de assento.
- Fontes Inter e Source Sans 3 auto-hospedadas via `@fontsource-variable`.
- Dez primitivos com CSS Modules: `Button`, `Input`, `Card`, `Badge`, `Text`,
  `Heading`, `Stack`, `Divider`, `StepMarker`, `Seat`.
- Vitest + Testing Library + jsdom, com piso de cobertura (90% linhas / 85%
  branches no design system).
- **109 testes unitários** de comportamento e acessibilidade.
- **4 suítes de guarda de IA** (`tests/ai-guardrails/`): contrato de tokens,
  valores mágicos, fronteiras de arquitetura, documentação obrigatória.
- `CLAUDE.md` e cinco arquivos de rules em `docs/rules/`.
- Vitrine do design system em `src/app/showcase/`, temporária.

### Decisões

**CSS Modules, e não Tailwind.** O Figma MCP devolve React + Tailwind pronto
para colar — e é exatamente isso que produz `text-[#4d4635] p-[24px]`: valor
mágico com outro nome. Colar aquilo entregaria a tela rápido e mataria o
sistema. CSS Modules dá escopo sem runtime, mantém CSS legível e conversa
direto com custom properties. Descartei também CSS-in-JS (custo de runtime sem
ganho aqui) e BEM global (depende de disciplina que ninguém sustenta sob prazo).

**Fonte de verdade única em `tokens.css`; `tokens.ts` só espelha `var()`.**
A alternativa natural — declarar os valores em TypeScript e gerar o CSS — cria
um passo de build e duas cópias do mesmo número. Com o espelho de referências,
não existe valor duplicado para divergir, e um teste garante que toda
referência do TS existe no CSS.

**Variantes como `data-*`, não como classes condicionais.** O estado fica
inspecionável no DevTools, o teste afirma semântica (`data-variant="primary"`)
em vez de nome de classe hasheado, e some o encadeamento de `cx()`.

**Testes de guarda de IA como suíte de primeira classe.** Este é o ponto que
considero mais importante da entrega. O desafio pede para fugir do "AI slop", e
o modo de falha do código gerado não é quebrar — é **passar nos testes fazendo
a coisa errada**: um botão com `#003366` renderiza, clica e passa em todo teste
de comportamento, tendo destruído o design system. Testes de comportamento não
pegam isso. Os guardrails pegam.

**Nível semântico separado do tamanho visual em `Heading`.** `level` e `size`
são props independentes porque a hierarquia do documento não deve ser refém da
escolha estética. Um `h3` pode ser grande sem virar `h1`.

**Assento ocupado nasce `disabled`.** O requisito de não vender o mesmo lugar
duas vezes é do back-end, mas a interface não deve nem sugerir que dá.

**Cores de feedback derivadas, e marcadas como tal.** O Figma não define
sucesso/erro/aviso, e a portaria precisa de quatro respostas distintas.
Derivei com contraste AA e marquei `[EXTENSÃO]` no `tokens.css` — a alternativa
(inventar em silêncio) tornaria impossível saber depois o que é design e o que
é palpite.

**Vitrine movida de `design-system/` para `app/`.** Eu a havia colocado dentro
do design system; isso obrigava `App.tsx` a fazer import profundo e violava a
própria regra de API pública. O guardrail de arquitetura pegaria — movi antes.

### Fora de escopo nesta entrega

- **Telas do produto** — pedido explícito de não desenvolver a interface ainda.
- **Roteamento** — sem telas, `react-router` seria dependência sem uso.
- **Estado global e cliente HTTP** — dependem do contrato do back-end.
- **Storybook** — a vitrine cobre a necessidade atual a custo muito menor.
- **Testes E2E** — precisam de fluxo real para existirem.

### Verificação

```
npm run typecheck  → sem erros
npm test           → 178 testes, 15 arquivos, todos passando
npm run build      → build de produção concluído
```

### Notas

- O arquivo do Figma não tem *variables* publicadas (`get_variable_defs`
  retornou vazio nos seis nós). Os tokens vieram do código de referência e das
  capturas, depois normalizados. A escala é decisão de implementação, travada
  pelo contrato em `tests/ai-guardrails/tokens-contract.test.ts`.
- `viapass-backend/` existe e está vazia, exceto por uma pasta `docs`.
