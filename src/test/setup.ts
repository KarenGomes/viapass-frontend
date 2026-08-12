import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// RTL não limpa sozinho quando `globals: true` sem o plugin — garantimos aqui
// para que um teste nunca enxergue o DOM do anterior.
afterEach(() => {
  cleanup()
})
