# ViaPass — Front-End

Front-end da plataforma de eventos e ingressos ViaPass (Desafio Elite Dev).

> **Estado atual:** fundação e design system prontos e testados.
> **As telas do produto ainda não foram implementadas** — por decisão de
> sequenciamento, ver [`docs/PROGRESSO.md`](docs/PROGRESSO.md).
> `npm run dev` abre a vitrine do design system, não a aplicação.

---

## Como rodar

Requisitos: Node 20+ (desenvolvido com 22.14) e npm 10+.

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção (checa tipos antes) |
| `npm run preview` | Serve o build |
| `npm run lint` | oxlint |
| `npm run typecheck` | Checagem de tipos |
| `npm test` | Suíte completa |
| `npm run test:watch` | Modo observação |
| `npm run test:coverage` | Cobertura |
| `npm run test:guardrails` | Só as regras de guarda de IA |
| `npm run verify` | lint + tipos + testes |

Não há variáveis de ambiente ainda — não existe integração com back-end.

---

## O que existe

**Design system completo**, extraído do Figma *via pass — visão do cliente*:

- Tokens de cor, tipografia, espaçamento, raio, elevação, layout, movimento,
  foco, camadas e estados de assento — todos em
  `src/design-system/tokens/tokens.css`.
- Dez primitivos: `Button`, `Input`, `Card`, `Badge`, `Text`, `Heading`,
  `Stack`, `Divider`, `StepMarker`, `Seat`.
- Fontes Inter e Source Sans 3 auto-hospedadas.

Referência completa em [`docs/design-system.md`](docs/design-system.md).

## Stack e por quê

| Escolha | Motivo |
| --- | --- |
| **React 19 + Vite** | Exigido pelo desafio. Vite pelo tempo de feedback; sem Next porque não há necessidade de SSR nem de rotas de servidor aqui. |
| **TypeScript estrito** | `noUncheckedIndexedAccess` incluído: acesso a índice é o erro mais comum em listas de assentos e ingressos. |
| **CSS Modules + custom properties** | Escopo sem runtime, CSS legível, conversa direta com tokens. Tailwind foi descartado — a justificativa está em [`docs/rules/03-design-system.md`](docs/rules/03-design-system.md#por-que-css-modules). |
| **Vitest + Testing Library** | Compartilha a config do Vite; testa comportamento, não implementação. |
| **oxlint** | Vem no template atual do Vite e é muito mais rápido que ESLint. |

## Arquitetura

```
src/
├── app/            Composição, roteamento (futuro), vitrine temporária
├── design-system/  Tokens, estilos globais, primitivos, utilitários
├── features/       Fatias verticais do produto (ainda vazio)
├── shared/         Utilitários transversais (ainda vazio)
└── test/           Setup do Vitest
```

Dependências apontam para dentro: o design system nunca importa do produto.
Detalhes em [`docs/rules/02-arquitetura.md`](docs/rules/02-arquitetura.md).

---

## Testes

**178 testes**, em duas suítes com propósitos diferentes:

**Unitários** (`src/**/*.test.tsx`) — comportamento e acessibilidade de cada
primitivo. Papel acessível, teclado, estados negativos.

**Guarda de IA** (`tests/ai-guardrails/`) — verificam que o *código* respeita as
regras do projeto, não que ele funciona:

| Suíte | Reprova quando |
| --- | --- |
| `tokens-contract` | Um valor do Figma é alterado sem o design ter mudado |
| `no-magic-values` | Aparece hex, `rgb()`, px fora da escala ou sombra inventada |
| `architecture` | Um import aponta na direção errada, ou falta teste/barrel num componente |
| `documentation` | `CLAUDE.md`, rules, `PROGRESSO.md` ou `NEXT-STEPS.md` sumiram ou esvaziaram |

O motivo de existirem: código gerado por IA raramente falha quebrando. Falha
**passando nos testes fazendo a coisa errada** — um botão com `#003366`
renderiza, clica e passa em todo teste de comportamento, tendo destruído o
design system. Testes de comportamento não pegam isso.

---

## Documentação

| Arquivo | Conteúdo |
| --- | --- |
| [`CLAUDE.md`](CLAUDE.md) | Ordens permanentes para IA neste repositório |
| [`docs/rules/`](docs/rules/README.md) | Persona, arquitetura, design system, testes, fluxo |
| [`docs/design-system.md`](docs/design-system.md) | Referência de tokens e primitivos |
| [`docs/PROGRESSO.md`](docs/PROGRESSO.md) | O que foi feito, decisões e descartes |
| [`docs/NEXT-STEPS.md`](docs/NEXT-STEPS.md) | Fila de trabalho, riscos e dúvidas |
| [`docs/USO-DE-IA.md`](docs/USO-DE-IA.md) | Uso de IA, incluindo onde ela errou |

---

## Limitações conhecidas

- **Nenhuma tela de produto implementada.** Intencional. A vitrine em
  `src/app/showcase/` não é a aplicação.
- **Sem integração com back-end.** `viapass-backend/` está vazia; o contrato de
  API ainda não existe.
- **Três telas sem design no Figma** — meus ingressos, portaria e painel do
  organizador. Serão construídas a partir dos tokens.
- **Cores de sucesso, erro e aviso foram derivadas**, não vieram do Figma.
  Marcadas como `[EXTENSÃO]` em `tokens.css` e pendentes de validação.
- **Layout desktop apenas.** Os nós do Figma são desktop; o mapa de assentos em
  tela pequena é um problema em aberto.
- **O arquivo do Figma não tem variables publicadas.** Os tokens foram
  extraídos do código de referência e das capturas, e a escala normalizada é
  decisão de implementação — travada por teste de contrato.
