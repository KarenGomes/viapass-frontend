import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Stack } from './Stack'

describe('Stack', () => {
  it('empilha em coluna com gap md por padrão', () => {
    render(<Stack data-testid="stack">conteúdo</Stack>)

    const stack = screen.getByTestId('stack')
    expect(stack).toHaveAttribute('data-direction', 'column')
    expect(stack.style.getPropertyValue('--stack-gap')).toBe('var(--vp-space-md)')
  })

  it('traduz o token de gap para a custom property correspondente', () => {
    render(
      <Stack gap="4xl" data-testid="stack">
        conteúdo
      </Stack>,
    )

    expect(screen.getByTestId('stack').style.getPropertyValue('--stack-gap')).toBe(
      'var(--vp-space-4xl)',
    )
  })

  it.each(['start', 'center', 'end', 'stretch', 'baseline'] as const)(
    'aplica align=%s',
    (align) => {
      render(
        <Stack align={align} data-testid="stack">
          conteúdo
        </Stack>,
      )

      expect(screen.getByTestId('stack')).toHaveAttribute('data-align', align)
    },
  )

  it.each(['start', 'center', 'end', 'between', 'around'] as const)(
    'aplica justify=%s',
    (justify) => {
      render(
        <Stack justify={justify} data-testid="stack">
          conteúdo
        </Stack>,
      )

      expect(screen.getByTestId('stack')).toHaveAttribute('data-justify', justify)
    },
  )

  it('permite quebra de linha quando pedido', () => {
    render(
      <Stack wrap data-testid="stack">
        conteúdo
      </Stack>,
    )

    expect(screen.getByTestId('stack')).toHaveAttribute('data-wrap', 'true')
  })

  it('renderiza como o elemento semântico pedido', () => {
    render(
      <Stack as="nav" data-testid="stack">
        conteúdo
      </Stack>,
    )

    expect(screen.getByTestId('stack').tagName).toBe('NAV')
  })

  it('não sobrescreve estilos inline do consumidor', () => {
    render(
      <Stack style={{ maxWidth: '20rem' }} data-testid="stack">
        conteúdo
      </Stack>,
    )

    const stack = screen.getByTestId('stack')
    expect(stack.style.maxWidth).toBe('20rem')
    expect(stack.style.getPropertyValue('--stack-gap')).toBe('var(--vp-space-md)')
  })
})
