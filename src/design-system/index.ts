/**
 * API pública do design system.
 *
 * O resto da aplicação importa daqui — `import { Button } from '@ds'` — e
 * nunca de caminhos internos. Isso mantém a liberdade de reorganizar as pastas
 * sem quebrar as features.
 */
export * from './components'
export * from './tokens'
export * from './utils'
