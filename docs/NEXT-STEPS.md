# Próximos passos

Fila de trabalho. Cada item deve ser específico o bastante para alguém que
nunca viu o projeto começar sem perguntar nada.

Concluído nesta sessão: `- [x]` · Pendente: `- [ ]`

---

## Concluído — 2026-08-12

- [x] Subir React + Vite + TypeScript em `viapass-frontend/`
- [x] Extrair os design tokens dos seis nós do Figma
- [x] Implementar os primitivos do design system com CSS Modules
- [x] Configurar Vitest + Testing Library com piso de cobertura
- [x] Escrever os testes unitários dos primitivos
- [x] Escrever as suítes de guarda de IA
- [x] Escrever `CLAUDE.md` e as rules em `docs/rules/`

---

## 1 — Fundação que falta antes das telas

- [ ] Adicionar `react-router` e criar `src/app/routes.tsx` com as rotas
      públicas (`/`, `/eventos/:id`) e protegidas por papel
      (`/organizador`, `/meus-ingressos`, `/portaria`)
- [ ] Criar `src/shared/api/httpClient.ts` com base URL por variável de
      ambiente, envio do token e normalização de erro
- [ ] Definir o contrato com o back-end (endpoints, formato de erro, formato do
      token) e versionar em `docs/contrato-api.md`
- [ ] Criar `src/features/auth` com contexto de sessão e os três papéis
      (Organizador, Cliente, Portaria)
- [ ] Adicionar `ErrorBoundary` e uma página de erro usando o design system

## 2 — Primitivos que faltam no design system

Identificados ao ler as telas do Figma; ainda não implementados:

- [ ] `Select` — parcelamento no checkout (nó 2:886)
- [ ] `RadioGroup` / `SegmentedControl` — método de pagamento (Cartão/Pix/Boleto)
- [ ] `Accordion` — etapas do checkout, reaproveitando `StepMarker`
- [ ] `Modal` / `Dialog` — confirmações, com foco preso e fechamento por `Esc`
- [ ] `Toast` — feedback de ações assíncronas (usa `--vp-z-toast`)
- [ ] `Skeleton` — carregamento de listas e do detalhe do evento
- [ ] `EmptyState` — busca sem resultado
- [ ] `Tooltip` — ícones de informação do resumo do pedido (nó 2:641)

## 3 — Telas, na ordem de dependência

Ordem escolhida para ter o fluxo inteiro simples antes de qualquer refinamento.

- [ ] **Home** (nó 0:3) — carrossel, barra de busca, grade de cards, paginação
- [ ] **Detalhes do evento** (nó 0:388) — hero, descrição, setores e preços
- [ ] **Seleção de assentos** (nó 1:334) — mapa, resumo da reserva, legenda
- [ ] **Checkout — recebimento** (nó 2:641)
- [ ] **Checkout — proteção** (nó 2:770)
- [ ] **Checkout — pagamento** (nó 2:886), com confirmação **e recusa**
- [ ] **Meus ingressos** — ingresso, QR e link de compartilhamento *(sem design
      no Figma — precisa ser desenhado)*
- [ ] **Portaria** — câmera, digitação manual e os quatro retornos: válido,
      inválido, já utilizado, evento errado *(sem design no Figma)*
- [ ] **Painel do organizador** — criação e gestão de eventos *(sem design)*

## 4 — Qualidade

- [ ] Testes de integração por fluxo (reserva ponta a ponta com API mockada)
- [ ] E2E do caminho crítico: buscar → reservar → pagar → validar na portaria
- [ ] Auditoria de acessibilidade com `axe` na suíte de testes
- [ ] Responsividade: os nós do Figma são desktop; definir o comportamento
      mobile do mapa de assentos, que é o caso mais difícil
- [ ] Orçamento de performance (LCP na home, tamanho do bundle)

## 5 — Entrega

- [ ] `README` da raiz explicando front + back juntos
- [ ] Docker Compose subindo front, back e banco
- [ ] Deploy na Vercel *(vale 1 ponto na nota do desafio)*
- [ ] Manter `docs/USO-DE-IA.md` atualizado até a entrega

---

## Riscos e dúvidas em aberto

| # | Assunto | Situação |
| --- | --- | --- |
| 1 | **Cores de feedback** — sucesso, erro e aviso foram derivadas, não vieram do Figma. A portaria depende delas para os quatro retornos. | Precisa de validação com design |
| 2 | **Três telas sem design** — meus ingressos, portaria e painel do organizador não existem no Figma. | Serão construídas a partir dos tokens; risco de divergir do que o designer faria |
| 3 | **Mapa de assentos no mobile** — o nó 1:334 é só desktop. Zoom/pan em tela pequena é o problema mais difícil da interface. | Sem definição |
| 4 | **Contrato com o back-end** — `viapass-backend/` está vazia. | Bloqueia integração real; telas podem começar com dados mockados |
| 5 | **Leitura de QR pela câmera** — exige HTTPS e permissão do navegador; falha silenciosamente em contextos inseguros. | Precisa de fallback por digitação desde o início (já é requisito) |
| 6 | **Escolha entre mapa de assentos e pista** — o desafio permite um dos dois. O Figma tem os dois (setores no nó 0:388, assentos no 1:334). | Decidir escopo antes de começar a fatia `booking` |
