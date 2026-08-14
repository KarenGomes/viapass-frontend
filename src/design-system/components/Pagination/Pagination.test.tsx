import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from './Pagination'

describe('Pagination', () => {
  it('não renderiza nada com uma página só', () => {
    const { container } = render(<Pagination page={1} totalPages={1} onPageChange={vi.fn()} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('marca a página atual com aria-current', () => {
    render(<Pagination page={2} totalPages={3} onPageChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Página 1' })).not.toHaveAttribute('aria-current')
  })

  it('navega ao clicar num número', async () => {
    const onPageChange = vi.fn()
    render(<Pagination page={1} totalPages={3} onPageChange={onPageChange} />)

    await userEvent.click(screen.getByRole('button', { name: 'Página 3' }))

    expect(onPageChange).toHaveBeenCalledWith(3)
  })

  it('avança e volta pelas setas', async () => {
    const onPageChange = vi.fn()
    render(<Pagination page={2} totalPages={5} onPageChange={onPageChange} />)

    await userEvent.click(screen.getByRole('button', { name: 'Próxima página' }))
    expect(onPageChange).toHaveBeenCalledWith(3)

    await userEvent.click(screen.getByRole('button', { name: 'Página anterior' }))
    expect(onPageChange).toHaveBeenCalledWith(1)
  })

  it('desabilita a seta anterior na primeira página', () => {
    render(<Pagination page={1} totalPages={5} onPageChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Página anterior' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Próxima página' })).toBeEnabled()
  })

  it('desabilita a seta seguinte na última página', () => {
    render(<Pagination page={5} totalPages={5} onPageChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Próxima página' })).toBeDisabled()
  })

  it('lista todas as páginas quando cabem', () => {
    render(<Pagination page={1} totalPages={5} onPageChange={vi.fn()} />)

    for (const number of [1, 2, 3, 4, 5]) {
      expect(screen.getByRole('button', { name: `Página ${number}` })).toBeInTheDocument()
    }
  })

  it('colapsa com reticências mantendo primeira e última', () => {
    render(<Pagination page={10} totalPages={20} onPageChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Página 1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Página 20' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Página 10' })).toBeInTheDocument()
    // Página distante da atual não aparece.
    expect(screen.queryByRole('button', { name: 'Página 5' })).not.toBeInTheDocument()
  })

  it('as reticências não são clicáveis', () => {
    render(<Pagination page={10} totalPages={20} onPageChange={vi.fn()} />)

    const buttons = screen.getAllByRole('button')
    expect(buttons.every((button) => button.textContent !== '…')).toBe(true)
  })

  it('é anunciada como navegação', () => {
    render(<Pagination page={1} totalPages={3} onPageChange={vi.fn()} label="Eventos" />)

    expect(screen.getByRole('navigation', { name: 'Eventos' })).toBeInTheDocument()
  })
})
