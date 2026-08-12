import { DesignSystemShowcase } from './showcase/DesignSystemShowcase'

/**
 * Raiz da aplicação.
 *
 * Neste momento renderiza apenas a vitrine do design system. As telas do
 * produto (home, evento, checkout, meus ingressos, portaria) ainda não foram
 * implementadas — ver docs/NEXT-STEPS.md.
 */
export function App() {
  return <DesignSystemShowcase />
}
