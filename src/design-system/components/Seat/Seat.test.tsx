import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Seat } from './Seat'

describe('Seat', () => {
  it('anuncia fileira, número e estado no rótulo acessível', () => {
    render(<Seat state="available" row="A" number={5} />)

    expect(
      screen.getByRole('button', { name: 'Fileira A, assento 5, disponível' }),
    ).toBeInTheDocument()
  })

  it.each([
    ['available', 'disponível'],
    ['selected', 'selecionado'],
    ['occupied', 'ocupado'],
    ['vip', 'VIP disponível'],
  ] as const)('descreve o estado %s como "%s"', (state, label) => {
    render(<Seat state={state} row="B" number={2} />)

    expect(screen.getByRole('button')).toHaveAccessibleName(`Fileira B, assento 2, ${label}`)
  })

  it('marca aria-pressed apenas quando selecionado', () => {
    const { rerender } = render(<Seat state="available" row="A" number={1} />)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false')

    rerender(<Seat state="selected" row="A" number={1} />)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  it('desabilita assento ocupado — a interface não sugere o que não dá para fazer', async () => {
    const onClick = vi.fn()
    render(<Seat state="occupied" row="A" number={1} onClick={onClick} />)

    const seat = screen.getByRole('button')
    expect(seat).toBeDisabled()

    await userEvent.click(seat)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('permite selecionar assento disponível pelo teclado', async () => {
    const onClick = vi.fn()
    render(<Seat state="available" row="A" number={3} onClick={onClick} />)

    await userEvent.tab()
    await userEvent.keyboard('{Enter}')

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('permite forçar disabled=false num assento ocupado (caso do organizador)', () => {
    render(<Seat state="occupied" row="A" number={1} disabled={false} />)

    expect(screen.getByRole('button')).toBeEnabled()
  })

  it('mostra o número do assento visualmente', () => {
    render(<Seat state="available" row="C" number={12} />)

    expect(screen.getByText('12')).toHaveAttribute('aria-hidden', 'true')
  })
})
