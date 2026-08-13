# Estratégia de Otimização de Tokens — ViaPass

## Problema

A cada sessão de IA, **~35.000 tokens** eram consumidos antes de qualquer trabalho.
O `CLAUDE.md` mandava ler 12–13 arquivos separados (rules, ARCHITECTURE.md, MER.md, PROGRESSO.md completo).

## Estratégias aplicadas

### 1. Regras inline no CLAUDE.md

**Antes**: CLAUDE.md era um índice com ponteiros para 7–8 arquivos de rules. A IA lia o índice + todos os arquivos.
**Depois**: CLAUDE.md contém todas as regras essenciais inline, compactadas. A IA lê **um único arquivo**.

Economia: ~22.000 tokens/sessão (backend) e ~7.000 tokens/sessão (frontend).

### 2. Referência sob demanda

Documentos grandes (ARCHITECTURE.md, MER.md, rules detalhadas) movidos para leitura **sob demanda** — a IA só os consulta quando a tarefa exige.

| Documento | Antes | Depois |
|---|---|---|
| `docs/ARCHITECTURE.md` (22KB) | Lido sempre | Sob demanda |
| `docs/MER.md` (23KB) | Lido sempre | Sob demanda |
| `docs/rules/*.md` (~30KB) | Todos lidos sempre | Sob demanda |
| `tokens.css` (9KB) | Lido implicitamente | Sob demanda |

### 3. Seção "Estado Atual" no PROGRESSO.md

**Antes**: A IA lia o PROGRESSO.md inteiro (15KB+ e crescendo).
**Depois**: Seção compacta "Estado Atual" (~500 tokens) no topo, com resumo do projeto. Histórico permanece abaixo para consulta quando necessário.

### 4. Guardrails intactos

Nenhum teste foi removido. Os guardrails de IA (`npm run verify`) continuam garantindo:
- Tokens fiéis ao Figma (`tokens-contract.test.ts`)
- Sem valores mágicos (`no-magic-values.test.ts`)
- Direção correta das dependências (`architecture.test.ts`)
- Documentação obrigatória presente (`documentation.test.ts`)
- Política de acesso em toda rota (`route-policy.test.ts`)

## Resultado

| Métrica | Antes | Depois | Economia |
|---|---|---|---|
| Tokens/sessão (backend) | ~25.000 | ~2.000 | **92%** |
| Tokens/sessão (frontend) | ~10.235 | ~1.500 | **85%** |
| Tokens/mês (220 sessões) | ~7.7M | ~770K | **~7M tokens** |

## Arquivos modificados

- `viapass-backend/CLAUDE.md` — reescrito compacto
- `viapass-frontend/CLAUDE.md` — reescrito compacto
- `viapass-backend/docs/PROGRESSO.md` — seção "Estado Atual" adicionada
- `viapass-frontend/docs/PROGRESSO.md` — seção "Estado Atual" adicionada
- `viapass-frontend/tests/ai-guardrails/documentation.test.ts` — flexibilizado para aceitar referência genérica às rules
