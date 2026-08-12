# CLAUDE.md — ordens permanentes para a IA neste repositório

Este arquivo é lido automaticamente pelo Claude Code no início de cada sessão.
Vale para qualquer agente de IA que trabalhe aqui.

---

## 1. Antes de escrever qualquer linha de código

**Leia as rules. Sempre. Sem exceção.** Elas não são sugestões; são o contrato
técnico deste projeto.

| Arquivo | O que define |
| --- | --- |
| `docs/rules/01-persona.md` | Quem você é ao trabalhar aqui e qual é o padrão de qualidade |
| `docs/rules/02-arquitetura.md` | Camadas, direção das dependências, onde cada coisa mora |
| `docs/rules/03-design-system.md` | Tokens, componentes, o que é proibido |
| `docs/rules/04-testes.md` | O que testar, como testar, o que não testar |
| `docs/rules/05-fluxo-de-trabalho.md` | Como conduzir uma tarefa do início ao fim |

Índice e ordem de leitura: `docs/rules/README.md`.

Depois das rules, leia o estado atual em `docs/PROGRESSO.md` e a fila em
`docs/NEXT-STEPS.md`. Não reimplemente o que já existe e não invente prioridade
que não está na fila.

---

## 2. Durante a tarefa

- **Nenhum valor visual fora dos tokens.** Cor, espaçamento, raio, sombra e
  tipografia vêm de `src/design-system/tokens/tokens.css`. Se o token não
  existe, crie-o lá e documente a origem — não escreva o valor solto.
- **Respeite a direção das dependências.** O design system nunca importa do
  produto. Ver `docs/rules/02-arquitetura.md`.
- **Teste o que você escreveu**, na mesma entrega. Código sem teste não é
  considerado pronto.
- **Não instale dependência nova sem justificar** em `docs/PROGRESSO.md`. Uma
  dependência é um compromisso de manutenção, não um atalho.
- **Não crie tela nova sem que ela esteja em `docs/NEXT-STEPS.md`.** Se você
  acha que deveria existir, proponha primeiro — adicione à fila e siga.

---

## 3. Ao terminar — obrigatório

Toda entrega termina com **duas escritas**, sem exceção:

### 3.1 `docs/PROGRESSO.md` — o que foi feito

Acrescente uma entrada no topo do histórico com:

- data no formato `YYYY-MM-DD`;
- o que mudou, em uma frase por item;
- **as decisões tomadas e o que foi descartado** — este é o item mais
  importante do documento. O código mostra o "o quê"; só o texto mostra o
  "por quê" e as alternativas rejeitadas;
- o que ficou de fora e por quê;
- se algo não está funcionando, diga aqui e no README.

### 3.2 `docs/NEXT-STEPS.md` — o que vem a seguir

Deixe a fila utilizável por quem pegar o projeto amanhã:

- pendências como checklist `- [ ]`, acionáveis e específicas
  (`- [ ] Implementar rota /eventos/:id consumindo GET /events/:id`,
  não `- [ ] Melhorar eventos`);
- riscos e dúvidas em aberto;
- marque `- [x]` o que você concluiu nesta sessão.

Existe um teste que falha se estes arquivos sumirem ou esvaziarem
(`tests/ai-guardrails/documentation.test.ts`). Ele verifica presença e
estrutura — o conteúdo útil é responsabilidade sua.

---

## 4. Verificação antes de declarar pronto

```bash
npm run verify
```

Roda lint, checagem de tipos e a suíte inteira (unitários + guarda de IA).
Se algum passo falhar, **relate o erro** em vez de contornar o teste. Ajustar
um guardrail para o código passar é a única coisa aqui que conta como erro
grave: o guardrail existe justamente para pegar o atalho.

---

## 5. Como relatar

Ao final, diga em texto claro: o que foi feito, o que foi verificado (com a
saída real dos comandos), o que ficou pendente e o que você deixou de fora de
propósito. Não declare concluído o que não rodou.
