# Próximos passos

Fila de trabalho. Cada item deve ser específico o bastante para alguém que
nunca viu o projeto começar sem perguntar nada.

Concluído nesta sessão: `- [x]` · Pendente: `- [ ]`

---

## Concluído — 2026-08-14 (publicação na Vercel)

- [x] `VITE_API_URL` tolera barra final (antes, 404 em toda requisição)
- [x] `vercel.json` com rewrite para roteamento do lado do cliente
- [x] `.env.example` do front-end
- [x] Seção "Publicar" no README, com o aviso de CORS

### Surgiu

- [ ] Depois do deploy na Vercel, ajustar `CORS_ORIGINS` e `APP_BASE_URL` no
      back-end para a URL gerada. Enquanto não for feito, o site sobe e
      nenhuma requisição passa.

---

## Concluído — 2026-08-14 (READMEs e descrição vazia)

- [x] README do front-end e do back-end com seção "O que está pronto"
- [x] Removidas as afirmações falsas de "nada implementado" nos dois READMEs
- [x] Contagem de testes e inventário de primitivos corrigidos
- [x] "Sem descrição disponível." no lugar da seção sumindo

### Surgiu

- [ ] Nenhum dos 30 eventos do catálogo tem descrição — a Ticketmaster não
      devolve `info` nem `pleaseNote` no Brasil. Avaliar se vale enriquecer a
      seed com um texto próprio por evento, ou assumir o aviso.

---

## Concluído — 2026-08-14 (compra em evento de pista)

- [x] `Alert` no design system, com tons info/warning/danger/success
- [x] Grade ilustrativa de pista com aviso em laranja sobre lugar não marcado
- [x] Compra de pista funcionando ponta a ponta, enviando `quantity`
- [x] Resumo da reserva sem "Fileira , Assento " em ingresso sem lugar
- [x] Correção do acúmulo de cliques (`onAdd`/`onRemove` em vez de total)

### Surgiu

- [ ] A grade desenha um botão por ingresso do lote (400 num evento grande).
      Avaliar um seletor de quantidade com prévia resumida, mantendo o aviso.
- [ ] `PROTECTION_UNIT_PRICE` em `CheckoutPage.tsx` duplica
      `CHECKOUT_FEES.PROTECTION_FEE_PER_TICKET` do back-end. Se o back-end
      mudar, a tela mostra outro valor — expor via API.
- [ ] Primeiro teste de feature entrou em `src/features/booking`. Definir se a
      cobertura mínima passa a valer também fora do design system.

---

## Concluído — 2026-08-12 (fundação)

- [x] Subir React + Vite + TypeScript em `viapass-frontend/`
- [x] Extrair os design tokens dos seis nós do Figma
- [x] Implementar os primitivos do design system com CSS Modules
- [x] Configurar Vitest + Testing Library com piso de cobertura
- [x] Escrever os testes unitários dos primitivos
- [x] Escrever as suítes de guarda de IA
- [x] Escrever `CLAUDE.md` e as rules em `docs/rules/`

## Concluído — 2026-08-13 (aplicação)

Este arquivo estava descrevendo o projeto do primeiro dia: listava como
pendente o roteador, o cliente HTTP, a autenticação e **todas** as telas, que já
existem há várias sessões. Quem o lesse refaria trabalho pronto. Corrigido
abaixo.

### Fundação

- [x] `react-router-dom` com rotas públicas, protegidas e guarda por papel
- [x] `src/shared/api/httpClient.ts` com base URL por ambiente, token e
      normalização de erro
- [x] `src/shared/auth` — contexto de sessão, refresh e os três papéis
- [x] `src/shared/query` — cache com `useSyncExternalStore`, semeadura,
      *stale-while-revalidate* e invalidação por prefixo
- [x] `src/shared/api/domain/` — acesso a dados de evento, pedido e ingresso
      num só lugar, com guardrail proibindo import entre features

### Primitivos entregues

`Badge` · `Button` · `Card` · `Divider` · `DropdownMenu` · `Heading` · `Icon` ·
`Input` · `Modal` · `Pagination` · `Seat` · `Skeleton` · `Stack` ·
`StepMarker` · `Text`

### Telas entregues

- [x] **Home** — carrossel de três posições, busca, filtros e paginação
- [x] **Detalhes do evento** — abre do cache semeado pela listagem
- [x] **Seleção de assentos** — mapa, resumo e reserva com trava anti-*overselling*
- [x] **Checkout** em três etapas, com confirmação **e recusa** do pagamento
- [x] **Meus ingressos** — expansor por evento com o QR de cada ingresso
- [x] **Histórico de compras** — auditoria dos pedidos
- [x] **Eventos favoritados** — grade compacta com confirmação ao descurtir
- [x] **Portaria** — câmera via `BarcodeDetector`, digitação manual e os quatro
      retornos; ingresso validado não reescaneia
- [x] **Meus eventos** (organizador) — grade paginada, criar, editar e ocupação
- [x] **Cadastro** com escolha de visão (cliente, organizador, portaria)

## Concluído — 2026-08-14 (ajustes)

- [x] Corrigir encolhimento ("shrink-wrapping") do grid na Home ao ter 1 resultado
- [x] Adicionar botão de fechar nos modais globais
- [x] Melhorar fluxos de recarregamento no login (mesma página) e logout (home)
- [x] Adicionar atalhos visíveis no topo para papéis específicos (organizador e portaria)

---

## 1 — Primitivos que ainda faltam

Nenhum bloqueia tela existente; todos substituiriam solução local por peça do
design system.

- [ ] `Toast` — hoje o feedback assíncrono é texto na própria tela. Usa
      `--vp-z-toast`, que já existe em `tokens.css`
- [ ] `EmptyState` — cada grade escreve o próprio vazio; três variações já
      divergem no espaçamento
- [ ] `Select` — os filtros da home e o parcelamento usam `<select>` nativo
      estilizado por CSS Module local
- [ ] `Tooltip` — os ícones de informação do resumo do pedido (nó 2:641) ficaram
      sem explicação

## 2 — Qualidade

- [ ] Testes de integração por fluxo (reserva ponta a ponta com API mockada) —
      hoje a cobertura é de unidade e de guardrail
- [ ] E2E do caminho crítico: buscar → reservar → pagar → validar na portaria
- [ ] Auditoria de acessibilidade com `axe` dentro da suíte
- [ ] Orçamento de performance (LCP na home, tamanho do bundle)
- [ ] Cobrir a densidade `compact` do `EventCard` — hoje ela é só CSS, e a regra
      do projeto proíbe testar CSS. Se virar comportamento (ex.: não renderizar
      a descrição em vez de escondê-la), passa a ser testável

## 3 — Entrega

- [ ] `README` na raiz explicando front + back juntos — hoje cada projeto tem o
      seu e não há porta de entrada única
- [ ] Docker Compose subindo front, back e banco. O back já tem o seu em
      `viapass-backend/docker-compose.yml`; falta o front e um compose de raiz
- [ ] Deploy na Vercel *(vale 1 ponto na nota do desafio)*
- [ ] Manter `docs/USO-DE-IA.md` atualizado até a entrega

---

## Riscos e dúvidas em aberto

| # | Assunto | Situação |
| --- | --- | --- |
| 1 | **Cores de feedback** — sucesso, erro e aviso foram derivadas, não vieram do Figma. A portaria depende delas para os quatro retornos. | Em uso; ainda sem validação de design |
| 2 | **Telas sem design** — meus ingressos, portaria, painel do organizador, favoritos e cadastro não existem no Figma. | Construídas a partir dos tokens; podem divergir do que o designer faria |
| 3 | **Mapa de assentos no mobile** — o layout responde a partir de 1024px, mas **não há zoom nem *pan***. Numa planta grande em tela pequena, os assentos ficam pequenos demais para o toque. | Aberto — é o problema mais difícil que sobrou |
| 4 | **Favoritos só no navegador** — `localStorage`, sem sincronizar entre dispositivos. Decisão consciente: favoritar não afeta estoque nem pedido. | Fechado por ora; vira trabalho se o requisito mudar |
| 5 | **Leitura de QR pela câmera** — exige HTTPS e permissão do navegador. | Resolvido com o *fallback* de digitação manual |
| 6 | **Pagamento fictício** — o gateway é simulado por número de cartão, por requisito do desafio. | Intencional; documentado no README |
