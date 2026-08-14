# Progresso

Histórico do que foi feito, em ordem cronológica inversa. Toda entrega
acrescenta uma entrada aqui — a regra está em
[`rules/05-fluxo-de-trabalho.md`](rules/05-fluxo-de-trabalho.md).

---

## Estado Atual

> Seção de leitura rápida. A IA lê SÓ isto no início da sessão.
> O histórico completo está abaixo para consulta quando necessário.

- **Stack**: React 19 + Vite 8 + TypeScript 6
- **Design system**: 16 primitivos (Alert, Badge, Button, Card, Divider, DropdownMenu, Heading, Icon, Input, Modal, Pagination, Seat, Skeleton, Stack, StepMarker, Text) com CSS Modules
- **Tokens**: extraídos do Figma, fonte única em `tokens.css`. Extensões marcadas com `[EXTENSÃO]`.
- **Testes**: 318 no total (unitários + 4 guardrails de IA). Cobertura DS: 90%+ linhas, 85%+ branches.
- **Telas**: home, detalhe, assentos, checkout, meus ingressos, histórico, favoritos, meus eventos, portaria, cadastro.
- **Papéis**: menu e rotas por `role` — cliente, organizador e portaria. O cadastro escolhe o papel.
- **Rotas protegidas**: `/eventos/:id/assentos`, `/checkout/:orderId`, `/meus-pedidos` via `RequireAuth`.
- **Cache**: `src/shared/query` — store próprio com `useSyncExternalStore`. Listagem semeia o detalhe.
- **Dados de domínio**: `src/shared/api/domain/` (events, orders, tickets). Feature não importa feature — guardrail reprova.
- **Verificação**: `npm run verify` passando (front 318, back 153).

---

## 2026-08-14 — Preparo para publicação na Vercel

### Feito

- `VITE_API_URL` normalizada: barra final deixou de quebrar a aplicação.
- `vercel.json` com rewrite para `index.html`.
- `.env.example` documentando a única variável do front-end.
- Seção **Publicar** no README.

### Decisões

**Barra final na URL da API não pode derrubar o site.** As rotas começam com
`/api`, então `https://host/` produzia `https://host//api/events` — e o
back-end responde 404 nesse caminho, verificado contra a API publicada. Como o
valor é colado à mão em painel de hospedagem, a barra sobra com frequência: um
caractere invisível derrubaria tudo. O valor passou a ser normalizado no
módulo, em vez de depender de quem configura lembrar.

**Rewrite para `index.html`.** O roteamento é do lado do cliente; sem a regra,
abrir `/eventos/:id` direto pela barra de endereço devolve 404, porque não
existe arquivo nesse caminho. Só a navegação interna funcionaria.

### Verificação

`npm run verify` — 328 testes (eram 318). Build de produção gerado com
`VITE_API_URL` terminando em barra, confirmando que a normalização acontece em
execução. Back-end publicado conferido: `/api/health` responde 200 com banco
conectado e o catálogo devolve os 30 eventos.

---

## 2026-08-14 — READMEs alinhados ao estado real e descrição vazia

### Feito

- README do front-end e do back-end com seção **"O que está pronto"**, ligando
  cada requisito do desafio à tela ou ao módulo que o atende.
- `EventDescription` passou a exibir "Sem descrição disponível." no lugar de
  sumir com a seção.

### Decisões

**Os dois READMEs descreviam um projeto que não existe mais.** Estavam
congelados na fase de fundação e afirmavam o contrário do que foi entregue: o
do front-end dizia "nenhuma tela de produto implementada" e "sem integração com
back-end"; o do back-end, "nenhum módulo de negócio foi implementado" e "a
única rota funcional é `GET /api/health`". Quem lesse concluiria que quase nada
foi feito. Os números também estavam parados — 178 e 45 testes, contra 318 e
153 reais.

**Requisito → onde vive.** As duas seções novas são tabelas que apontam cada
item do PDF do desafio para a rota ou o módulo correspondente, em vez de
descrever capacidades soltas. O avaliador confere sem caçar no código.

**Seção de descrição em vez de nada.** Devolver `null` deixava a coluna
esquerda vazia ao lado do card de compra — a grade tem duas colunas e a célula
continuava ocupando espaço. O buraco parecia falha de carregamento. O caso não
é raro: **nenhum** dos 30 eventos do catálogo tem descrição, porque a
Ticketmaster não devolve `info` nem `pleaseNote` no catálogo brasileiro.

### Verificação

`npm run verify` — 318 testes (eram 312). Conferido no navegador em evento sem
descrição, e que evento com texto segue com dobra e "Ler mais".

---

## 2026-08-14 — Compra em evento de pista

A tela de assentos barrava evento por quantidade com um aviso de "ainda não
implementada": o cliente chegava até ali e não tinha como comprar. Agora compra.

### Feito

- `Alert` no design system — aviso em bloco, com tons info/warning/danger/success.
- `GeneralAdmissionMap` — grade ilustrativa para pista, com o aviso em laranja.
- `SeatSelectionPage` passou a atender os dois tipos de evento.
- `ReservationSummary` deixou de escrever "Fileira , Assento " em pista.

### Decisões

**A grade é ilustrativa e o aviso diz isso.** Em pista não existe lugar
marcado: o back-end guarda N ingressos idênticos e entrega qualquer um livre
(`reserveAnySeats`), e por isso o endpoint de mapa devolve só a contagem. A
grade aparece porque comunica lotação melhor que um número solto — dá para ver
quanto já saiu — mas o aviso em laranja, acima dela, diz que as posições não
representam o lugar real e que a compra é por setor e quantidade.

**Clique vira quantidade, não posição.** O pedido de pista viaja como
`quantity`; nenhum id da grade chega ao servidor. Mandar ids escolhidos seria
encenação, já que a reserva de pista ignora posição.

**`onAdd`/`onRemove` em vez de `onChange(total)`.** A primeira versão devolvia
`selectedCount + 1`, valor lido na renderização atual: três cliques antes do
React re-renderizar calculavam todos a partir do mesmo número, e a seleção
terminava em 1 em vez de 3. Apareceu ao testar no navegador. Com a soma do lado
de quem guarda o estado, o problema deixa de existir.

**Rótulo acessível com o número da posição.** Sem ele, centenas de botões
ficariam com o mesmo nome e a grade seria impossível de percorrer no teclado ou
no leitor de tela. O texto diz "posição ilustrativa" para o número não sugerir
lugar marcado.

### Ficou de fora

- A grade desenha uma posição por ingresso do lote — 400 botões num evento
  grande. Funciona, mas um seletor de quantidade com prévia resumida seria mais
  leve; fica registrado em NEXT-STEPS.
- `PROTECTION_UNIT_PRICE` continua duplicando a constante do back-end.

### Verificação

`npm run verify` — lint, tipos e 312 testes (eram 293). Fluxo real conferido no
navegador: pedido criado com 6 ingressos de pista, R$ 726,00, capacidade do
evento caindo de 320 para 314. Evento com mapa de assentos segue mostrando
fileira e assento reais.

---

## 2026-08-14 — Correções de Layout, Modais e Fluxos de Navegação

### Feito

- **Layout e espaçamentos**: Corrigido o bug do "shrink-wrapping" (encolhimento do flex) no `EventGrid` que causava distorção do espaçamento lateral da seção "Encontre mais eventos" quando a filtragem resultava em apenas 1 card. Agora, o `EventGrid` ocupa sempre a largura total e preserva o alinhamento esquerdo mesmo com 1 resultado.
- **Botão fechar em Modais**: Adicionado o botão padrão de 'X' superior direito no componente `Modal` utilizando o design system.
- **Fluxos de login e logout**:
  - O modal de login agora faz `window.location.reload()` ao completar autenticação, mantendo o usuário na mesma página em que estava.
  - O logout foi atualizado para deslogar e forçar navegação (`window.location.href = '/'`), retornando à Home limpa.
  - Na tela de evento, clicar em "Comprar ingresso" deslogado agora apenas levanta o modal de login sobrepondo a própria tela de evento, sem redirecionar indevidamente a rota por debaixo dos panos.
- **Atalhos no Cabeçalho**:
  - Exibição condicional de link extra direto no `Header`: "Validar ingressos" para usuários de portaria e "Meus eventos" para organizadores, antes do menu dropdown de perfil.
- **Upload de Imagem**:
  - O organizador agora pode anexar imagens ao criar/editar eventos.
  - Implementada infraestrutura de storage local em `public/uploads` no backend, rota `POST /api/upload/image` e persistência via entidade `EventImage`.
  - Frontend usa FormData para envios multipart, com exibição de capa preview 16:9 no `EventFormModal`.
  - Atualizada suíte de contrato de APIs e matriz de acessos para comportar a nova rota sob controle de perfil organizador.

### Verificação

```
frontend  22 arquivos, 287 testes — passou (lint, tipos e suíte via `npm run verify`)
backend   13 suítes,  146 testes — passou (lint, tipos e suíte via `npm run verify`)
```

---

## 2026-08-13 — Dívida de arquitetura, banner, filtros, favoritos e cadastro por papel

### Feito

- **Dívida quitada**: 14 imports cruzados entre features movidos para
  `src/shared/api/domain/` (events, orders, tickets). `EventCard` e `EventGrid`
  subiram para `shared/components`. Três testes novos em
  `architecture.test.ts` reprovam a reincidência.
- **Banner da home** refeito em três posições: o central em `scale(1)` com
  sombra profunda, os vizinhos atrás em `scale(0.82)`. **Sem opacidade** — o
  recuo vem de escala, `brightness` e ordem de empilhamento.
- **Limpar filtros**: faixa de filtro ativo com chips do que está aplicado,
  contagem de resultados e saída no mesmo lugar.
- **Filtro de local vindo do banco**: `GET /api/events/locations` agrupa por
  cidade/UF entre eventos publicados e devolve a contagem. Antes eram dois
  `<option>` escritos à mão.
- **Favoritos**: `useFavorites` como store externo, `/favoritos` com grade
  compacta de capa quadrada e modal de confirmação ao descurtir.
- **Cadastro por papel**: `/cadastro` pede a visão e redireciona para a tela
  inicial dela.
- README reescrito com **um usuário padrão por visão**.

### Decisões

- **Densidade viaja por prop, não por CSS de fora.** A grade compacta precisava
  de capa quadrada e sem descrição, mas CSS Module não alcança a classe de
  outro componente. Em vez de `:global` (que fura o isolamento), `EventGrid`
  passa `density` ao `EventCard` e cada um estiliza o que é seu.
- **Favoritos no navegador, não no back-end.** Favoritar não afeta estoque,
  preço nem pedido; uma tabela e um endpoint para isso seriam custo sem
  contrapartida. Está isolado num módulo — se o requisito virar "sincronizar
  entre dispositivos", troca-se o módulo e quem consome não muda.
- **Descurtir na tela de favoritos pede confirmação; na home, não.** Só na
  primeira o item some da tela, e ação que faz conteúdo desaparecer precisa de
  uma pergunta antes.
- **`snapshot` memoizado no store.** `useSyncExternalStore` compara com
  `Object.is`: devolver um `Set` novo a cada chamada põe o React em loop
  infinito de render. O erro apareceu na primeira execução.
- **`/locations` registrado antes de `/:id`.** Express casa na ordem; invertido,
  `locations` viraria um id.
- **`perspective` removida do palco do carrossel.** Não havia nenhum
  `translateZ`, então era declaração morta com um comentário que prometia 3D.

### Erros cometidos e como foram corrigidos

- **Guardrail de arquitetura escrito largo demais.** A primeira regex acusou um
  import legítimo dentro da mesma feature (`gate/components/…` → `gate/api`).
  Reescrita para resolver o caminho real com `dirname`/`relative`/`sep` em vez
  de casar texto. O guardrail não foi afrouxado para o código passar.
- **Diagnóstico do banner feito em cima de medição errada.** Li o
  `getComputedStyle` das lâminas no meio da transição e conclui que o CSS
  estava invertido — cheguei a suspeitar do `@media`. O que denunciou o engano
  foi o `z-index` estar certo: ele é a única propriedade daquele conjunto que
  **não** está no `transition`. Medindo com as transições zeradas, o CSS estava
  correto desde o início. Lição: ao medir estilo animado, desligue a animação
  antes de acusar o código.
- **Comentário prometendo o que o código não fazia.** `EventGrid.module.css`
  dizia "no card quadrado dos favoritos a descrição sai", mas a regra só valia
  para o esqueleto — o card real continuava alto e com descrição. Corrigido de
  verdade, não só no texto.

### Verificação

```
frontend  22 arquivos, 287 testes — passou (lint, tipos e suíte)
backend   13 suítes, 146 testes — passou (lint, tipos e suíte)
```

No navegador, em 1280px: banner medido com transições desligadas (central
`scale(1)` sem filtro; laterais `scale(0.82)`, `brightness(0.72)`, **opacidade
1** nas três); filtro por São Paulo devolvendo 1 evento com `city` na query e
limpando de volta para 3; favoritar dois eventos → `/favoritos` → descurtir →
modal → some da lista, com **Cancelar** preservando; cadastro de organizador
criado e redirecionado para `/meus-eventos`.

### Fora de escopo

- Sincronizar favoritos entre dispositivos (ver decisão acima).
- Zoom e *pan* no mapa de assentos em telas pequenas — segue aberto em
  `NEXT-STEPS.md`.

---

## 2026-08-13 — Organizador, portaria e reorganização das telas do cliente

### Feito

- **Organizador** (`/meus-eventos`): grid de 4 com paginação, modal de criar e
  editar evento, modal de ocupação com o mapa completo.
- **Portaria** (`/portaria`): seleção do evento, leitura de QR pela câmera e
  digitação manual, com os quatro vereditos.
- **Cliente**: `/meus-ingressos` (novo) agrupa ingressos por evento em expander
  com QR de cada um; a antiga listagem virou `/historico-de-compras`.
- Menu do perfil passa a variar por papel.
- `Pagination` e mais 8 ícones promovidos ao design system.

### Decisões

**Leitura de QR pela API nativa `BarcodeDetector`, sem biblioteca.** As
bibliotecas de decodificação em JavaScript custam de 200KB a 600KB, e a
portaria opera num celular em rede de evento. Onde a API não existe (Safari,
Firefox), a tela cai para a digitação manual — que é requisito do desafio de
qualquer forma, e é o que salva a operação quando a câmera falha.

**Trava contra leitura dupla.** A câmera dispara a cada 400ms. Sem a trava de
requisição em voo, dois frames com o mesmo QR enviariam duas validações, e a
segunda voltaria `already_used` — a portaria veria "já utilizado" num ingresso
que ela mesma acabou de aceitar. Também há memória do último código lido, para
o QR parado na frente da câmera não disparar em rajada.

**O veredito para a câmera.** Continuar lendo enquanto a portaria confere o
resultado só gera ruído; a leitura recomeça no "Ler próximo ingresso".

**QR buscado sob demanda, ao expandir o evento.** Cada QR é um PNG gerado no
servidor; trazer os de dez ingressos numa lista que talvez nem seja aberta é
tráfego jogado fora. O cache garante que reabrir não repita a chamada.

**Ingresso usado aparece esmaecido com tarja, não sumido.** Esconder faria o
cliente achar que perdeu o ingresso — e a portaria recusa de qualquer forma.

**Criar e publicar em sequência.** Um evento em rascunho não tem pool de
ingressos e é invisível para o cliente. Deixar a publicação como segundo passo
manual faria o organizador criar o evento e não entender por que ninguém o
encontra.

**Campos travados após a publicação.** Capacidade, preço e mapa somem do
formulário quando o evento já saiu do rascunho. O back-end recusa de qualquer
forma; a interface nem oferece, para o erro não chegar como surpresa.

**Cores distintas para os quatro vereditos.** Verde só para `valid`. "Já
utilizado" e "evento errado" ficam em âmbar, não em vermelho: não são fraude
necessariamente, e misturá-los com "inválido" faria a portaria tratar um erro
honesto como tentativa de golpe.

### Guardrails que acusaram

Usei `640px` como breakpoint em duas telas — fora da escala documentada
(480/768/1024/1280). Troquei por `768px` em vez de acrescentar um breakpoint:
escala que cresce por conveniência de uma tela deixa de ser escala.

### Débito conhecido

`organizer`, `booking` e `gate` importam módulos de query de `features/events`.
A regra do `CLAUDE.md` diz que features não se importam entre si — o correto
seria mover essas queries para `shared/api/`. É débito pré-existente que esta
entrega ampliou, e nenhum guardrail cobre a regra hoje. Registrado em
`NEXT-STEPS.md`.

### Fora de escopo

- **Eventos favoritados** — item do menu sem tela por trás.
- **Excluir evento** — o back-end suporta apenas rascunho sem ingressos;
  a interface só oferece cancelar via API, ainda sem botão.
- **Testes de componente das telas novas** — verificadas no navegador.

### Verificação

Percorrido no navegador, com os três papéis:

```
ORGANIZADOR
  /meus-eventos            → 3 eventos, badges Rascunho/À venda, 3 ações por card
  criar evento (modal)     → capacidade calculada 24 (3 fileiras × 8)
                             criado, publicado e grid atualizado 3 → 4
  modal de ocupação        → 84 assentos, todos não-clicáveis

PORTARIA
  /portaria                → exige escolher o evento antes de liberar a leitura
  1ª leitura VP-DG3ZB-QHVU → "Liberado", com portador, assento e evento
  2ª leitura do mesmo      → "Já utilizado"          ← não reescaneável ✓
  código inexistente       → "Inválido"

CLIENTE
  /meus-ingressos          → 1 evento, 10 ingressos, 10 QR em data URI
                             primeiro grupo aberto, demais fechados
                             8 "Válido" + 2 "Utilizado" (badge + tarja)
  /historico-de-compras    → 6 pedidos com decomposição de taxas

RESPONSIVIDADE (sem rolagem horizontal em nenhuma)
  375px  → grid 1 coluna
  1280px → grid 4 colunas
```

```
frontend: lint ✓  tipos ✓  284 testes ✓
backend:  lint ✓  tipos ✓  146 testes ✓
```

---

## 2026-08-13 — Seleção de assentos, checkout e meus pedidos

### Feito

- `RequireAuth`: guarda rota, espera a sessão resolver, abre o modal de login e
  preserva o destino pretendido.
- **Seleção de assentos** (Figma 1:334): mapa com palco, setores, fileiras,
  zoom, legenda e resumo lateral da reserva.
- **Checkout em 3 etapas** (Figma 2:641): recebimento, proteção e pagamento,
  em acordeão, com resumo do pedido fiel ao design.
- **Meus pedidos**, com destaque do pedido recém-pago e link para concluir
  pagamentos pendentes.
- Back-end: taxa de serviço (10%) e proteção (R$ 15/ingresso), com migration,
  CHECK garantindo `total = subtotal + taxas` e cálculo em centavos.

### Decisões

**A reserva acontece na seleção de assentos, não no fim do checkout.** Segurar
os lugares só depois do formulário preenchido faria o cliente digitar tudo para
descobrir no último clique que perdeu o assento. Como efeito, o pedido já
existe quando o checkout abre — as etapas só coletam o que falta.

**A proteção é decidida na etapa 2, então o pagamento recalcula.** O pedido
nasce sem proteção; `POST /orders/:id/pay` aceita `protection` e refaz as
contas antes de cobrar. A alternativa — um endpoint de atualização de pedido —
seria mais superfície de API para o mesmo efeito.

**Nenhuma opção de proteção vem marcada.** Opcional pago pré-selecionado é
venda casada. O botão de continuar fica desabilitado até haver escolha
explícita, inclusive a de recusar — e a recusa é escrita por extenso, porque a
consequência ("não terei reembolso") é a informação que importa.

**Dinheiro calculado em centavos, como inteiro.** `0.1 + 0.2` em ponto
flutuante dá `0.30000000000000004`; com o CHECK exigindo que o total bata com a
soma das partes, esse resto derrubaria o INSERT.

**Taxas em colunas próprias, não só o total.** Recalcular a decomposição a
partir do total é impossível quando a alíquota mudar, e um pedido antigo
precisa continuar mostrando o que foi cobrado naquele dia.

**Zoom altera o tamanho do assento, não `transform: scale`.** Escalar o
container desalinha o alvo de clique do que se vê e borra o texto.

### Fora de escopo

- **Eventos de pista** (`general_admission`): a tela avisa e oferece voltar. O
  fluxo é por quantidade, não por assento — é outra interface.
- **Etapas 1 e 2 não são persistidas**: só o pagamento fala com o servidor.
  Salvar rascunho exigiria endpoints que não mudam o resultado.
- **Testes de componente das telas novas**: a lógica de preço tem cobertura no
  back-end; as telas foram verificadas no navegador.

### Verificação

Fluxo inteiro percorrido no navegador, autenticado como `cliente1@viapass.com`:

```
/eventos/:id/assentos sem login  → redireciona e abre o modal ✓
mapa                             → 84 assentos, 82 livres, 2 ocupados
                                   setores Plateia A/B e Mezanino, legenda ok
seleção de 2 assentos            → resumo R$ 180,00
Prosseguir                       → POST /orders → /checkout/:id
etapa 1                          → pré-preenchida com o usuário logado
etapa 2 sem escolha              → "Continuar" desabilitado ✓
etapa 2 com proteção             → resumo passa a R$ 228,00 (180 + 18 + 30)
cartão final 0000                → 422 "Cartão recusado pelo emissor",
                                   permanece no checkout ✓
cartão válido                    → /meus-pedidos?destaque=<id>, pedido PAGO
menu do perfil → Meus pedidos    → /meus-pedidos ✓
```

```
frontend: lint ✓  tipos ✓  265 testes ✓
backend:  lint ✓  tipos ✓  146 testes ✓
```

---

## 2026-08-13 — Tela de detalhe do evento e camada de cache

### Feito

- `src/shared/query`: cache de requisições com dedupe, stale-while-revalidate,
  invalidação por prefixo e priming (`seed`). 30 testes.
- `src/shared/format`: formatação de data, moeda, faixa de preço e parcelas.
  20 testes. Substitui o `formatDate` que vivia dentro do `EventCard`.
- Primitivo `Icon` no design system, com 9 glifos. Remove os SVGs inline
  duplicados no `EventCard`.
- Tela `/eventos/:id` com hero, descrição dobrável, card de compra fixo e
  lista de setores.
- Home migrada para o cache; `EventCard` virou `Link`.
- Backend: `GET /events/:id` passou a devolver `priceRange` e `sectors`.

### Decisões

**Cache próprio em vez de TanStack Query.** O projeto precisava de três
comportamentos — dedupe, stale-while-revalidate e priming a partir da lista.
São ~180 linhas legíveis, contra uma dependência a configurar e explicar. Numa
aplicação com dezenas de telas a conta se inverte e o TanStack passa a valer;
está registrado como decisão de escala, não como preferência.

**`useSyncExternalStore`, não `useState` + `useEffect`.** É a API oficial do
React para store externo. A versão com `useState` parece equivalente e não é:
sob renderização concorrente o componente pode ler um valor já desatualizado
entre o render e o efeito (*tearing*).

**A listagem semeia o detalhe.** `fetchEventList` grava cada item no cache do
detalhe correspondente com `isPlaceholder: true`. Clicar num card abre a página
**com conteúdo** — título, data, local e imagem já estão lá — e o restante
chega numa revalidação em segundo plano. É o equivalente a um resolver de rota
do Angular, sem bloquear a transição.

**Placeholder nunca conta como fresco.** Um dado semeado tem `updatedAt: 0`, o
que garante a busca do detalhe completo mesmo dentro da janela de frescura. E o
`seed` recusa rebaixar um dado completo já buscado.

**Falha de revalidação não apaga a tela.** Se a busca em segundo plano falha, o
dado anterior permanece e o erro fica disponível em `state.error`. Trocar
conteúdo legível por mensagem de erro por causa de uma falha de rede transitória
é pior que manter o dado velho.

**`priceRange` e `sectors` no back-end, não calculados no front.** A
disponibilidade por setor sai de um `GROUP BY` em `tickets` — a fonte de
verdade. O front não tem como calcular isso, e derivar do `seatMapConfig`
mostraria lugares já vendidos como disponíveis.

### Guardrails que acusaram durante a implementação

Quatro valores mágicos meus, todos no `EventHero.module.css`: três `rgba()` e
um `blur(24px)`. Viraram os tokens `--vp-gradient-hero-scrim`,
`--vp-color-overlay-tint` e `--vp-blur-backdrop`, marcados `[EXTENSÃO]`.
Nenhuma regra foi afrouxada.

### Fora de escopo

- **Seleção de assentos** — clicar no setor apenas registra a escolha. É a
  próxima tela.
- **Testes de componente da tela nova** — o cache e os formatadores têm
  cobertura; os componentes visuais foram verificados no navegador.

### Verificação

```
npm run verify   → lint ✓  tipos ✓  265 testes ✓
```

Medição real de requisições no navegador, navegando home ↔ detalhe:

```
1. home → detalhe (1ª vez)   → 1 chamada (detalhe completo, em 2º plano)
                                título já na tela, vindo do cache semeado
2. detalhe → home            → 0 chamadas
3. home → detalhe            → 0 chamadas
4. detalhe → home            → 0 chamadas
```

Tokens conferidos no DOM: hero `rgb(0,43,91)`, título Inter 48px branco, botão
de compra navy ocupando a coluna de 352px, setores com borda `#e2e2e5` e raio
8px.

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
