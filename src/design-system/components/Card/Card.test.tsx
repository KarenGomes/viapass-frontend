import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Card } from './Card'

describe('Card', () => {
  it('renderiza o conteúdo', () => {
    render(<Card>Resumo do pedido</Card>)

    expect(screen.getByText('Resumo do pedido')).toBeInTheDocument()
  })

  it('usa elevated e padding md por padrão', () => {
    render(<Card data-testid="card">conteúdo</Card>)

    const card = screen.getByTestId('card')
    expect(card).toHaveAttribute('data-variant', 'elevated')
    expect(card).toHaveAttribute('data-padding', 'md')
  })

  it.each(['elevated', 'outlined', 'flat'] as const)('aplica a variante %s', (variant) => {
    render(
      <Card variant={variant} data-testid="card">
        conteúdo
      </Card>,
    )

    expect(screen.getByTestId('card')).toHaveAttribute('data-variant', variant)
  })

  it.each(['none', 'sm', 'md', 'lg'] as const)('aplica o padding %s', (padding) => {
    render(
      <Card padding={padding} data-testid="card">
        conteúdo
      </Card>,
    )

    expect(screen.getByTestId('card')).toHaveAttribute('data-padding', padding)
  })

  it('renderiza como o elemento semântico pedido', () => {
    render(
      <ul>
        <Card as="li" data-testid="card">
          Evento
        </Card>
      </ul>,
    )

    expect(screen.getByTestId('card').tagName).toBe('LI')
  })

  it('só marca data-interactive quando o card é clicável', () => {
    const { rerender } = render(<Card data-testid="card">conteúdo</Card>)
    expect(screen.getByTestId('card')).not.toHaveAttribute('data-interactive')

    rerender(
      <Card interactive data-testid="card">
        conteúdo
      </Card>,
    )
    expect(screen.getByTestId('card')).toHaveAttribute('data-interactive', 'true')
  })
})
