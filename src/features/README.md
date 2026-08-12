# `src/features`

Uma pasta por fatia vertical do produto. Cada feature é dona das suas telas,
do seu estado e das suas chamadas de API — e não importa nada de outra feature.
Se duas precisarem do mesmo código, ele sobe para `src/shared` ou vira um
componente do design system.

Ainda vazio: nenhuma tela foi implementada. As fatias previstas estão em
`docs/NEXT-STEPS.md`:

| Feature | Papel | Telas |
| --- | --- | --- |
| `events` | catálogo público | home, busca, detalhes do evento |
| `booking` | reserva | seleção de assento/quantidade |
| `checkout` | pagamento simulado | identificação, proteção, pagamento, confirmação/recusa |
| `tickets` | área do cliente | meus ingressos, QR, link de compartilhamento |
| `gate` | portaria | leitura por câmera, digitação manual, resultado da validação |
| `organizer` | painel do organizador | criação e gestão de eventos |

Estrutura de cada feature:

```
features/<nome>/
  components/   # componentes só dessa feature
  hooks/
  api/          # chamadas ao backend desta fatia
  types.ts
  routes.tsx
```
