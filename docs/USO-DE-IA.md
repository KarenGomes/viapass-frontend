# Uso de IA neste projeto

O desafio pede o relato do uso de IA. Este arquivo é mantido junto com o
código, entrega por entrega.

---

## Ferramentas

| Ferramenta | Onde |
| --- | --- |
| Claude Code (Opus) | Scaffold, extração de tokens, primitivos, testes, documentação |
| Figma MCP | Leitura dos seis nós do design (`get_design_context`, `get_screenshot`) |

## Artefatos de contexto versionados

Conforme pedido no enunciado, os arquivos que conduzem a ferramenta estão no
repositório e não em conversa privada:

- `CLAUDE.md` — ordens permanentes lidas no início de cada sessão
- `docs/rules/` — persona, arquitetura, design system, testes, fluxo
- `docs/PROGRESSO.md` — decisões tomadas e alternativas descartadas
- `docs/NEXT-STEPS.md` — fila de trabalho e riscos

## O que a IA fez

- Scaffold do Vite e configuração de TypeScript, Vitest e aliases.
- Extração dos valores visuais dos nós do Figma e normalização em escala.
- Implementação dos dez primitivos e do CSS.
- Escrita dos 178 testes.
- Redação das rules e da documentação.

## O que foi decidido por pessoa, não pela ferramenta

Estas decisões mudaram o resultado e não vieram do modelo por conta própria:

1. **Não colar o output do Figma MCP.** A ferramenta devolve React + Tailwind
   com valores literais (`text-[#4d4635]`, `p-[24px]`). Aceitar aquilo era o
   caminho rápido e produziria exatamente o "AI slop" que o desafio pede para
   evitar. A escolha por CSS Modules + tokens foi tomada contra o default da
   ferramenta.
2. **Criar a suíte de guarda de IA.** Não é prática padrão e não foi sugerida
   pelo modelo. Nasceu de uma observação sobre onde código gerado costuma
   falhar: não em quebrar, mas em passar nos testes fazendo a coisa errada.
3. **Não construir as telas ainda.** Fundação e design system primeiro, tela
   depois — decisão de sequenciamento.
4. **Marcar explicitamente o que é `[EXTENSÃO]`.** Separar o que veio do design
   do que foi derivado, para que a conversa com o designer seja possível.

## Onde a IA errou, e o que corrigiu

Registrado porque o processo interessa tanto quanto o resultado:

- **Vitrine no lugar errado.** Foi criada dentro de `design-system/`, o que
  forçava `App.tsx` a fazer import profundo e violava a regra de API pública
  escrita minutos antes. Movida para `src/app/showcase/`.
- **Valor mágico no próprio design system.** O spinner do `Button` foi escrito
  com `animation: spin 600ms` — literal, justamente o que a regra proíbe.
  Virou o token `--vp-duration-spin`, deliberadamente fora do override de
  `prefers-reduced-motion`.
- **Testes rodando no ambiente errado.** Os guardrails leem o sistema de
  arquivos e estavam em jsdom, onde `import.meta.url` não é `file://`.
  Passaram a declarar `@vitest-environment node`.

Os dois primeiros são exemplos diretos da tese do projeto: a regra em prosa não
impediu o erro; o guardrail impediria. Foi por isso que ele existe.

## Como isto é verificável

```bash
npm run verify
```

Se alguém — pessoa ou IA — introduzir um hex solto, um px fora da escala, um
import na direção errada ou esquecer de atualizar a documentação, a suíte
reprova. As regras não dependem de boa vontade.
