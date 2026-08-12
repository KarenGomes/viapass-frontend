import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Text } from './Text'

describe('Text', () => {
  it('renderiza como parágrafo por padrão', () => {
    render(<Text data-testid="text">Experiências selecionadas.</Text>)

    const text = screen.getByTestId('text')
    expect(text.tagName).toBe('P')
    expect(text).toHaveAttribute('data-variant', 'body')
    expect(text).toHaveAttribute('data-weight', 'regular')
    expect(text).toHaveAttribute('data-tone', 'default')
  })

  it.each(['caption', 'bodySm', 'body', 'titleSm'] as const)(
    'aplica a variante tipográfica %s',
    (variant) => {
      render(
        <Text variant={variant} data-testid="text">
          Texto
        </Text>,
      )

      expect(screen.getByTestId('text')).toHaveAttribute('data-variant', variant)
    },
  )

  it.each(['default', 'strong', 'subtle', 'inverse', 'brand', 'danger', 'success'] as const)(
    'aplica o tom %s',
    (tone) => {
      render(
        <Text tone={tone} data-testid="text">
          Texto
        </Text>,
      )

      expect(screen.getByTestId('text')).toHaveAttribute('data-tone', tone)
    },
  )

  it.each(['regular', 'semibold', 'bold'] as const)('aplica o peso %s', (weight) => {
    render(
      <Text weight={weight} data-testid="text">
        Texto
      </Text>,
    )

    expect(screen.getByTestId('text')).toHaveAttribute('data-weight', weight)
  })

  it('renderiza como o elemento pedido', () => {
    render(
      <Text as="span" data-testid="text">
        Hoje, 23:30
      </Text>,
    )

    expect(screen.getByTestId('text').tagName).toBe('SPAN')
  })

  it('só marca uppercase quando pedido', () => {
    const { rerender } = render(<Text data-testid="text">texto</Text>)
    expect(screen.getByTestId('text')).not.toHaveAttribute('data-uppercase')

    rerender(
      <Text uppercase data-testid="text">
        texto
      </Text>,
    )
    expect(screen.getByTestId('text')).toHaveAttribute('data-uppercase', 'true')
  })
})
