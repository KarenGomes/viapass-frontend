# ViaPass — Front-End

Front-end da plataforma de eventos e ingressos ViaPass (Desafio Elite Dev).

> **Estado atual:** todas as telas do desafio estão implementadas e integradas
> ao back-end. 10 rotas, 3 papéis de usuário, 312 testes passando.

---

## O que está pronto

Cada requisito de front-end do desafio e a tela que o atende.

| Requisito do desafio | Situação | Rota |
| --- | --- | --- |
| Navegação e busca de eventos, com data, local e preço | ✅ | `/` — carrossel, filtro por cidade e data, paginação |
| Criação e gerenciamento de eventos pelo organizador | ✅ | `/meus-eventos` — criar, editar, publicar, conferir ocupação |
| Reserva com mapa de assentos (cinema, teatro) | ✅ | `/eventos/:id/assentos` — mapa com setores, fileiras e zoom |
| Reserva por quantidade (pista) | ✅ | mesma rota — grade ilustrativa com aviso de lugar não marcado |
| Pagamento simulado, com confirmação **e** recusa | ✅ | `/checkout/:orderId` — 3 etapas; cartão final `0000` recusa |
| "Meus ingressos" com o código em QR | ✅ | `/meus-ingressos` |
| Portaria com retorno claro | ✅ | `/portaria` — válido, inválido, já utilizado, evento errado |
| Leitura do QR pela câmera, com digitação manual | ✅ | `/portaria` |

O desafio pedia mapa de assentos **ou** quantidade; os dois estão implementados.

Telas além do pedido: `/favoritos`, `/historico-de-compras` e `/cadastro` com
escolha de papel.

---

## Como rodar

Requisitos: Node 20+ (desenvolvido com 22.14) e npm 10+.

**O back-end precisa estar no ar**, senão a aplicação sobe sem dados. Ele já
aplica as migrations e popula o banco sozinho na subida:

```bash
cd ../viapass-backend && docker compose up -d
```

Depois:

```bash
npm install
npm run dev
```

Abre em `http://localhost:5173`.

---

## Publicar (Vercel)

**Uma variável de ambiente**, definida em Settings → Environment Variables:

```
VITE_API_URL = https://viapass-backend.onrender.com
```

Dois pontos que custam caro se passarem despercebidos:

**Vite lê `VITE_*` no build, não em execução.** Mudar o valor não afeta o site
já publicado — é preciso um novo deploy. Defina antes do primeiro build.

**O back-end precisa liberar a URL da Vercel.** Depois do primeiro deploy,
volte no serviço do back-end e ajuste `CORS_ORIGINS` e `APP_BASE_URL` para o
endereço que a Vercel gerou. Sem isso o site carrega e nenhuma requisição
passa — o erro aparece só no console do navegador.

O `vercel.json` na raiz já cuida do roteamento: sem ele, abrir
`/eventos/algum-id` direto pela barra de endereço devolveria 404, porque o
roteamento é do lado do cliente.

---

## Usuários padrão — um por visão

A aplicação tem três visões, e o seed do back-end (`npm run seed`) já cria um
usuário pronto para cada uma. Todos entram pela **mesma** tela de login; o que
muda é o menu do perfil e as rotas liberadas.

| Visão | E-mail | Senha | O que abre |
| --- | --- | --- | --- |
| **Cliente** | `cliente1@viapass.com` | `Client1@2026!` | Comprar ingressos, Meus ingressos (com QR), Eventos favoritados, Histórico de compras |
| **Organizador** | `organizador@viapass.com` | `Org@2026!` | Meus eventos — criar, editar, ver ocupação |
| **Portaria** | `portaria@viapass.com` | `Gate@2026!` | Validar ingressos por câmera ou digitação |

Há ainda um segundo cliente, `cliente2@viapass.com` / `Client2@2026!`, útil para
ver dois compradores disputando os mesmos assentos.

> As senhas ficam em texto claro aqui de propósito: são dados de demonstração de
> um ambiente local, recriados a cada `npm run seed`. Nenhuma delas existe fora
> da sua máquina.

### Criando outros usuários

O cadastro (`/cadastro`) pede a visão no próprio formulário — **quero comprar
ingressos**, **quero criar eventos** ou **trabalho na portaria** — e leva direto
para a tela inicial daquele papel. É o caminho mais rápido para testar um
organizador ou uma portaria do zero, sem mexer no banco.

### Testando a portaria

O QR é lido pela API `BarcodeDetector` do navegador — funciona em Chrome, Edge
e Android. Em Safari ou Firefox, a tela oferece a **digitação manual**, que
valida do mesmo jeito.

Para pegar um código válido: entre como cliente, vá em **Meus ingressos** e use
o código exibido abaixo do QR. Depois entre como portaria, escolha o evento e
digite o código. Uma segunda tentativa com o mesmo código devolve
**"Já utilizado"**.

### Percorrendo o fluxo

1. Na home, abra um evento. O catálogo tem os dois tipos de reserva — 12 com
   mapa de assentos e 18 por quantidade — e a tela de compra mostra qual é:
   **"Selecione seus assentos"** (mapa) ou **"Escolha a quantidade"** (pista).
   *Com mapa:* **New Order - São Paulo**, **mgk - São Paulo**.
   *Por quantidade:* **Caetano Veloso - Cine Lido**, **Sepultura**.
2. **Comprar ingressos** → o login é exigido a partir daqui.
3. Escolha até 8 ingressos e clique em **Prosseguir para pagamento**. Os
   lugares ficam reservados neste momento.
4. Percorra as três etapas do checkout.
5. Em **Pagamento**, o gateway é simulado:

| Número do cartão | Resultado |
| --- | --- |
| `4111 1111 1111 1111` (ou qualquer final ≠ `0000`) | **Aprovado** |
| `4111 1111 1111 0000` (qualquer final `0000`) | **Recusado** |

Pix e boleto sempre aprovam. **Nenhuma cobrança real acontece e nenhum dado de
cartão é armazenado** — o número existe só no estado do componente.

6. Após pagar, você cai em **Meus pedidos**, também acessível pelo menu do
   perfil no topo.

> Pagamento recusado devolve os ingressos ao estoque: dá para tentar de novo
> com outro cartão, inclusive nos mesmos assentos.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção (checa tipos antes) |
| `npm run preview` | Serve o build |
| `npm run lint` | oxlint |
| `npm run typecheck` | Checagem de tipos |
| `npm test` | Suíte completa |
| `npm run test:watch` | Modo observação |
| `npm run test:coverage` | Cobertura |
| `npm run test:guardrails` | Só as regras de guarda de IA |
| `npm run verify` | lint + tipos + testes |

Não há variáveis de ambiente ainda — não existe integração com back-end.

---

## Design system

Extraído do Figma *via pass — visão do cliente*:

- Tokens de cor, tipografia, espaçamento, raio, elevação, layout, movimento,
  foco, camadas e estados de assento — todos em
  `src/design-system/tokens/tokens.css`.
- Dezesseis primitivos: `Alert`, `Badge`, `Button`, `Card`, `Divider`,
  `DropdownMenu`, `Heading`, `Icon`, `Input`, `Modal`, `Pagination`, `Seat`,
  `Skeleton`, `Stack`, `StepMarker`, `Text`.
- Fontes Inter e Source Sans 3 auto-hospedadas.

Nenhum valor visual literal vive fora de `tokens.css` — há teste que reprova
hex, `rgb()` ou px fora da escala em CSS de componente.

Referência completa em [`docs/design-system.md`](docs/design-system.md).

## Stack e por quê

| Escolha | Motivo |
| --- | --- |
| **React 19 + Vite** | Exigido pelo desafio. Vite pelo tempo de feedback; sem Next porque não há necessidade de SSR nem de rotas de servidor aqui. |
| **TypeScript estrito** | `noUncheckedIndexedAccess` incluído: acesso a índice é o erro mais comum em listas de assentos e ingressos. |
| **CSS Modules + custom properties** | Escopo sem runtime, CSS legível, conversa direta com tokens. Tailwind foi descartado — a justificativa está em [`docs/rules/03-design-system.md`](docs/rules/03-design-system.md#por-que-css-modules). |
| **Vitest + Testing Library** | Compartilha a config do Vite; testa comportamento, não implementação. |
| **oxlint** | Vem no template atual do Vite e é muito mais rápido que ESLint. |

## Arquitetura

```
src/
├── app/            Composição, roteamento, layouts (header e footer)
├── design-system/  Tokens, estilos globais, primitivos, utilitários
├── features/       Fatias verticais: home, events, booking, checkout,
│                   tickets, orders, favorites, organizer, gate, auth
├── shared/         API, cache de queries, auth, formatação, favoritos
└── test/           Setup do Vitest
```

Dependências apontam para dentro: o design system nunca importa do produto.
Detalhes em [`docs/rules/02-arquitetura.md`](docs/rules/02-arquitetura.md).

---

## Testes

**312 testes**, em duas suítes com propósitos diferentes:

**Unitários** (`src/**/*.test.tsx`) — comportamento e acessibilidade de cada
primitivo. Papel acessível, teclado, estados negativos.

**Guarda de IA** (`tests/ai-guardrails/`) — verificam que o *código* respeita as
regras do projeto, não que ele funciona:

| Suíte | Reprova quando |
| --- | --- |
| `tokens-contract` | Um valor do Figma é alterado sem o design ter mudado |
| `no-magic-values` | Aparece hex, `rgb()`, px fora da escala ou sombra inventada |
| `architecture` | Um import aponta na direção errada, ou falta teste/barrel num componente |
| `documentation` | `CLAUDE.md`, rules, `PROGRESSO.md` ou `NEXT-STEPS.md` sumiram ou esvaziaram |

O motivo de existirem: código gerado por IA raramente falha quebrando. Falha
**passando nos testes fazendo a coisa errada** — um botão com `#003366`
renderiza, clica e passa em todo teste de comportamento, tendo destruído o
design system. Testes de comportamento não pegam isso.

---

## Documentação

| Arquivo | Conteúdo |
| --- | --- |
| [`CLAUDE.md`](CLAUDE.md) | Ordens permanentes para IA neste repositório |
| [`docs/rules/`](docs/rules/README.md) | Persona, arquitetura, design system, testes, fluxo |
| [`docs/design-system.md`](docs/design-system.md) | Referência de tokens e primitivos |
| [`docs/PROGRESSO.md`](docs/PROGRESSO.md) | O que foi feito, decisões e descartes |
| [`docs/NEXT-STEPS.md`](docs/NEXT-STEPS.md) | Fila de trabalho, riscos e dúvidas |
| [`docs/USO-DE-IA.md`](docs/USO-DE-IA.md) | Uso de IA, incluindo onde ela errou |

---

## Limitações conhecidas

- **Filtro da home com problema de usabilidade** em telas menores: o texto é
  cortado. Registrado em [`docs/NEXT-STEPS.md`](docs/NEXT-STEPS.md).
- **Usuário deslogado consegue favoritar.** O favorito é salvo só no navegador
  (`localStorage`), sem vínculo com a conta. O certo seria pedir login.
- **Mapa de assentos sempre em formato de teatro** — palco, plateias e
  mezanino — mesmo em festival ou arena. O layout não se adapta ao tipo de
  evento.
- **Nenhum evento do catálogo tem descrição.** A Ticketmaster não retorna
  `info` nem `pleaseNote` nos eventos brasileiros, então a seção da página de
  evento exibe "Sem descrição disponível.".
- **Três telas sem design no Figma** — meus ingressos, portaria e painel do
  organizador. Construídas a partir dos tokens.
- **Cores de sucesso, erro e aviso foram derivadas**, não vieram do Figma.
  Marcadas como `[EXTENSÃO]` em `tokens.css`.
- **Responsividade revisada, não exaustiva.** O mapa de assentos em tela
  pequena continua sendo o ponto mais frágil.
- **O arquivo do Figma não tem variables publicadas.** Os tokens foram
  extraídos do código de referência e das capturas, e a escala normalizada é
  decisão de implementação — travada por teste de contrato.
