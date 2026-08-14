# CLAUDE.md — ordens permanentes (frontend)

Lido no início de cada sessão. Contém **todas** as regras essenciais inline.
Não é necessário ler outros arquivos para começar a trabalhar.

Regras detalhadas para consulta: `docs/rules/01-persona.md`, `docs/rules/02-arquitetura.md`,
`docs/rules/03-design-system.md`, `docs/rules/04-testes.md`, `docs/rules/05-fluxo-de-trabalho.md`.

---

## Regras — cumpra sempre

### Arquitetura
- **Dependências apontam para dentro**: `app → features → shared → design-system`.
- Seta para cima é defeito. `architecture.test.ts` reprova.
- Import do DS: sempre via `@ds` (barrel). Import profundo (`@ds/components/...`) proibido.
- Entre features: proibido. Compartilhado por 2+ features → `@/shared/`.
- Componente genérico → `design-system/`. Componente de domínio → `features/`.
- Na dúvida, comece na feature. Promover depois é barato.

### Design system
- **Nenhum valor visual literal fora de `src/design-system/tokens/tokens.css`.**
- Componentes usam `var(--vp-*)`. Token não existe? Crie em `tokens.css` e documente a origem.
- Variantes via `data-*`, não classes condicionais.
- Componentes estendem elemento HTML nativo (`ButtonHTMLAttributes`, etc).
- Sem noção de domínio em primitivos (exceto `Seat`).
- Estrutura obrigatória: `Nome.tsx`, `Nome.module.css`, `Nome.test.tsx`, `index.ts`.
- Exceções de valores literais: `0-2px` (hairlines), breakpoints em `@media`, `rem` para larguras de conteúdo.

### Testes
- **Unitários**: comportamento via `getByRole` + `userEvent`. Nunca testar CSS.
- **Guardrails de IA** (`tests/ai-guardrails/`): `tokens-contract`, `no-magic-values`, `architecture`, `documentation`.
- **Nunca afrouxar guardrail** para código passar. Se acusou, o código está errado — ou a regra muda (com justificativa em `docs/PROGRESSO.md`).
- Cobertura mínima DS: 90% linhas, 85% branches.

### Workflow
- Antes de codar: leia `docs/PROGRESSO.md` (só seção "Estado Atual") e `docs/NEXT-STEPS.md`.
- Não crie tela que não esteja em `docs/NEXT-STEPS.md`.
- Não instale dependência nova sem justificar em `docs/PROGRESSO.md`.
- Ao terminar: atualize `docs/PROGRESSO.md` e `docs/NEXT-STEPS.md`.

---

## Referência sob demanda — leia SÓ quando a tarefa exigir

| Quando | Leia |
| --- | --- |
| Dúvida em regra específica | `docs/rules/*.md` (índice em `docs/rules/README.md`) |
| Criar/alterar token ou componente | `src/design-system/tokens/tokens.css` |
| Decisões passadas | `docs/PROGRESSO.md` (histórico completo) |

---

## Verificação antes de declarar pronto

```bash
npm run verify
```

Lint, tipos e suíte inteira (unitários + guardrails de IA). Se algo falhar, **relate o erro**.

## Entrega — obrigatório

1. `docs/PROGRESSO.md` — o que mudou, decisões, o que ficou de fora, saída real do verify.
2. `docs/NEXT-STEPS.md` — `[x]` no concluído, `[ ]` no que surgiu.
3. Diga em texto claro o que foi feito, verificado e pendente.
