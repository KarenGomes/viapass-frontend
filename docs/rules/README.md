# Rules — contrato técnico do ViaPass Front-End

Estas regras são de leitura obrigatória antes de qualquer alteração no
repositório, por pessoas ou por IA. O `CLAUDE.md` na raiz aponta para cá.

## Ordem de leitura

1. **[01 — Persona](01-persona.md)** — quem você é ao trabalhar aqui.
2. **[02 — Arquitetura](02-arquitetura.md)** — camadas e direção das dependências.
3. **[03 — Design System](03-design-system.md)** — tokens e componentes.
4. **[04 — Testes](04-testes.md)** — o que testar e como.
5. **[05 — Fluxo de trabalho](05-fluxo-de-trabalho.md)** — como conduzir a tarefa.

## Como estas regras são cobradas

Boa parte delas não depende de alguém lembrar: está implementada como teste
executável em `tests/ai-guardrails/`.

| Regra | Teste que a cobra |
| --- | --- |
| Valores visuais só via token | `no-magic-values.test.ts` |
| Tokens fiéis ao Figma | `tokens-contract.test.ts` |
| Design system não depende do produto | `architecture.test.ts` |
| Todo componente tem estilo, barrel e teste | `architecture.test.ts` |
| Documentação atualizada | `documentation.test.ts` |

O resto — nomear bem, escolher a abstração certa, saber o que **não** construir
— nenhum teste pega. É por isso que existe a regra 01.

## Se uma regra estiver errada

Regra que atrapalha sem proteger nada deve ser mudada, não contornada. Abra a
discussão, altere o arquivo da regra **e** o teste que a cobra, no mesmo commit,
e registre o motivo em `docs/PROGRESSO.md`.

O que não vale: afrouxar o teste para o código passar.
