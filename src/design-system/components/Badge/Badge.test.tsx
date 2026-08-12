import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Badge } from './Badge'

describe('Badge', () => {
  it('renderiza o texto', () => {
    render(<Badge>Acesso VIP</Badge>)

    expect(screen.getByText('Acesso VIP')).toBeInTheDocument()
  })

  it('usa tom primary e caixa alta por padrão', () => {
    render(<Badge data-testid="badge">Novo</Badge>)

    const badge = screen.getByTestId('badge')
    expect(badge).toHaveAttribute('data-tone', 'primary')
    expect(badge).toHaveAttribute('data-uppercase', 'true')
  })

  it.each(['primary', 'neutral', 'success', 'danger', 'warning'] as const)(
    'aplica o tom %s',
    (tone) => {
      render(
        <Badge tone={tone} data-testid="badge">
          Status
        </Badge>,
      )

      expect(screen.getByTestId('badge')).toHaveAttribute('data-tone', tone)
    },
  )

  it('permite desligar a caixa alta', () => {
    render(
      <Badge uppercase={false} data-testid="badge">
        Pista Premium
      </Badge>,
    )

    expect(screen.getByTestId('badge')).not.toHaveAttribute('data-uppercase')
  })
})
