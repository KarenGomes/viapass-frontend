import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('renderiza o rótulo e dispara o clique', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Comprar ingressos</Button>)

    await userEvent.click(screen.getByRole('button', { name: 'Comprar ingressos' }))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('usa type="button" por padrão para não enviar formulários por acidente', () => {
    render(<Button>Salvar</Button>)

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('aceita type="submit" quando declarado explicitamente', () => {
    render(<Button type="submit">Finalizar compra</Button>)

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  it.each([
    ['primary', 'md', 'rounded'],
    ['secondary', 'sm', 'pill'],
    ['ghost', 'lg', 'rounded'],
    ['danger', 'md', 'pill'],
  ] as const)('expõe variant=%s size=%s shape=%s como data attributes', (variant, size, shape) => {
    render(
      <Button variant={variant} size={size} shape={shape}>
        Ação
      </Button>,
    )

    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('data-variant', variant)
    expect(button).toHaveAttribute('data-size', size)
    expect(button).toHaveAttribute('data-shape', shape)
  })

  describe('estado de carregamento', () => {
    it('desabilita, marca aria-busy e mostra o spinner', () => {
      render(<Button loading>Processando</Button>)

      const button = screen.getByRole('button')
      expect(button).toBeDisabled()
      expect(button).toHaveAttribute('aria-busy', 'true')
      expect(screen.getByTestId('button-spinner')).toBeInTheDocument()
    })

    it('mantém o rótulo visível — trocar por spinner tira o contexto', () => {
      render(<Button loading>Finalizar compra</Button>)

      expect(screen.getByText('Finalizar compra')).toBeInTheDocument()
    })

    it('não dispara clique enquanto carrega', async () => {
      const onClick = vi.fn()
      render(
        <Button loading onClick={onClick}>
          Processando
        </Button>,
      )

      await userEvent.click(screen.getByRole('button'))

      expect(onClick).not.toHaveBeenCalled()
    })

    it('esconde os ícones para não competir com o spinner', () => {
      render(
        <Button loading startIcon={<span>▶</span>} endIcon={<span>◀</span>}>
          Processando
        </Button>,
      )

      expect(screen.queryByText('▶')).not.toBeInTheDocument()
      expect(screen.queryByText('◀')).not.toBeInTheDocument()
    })
  })

  it('renderiza ícones inicial e final quando não está carregando', () => {
    render(
      <Button startIcon={<span>▶</span>} endIcon={<span>◀</span>}>
        Ação
      </Button>,
    )

    expect(screen.getByText('▶')).toBeInTheDocument()
    expect(screen.getByText('◀')).toBeInTheDocument()
  })

  it('respeita disabled sem marcar aria-busy', () => {
    render(<Button disabled>Indisponível</Button>)

    const button = screen.getByRole('button')
    expect(button).toBeDisabled()
    expect(button).not.toHaveAttribute('aria-busy')
  })

  it('preserva className do consumidor', () => {
    render(<Button className="custom">Ação</Button>)

    expect(screen.getByRole('button')).toHaveClass('custom')
  })
})
