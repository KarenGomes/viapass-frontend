# Design System ViaPass

Referência dos tokens e primitivos. As regras de uso estão em
[`rules/03-design-system.md`](rules/03-design-system.md).

**Origem:** Figma *via pass — visão do cliente*, arquivo `IhjCA9bs5nEEOEi33enwiT`.
Nós lidos: `0:3` (Home), `0:388` (Detalhes do Evento), `1:334` (Mapa de
Assentos), `2:641` (Checkout — Recebimento), `2:770` (Checkout — Proteção),
`2:886` (Checkout — Pagamento).

O arquivo do Figma **não tinha variables publicadas** — `get_variable_defs`
voltou vazio nos seis nós. Os valores foram extraídos do código de referência
e das capturas de cada tela, e depois normalizados numa escala. Isso significa
que o Figma continua sendo a fonte visual, mas a escala em si é uma decisão de
implementação: está registrada aqui e travada por teste.

---

## Cor

### Marca

| Token | Valor | Origem |
| --- | --- | --- |
| `--vp-color-primary` | `#002b5b` | Botão "Comprar Ingressos", badges, links |
| `--vp-color-primary-hover` | `#00204a` | **[EXTENSÃO]** −8% de luminância |
| `--vp-color-primary-active` | `#001736` | **[EXTENSÃO]** −16% |
| `--vp-color-primary-soft` | `#edf2f9` | Método de pagamento selecionado |
| `--vp-color-primary-contrast` | `#ffffff` | Texto sobre o azul |

### Texto

| Token | Valor | Uso |
| --- | --- | --- |
| `--vp-color-ink` | `#1a1c1c` | Títulos |
| `--vp-color-ink-muted` | `#4d4635` | Corpo de texto (é um taupe quente, não cinza) |
| `--vp-color-ink-subtle` | `#5e5e5e` | Placeholder, texto desabilitado |
| `--vp-color-ink-on-dark` | `#e8e8eb` | Texto sobre imagem escura |
| `--vp-color-ink-inverse` | `#ffffff` | Texto sobre azul sólido |

### Superfície e borda

| Token | Valor | Uso |
| --- | --- | --- |
| `--vp-color-surface` | `#ffffff` | Cards, painéis, header |
| `--vp-color-surface-muted` | `#f9f9fc` | Fundo de página e de seção |
| `--vp-color-surface-sunken` | `#f4f4f6` | Linhas de resumo, assento ocupado |
| `--vp-color-border` | `#e2e2e5` | Borda padrão |
| `--vp-color-border-subtle` | `#e8e8eb` | Header e rodapé |
| `--vp-color-border-strong` | `#c8c6c5` | Indicador inativo do carrossel |

### Feedback — **[EXTENSÃO]**

O Figma só define o vermelho do asterisco de campo obrigatório. Os demais
existem porque o produto precisa deles: a portaria tem que devolver *válido /
inválido / já utilizado / evento errado*, e o pagamento tem que comunicar
recusa.

| Token | Valor | Uso previsto |
| --- | --- | --- |
| `--vp-color-success` / `-soft` | `#12704f` / `#e8f5f0` | Ingresso válido, pagamento aprovado |
| `--vp-color-danger` / `-soft` | `#d92d20` / `#fdecea` | Erro de campo, ingresso inválido, recusa |
| `--vp-color-warning` / `-soft` | `#9a5b06` / `#fdf3e4` | Já utilizado, evento errado |
| `--vp-color-info` / `-soft` | alias de primary | Avisos neutros |

Contraste verificado sobre `--vp-color-surface`: todos ≥ 4.5:1 (WCAG AA para
texto normal).

**Pendência de design:** estas cores precisam ser validadas e levadas para o
Figma. Ver `NEXT-STEPS.md`.

---

## Tipografia

Duas famílias, papéis distintos e não intercambiáveis:

- **Inter** (`--vp-font-display`) — wordmark e títulos.
- **Source Sans 3** (`--vp-font-body`) — interface, corpo, labels, botões.

Auto-hospedadas via `@fontsource-variable` — sem CDN de terceiros, sem repassar
o IP do visitante para fora.

| Escala | Tamanho / entrelinha | Uso |
| --- | --- | --- |
| `caption` | 12 / 16 | Badges, metadados |
| `bodySm` | 14 / 20 | Labels, data e local no card, rodapé |
| `body` | 16 / 24 | Corpo padrão |
| `titleSm` | 18 / 24 | Título de card |
| `title` | 24 / 32 | Título de seção |
| `displaySm` | 32 / 40 | Título de página |
| `display` | 48 / 56 | Wordmark, hero |

Tamanho e entrelinha andam **sempre juntos** — há um teste que reprova um
`font-size` sem o `line-height` correspondente.

Pesos: 400 / 600 / 700. Tracking: `tight` (−0.05em, wordmark), `wide` (0.05em,
labels de navegação), `caps` (0.1em, caixa alta).

---

## Espaçamento, raio, elevação

**Espaçamento** — base 4px: `2xs` 4 · `xs` 8 · `sm` 12 · `md` 16 · `lg` 24 ·
`xl` 32 · `2xl` 40 · `3xl` 48 · `4xl` 64.

**Raio** — `sm` 4px (badges, botões) · `md` 8px (cards, inputs) · `lg` 12px
**[EXTENSÃO]** · `pill` 9999px (busca, paginação).

**Elevação** — todas extraídas do Figma:

| Token | Valor | Onde |
| --- | --- | --- |
| `xs` | `0 1px 1px rgba(0,0,0,.05)` | Header |
| `sm` | `0 4px 10px rgba(0,0,0,.04)` | Barra de busca |
| `md` | `0 4px 20px rgba(0,0,0,.04)` | Card de evento |
| `lg` | `0 10px 15px -3px…, 0 4px 6px -4px…` | Setas flutuantes, hover |
| `xl` | `0 25px 50px -12px rgba(0,0,0,.3)` | Item ativo do carrossel |
| `primary` | `0 4px 7.5px rgba(0,43,91,.2)` | Botão primário |

**Layout** — largura máxima 1200px, gutter 64px (16px no mobile), header 80px.
Alturas de controle: 32 / 40 / 48px.

**Movimento e foco — [EXTENSÃO]** (o Figma é estático): durações 120 / 200 /
320ms, `ease-standard` `cubic-bezier(.2,0,0,1)`, anel de foco de 3px em
`rgba(0,43,91,.32)`. Tudo respeita `prefers-reduced-motion` — exceto a rotação
do spinner, porque um indicador de carregamento parado comunica "travou".

---

## Primitivos

| Componente | Variações | Notas |
| --- | --- | --- |
| `Button` | `primary` · `secondary` · `ghost` · `danger`; `sm/md/lg`; `rounded/pill`; `loading`, `fullWidth`, ícones | `type="button"` por padrão; no `loading` mantém o rótulo e marca `aria-busy` |
| `Input` | `md/lg`; label, hint, error, required, adornos, `hideLabel` | Rótulo obrigatório; erro substitui o hint e é anunciado por `role="alert"` |
| `Card` | `elevated` · `outlined` · `flat`; padding `none/sm/md/lg`; `as` | `interactive` só quando o card for realmente clicável |
| `Badge` | `primary` · `neutral` · `success` · `danger` · `warning`; `uppercase` | |
| `Text` | `caption/bodySm/body/titleSm`; tom, peso, `as` | |
| `Heading` | `level` 1–6 × `size` display/displaySm/title/titleSm | Nível semântico separado do tamanho visual, de propósito |
| `Stack` | direção, `gap` (só tokens), align, justify, wrap, `as` | Impede `display:flex; gap:13px` espalhado |
| `Divider` | horizontal / vertical | `role="separator"` |
| `StepMarker` | `idle` · `active` · `complete` | Etapas do checkout; texto acessível carrega número e estado |
| `Seat` | `available` · `selected` · `occupied` · `vip` | `button` real, `aria-pressed`; ocupado nasce desabilitado |

`Seat` é a única concessão de vocabulário de domínio dentro do design system —
e limitada a fileira/número/estado, que é o vocabulário do próprio mapa de
assentos do Figma, não regra de negócio.

---

## Onde ver

```bash
npm run dev
```

A vitrine em `src/app/showcase/` renderiza cores, tipografia, espaçamento e
todos os primitivos. É andaime temporário: sai quando a navegação real entrar,
ou vira Storybook.
