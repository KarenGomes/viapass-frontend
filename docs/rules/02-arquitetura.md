# 02 — Arquitetura

## A regra que resume todas as outras

**As dependências apontam para dentro.** O design system não conhece o produto.

```
app/          ← monta a aplicação, roteia, injeta providers
  ↓
features/     ← fatias verticais do produto (eventos, checkout, portaria…)
  ↓
shared/       ← utilitários transversais (http, formatadores, hooks)
  ↓
design-system/ ← tokens e primitivos visuais. Não importa de ninguém acima.
```

Uma seta para cima é um defeito de arquitetura, mesmo que compile. O teste
`tests/ai-guardrails/architecture.test.ts` reprova esse caso.

## Estrutura de pastas

```
src/
├── app/                    Composição da aplicação
│   ├── App.tsx             Raiz
│   └── showcase/           Vitrine temporária do design system
│
├── design-system/          Camada visual reutilizável
│   ├── tokens/
│   │   ├── tokens.css      ÚNICA fonte de verdade dos valores
│   │   ├── tokens.ts       Espelho tipado (só referências var())
│   │   └── index.ts
│   ├── styles/             fonts, reset, base, ponto de entrada
│   ├── components/         Um diretório por primitivo
│   │   └── Button/
│   │       ├── Button.tsx
│   │       ├── Button.module.css
│   │       ├── Button.test.tsx
│   │       └── index.ts
│   ├── utils/
│   └── index.ts            API pública — importe daqui
│
├── features/               Fatias verticais (ainda vazio)
├── shared/                 Transversal (ainda vazio)
└── test/                   Setup do Vitest
```

## Regras de import

| Situação | Correto | Errado |
| --- | --- | --- |
| Feature usando um primitivo | `import { Button } from '@ds'` | `import { Button } from '@ds/components/Button'` |
| Dentro do design system | caminho relativo (`../../utils`) | `@ds` (import circular) |
| Entre features | não existe | `from '@/features/checkout'` |
| Código compartilhado por 2+ features | `@/shared/...` | duplicar |

O import profundo (`@ds/components/...`) é proibido porque congela a estrutura
interna: com ele, mover uma pasta quebra as features. Com o barrel, não quebra.

## Por que essa organização, e não outra

**Por que fatias verticais (`features/`) e não `components/ pages/ hooks/`?**
Pastas por tipo técnico espalham uma mesma mudança por quatro lugares. O
trabalho real chega como "mexer no checkout", não como "mexer nos hooks". A
fatia vertical mantém junto o que muda junto.

**Por que o design system é uma camada separada e não uma pasta de componentes?**
Porque ele tem um contrato próprio (os tokens do Figma) e um público próprio
(todas as features). Separado, ele pode ser extraído para um pacote sem
arrastar o produto junto — e essa possibilidade é o que mantém a fronteira
honesta.

**Por que CSS Modules e não CSS-in-JS ou utilitários?**
Ver a justificativa completa em [03-design-system.md](03-design-system.md#por-que-css-modules).

## Quando criar o quê

- **Primitivo no design system** — quando o elemento é genérico, sem noção de
  domínio. Um `Button` não sabe o que é um ingresso.
- **Componente dentro da feature** — quando ele só faz sentido naquele fluxo.
  Um `SeatMap` que carrega a disponibilidade do evento é da feature `booking`.
- **`shared/`** — quando **duas ou mais** features já precisam. Não antes.

Na dúvida, comece dentro da feature. Promover depois é barato; desfazer uma
abstração prematura espalhada por meio projeto, não.
