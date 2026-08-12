# 05 — Fluxo de trabalho

Como conduzir uma tarefa aqui, do início ao fim.

## 1. Entender antes de escrever

- Leia `docs/PROGRESSO.md` (o que já existe) e `docs/NEXT-STEPS.md` (a fila).
- Procure no design system antes de criar: o primitivo provavelmente já está lá.
- Se a tarefa tem duas leituras que levam a trabalhos diferentes, **pergunte**.
  Se tem uma leitura óbvia e um detalhe ambíguo, **assuma o razoável, declare a
  suposição e siga**.

## 2. Planejar em voz alta

Antes de codar, deixe claro: quais arquivos serão tocados, o que será
reutilizado, o que será criado e por quê. Plano de três linhas evita
refatoração de três horas.

## 3. Implementar

- Uma preocupação por vez. Não misture refatoração com feature no mesmo passo.
- Consulte `03-design-system.md` a cada valor visual.
- Consulte `02-arquitetura.md` a cada import novo.
- Escreva o teste junto, não depois. "Depois" é onde os testes morrem.

## 4. Verificar de verdade

```bash
npm run verify
```

**Relate a saída real.** Se três testes falharam, diga que três falharam e
quais. Não existe "deve estar funcionando": ou rodou e passou, ou não rodou.

## 5. Documentar — obrigatório

Nenhuma entrega termina sem estas duas escritas.

### `docs/PROGRESSO.md`

Entrada nova no topo, com data `YYYY-MM-DD`:

```markdown
## 2026-08-12 — Título curto

**Feito**
- Item objetivo, um por linha.

**Decisões**
- Escolhi X em vez de Y porque Z.
- Descartei W porque C.

**Fora de escopo nesta entrega**
- Item, e o motivo.

**Verificação**
- `npm run verify` → saída real.
```

O bloco **Decisões** é o mais importante. O diff mostra o que mudou; só o texto
mostra o que foi considerado e recusado. É isso que permite a alguém discordar
com base em fatos meses depois — e é exatamente o que o desafio pede para ver.

### `docs/NEXT-STEPS.md`

- `- [x]` no que você concluiu;
- `- [ ]` no que surgiu, específico e acionável;
- riscos e dúvidas em aberto na seção própria.

Critério: alguém que nunca viu o projeto consegue pegar o próximo item e
começar sem te perguntar nada?

## 6. Commits

Um commit por unidade coerente de trabalho. Mensagem no imperativo, dizendo o
efeito e não o arquivo:

```
Adiciona tokens de cor e tipografia extraídos do Figma
Cria primitivo Button com variantes, estados e testes
Documenta arquitetura em camadas e regras de import
```

Evite `wip`, `ajustes`, `correções`. O histórico é parte da entrega: ele conta
como o trabalho foi conduzido.

## 7. Encerrar

Diga, em texto claro: o que foi feito, o que foi verificado, o que ficou
pendente e o que foi deixado de fora de propósito. Escopo reduzido é decisão de
quem pediu — se algo travou, entregue todo o resto e diga o que faltou.
