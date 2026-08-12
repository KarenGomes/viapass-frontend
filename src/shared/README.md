# `src/shared`

Código genuinamente transversal: cliente HTTP, formatadores (moeda, data),
hooks utilitários, tipos comuns.

Critério para entrar aqui: **duas ou mais features já precisam disso**. Não
antecipe. Utilitário criado "porque vai ser útil" costuma nascer errado e
ninguém revisa depois.

O que **não** entra aqui:

- Componente visual → `src/design-system` (se for genérico) ou dentro da
  feature (se for específico).
- Regra de negócio de uma feature só → dentro da própria feature.
