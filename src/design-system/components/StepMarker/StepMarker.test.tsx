import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StepMarker } from './StepMarker'

describe('StepMarker', () => {
  it.each([
    ['idle', 'pendente'],
    ['active', 'em andamento'],
    ['complete', 'concluída'],
  ] as const)('descreve o estado %s como "%s" para leitores de tela', (state, expected) => {
    render(<StepMarker step={2} state={state} label="Identificação" />)

    expect(screen.getByText(`Etapa 2, Identificação, ${expected}`)).toBeInTheDocument()
  })

  it('mostra o número quando a etapa não está concluída', () => {
    render(<StepMarker step={3} state="active" label="Pagamento" />)

    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('troca o número por um ícone de check quando concluída, sem perder o número no texto acessível', () => {
    const { container } = render(
      <StepMarker step={1} state="complete" label="Recebimento do ingresso" />,
    )

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText(/Etapa 1/)).toBeInTheDocument()
  })

  it('assume estado idle por padrão', () => {
    const { container } = render(<StepMarker step={4} label="Confirmação" />)

    expect(container.querySelector('[data-state="idle"]')).not.toBeNull()
  })
})
