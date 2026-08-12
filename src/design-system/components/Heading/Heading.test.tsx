import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Heading } from './Heading'

describe('Heading', () => {
  it.each([1, 2, 3, 4, 5, 6] as const)('renderiza o nível semântico h%s', (level) => {
    render(<Heading level={level}>Detalhes do evento</Heading>)

    expect(screen.getByRole('heading', { level })).toHaveTextContent('Detalhes do evento')
  })

  it('separa nível semântico de tamanho visual', () => {
    render(
      <Heading level={3} size="display" data-testid="heading">
        Gala na Ópera
      </Heading>,
    )

    const heading = screen.getByTestId('heading')
    expect(heading.tagName).toBe('H3')
    expect(heading).toHaveAttribute('data-size', 'display')
  })

  it('usa h2 com tamanho title por padrão', () => {
    render(<Heading data-testid="heading">Curadoria para você</Heading>)

    const heading = screen.getByTestId('heading')
    expect(heading.tagName).toBe('H2')
    expect(heading).toHaveAttribute('data-size', 'title')
  })

  it.each(['default', 'brand', 'inverse'] as const)('aplica o tom %s', (tone) => {
    render(
      <Heading tone={tone} data-testid="heading">
        ViaPass
      </Heading>,
    )

    expect(screen.getByTestId('heading')).toHaveAttribute('data-tone', tone)
  })
})
