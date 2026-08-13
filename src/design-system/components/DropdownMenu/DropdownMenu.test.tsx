import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { DropdownMenu, DropdownMenuItem } from './DropdownMenu'

describe('DropdownMenu', () => {
  it('abre e fecha ao clicar no trigger', async () => {
    render(
      <DropdownMenu trigger={<button>Menu</button>}>
        <DropdownMenuItem>Opção 1</DropdownMenuItem>
      </DropdownMenu>
    )

    expect(screen.queryByText('Opção 1')).not.toBeInTheDocument()

    await userEvent.click(screen.getByText('Menu'))
    expect(screen.getByText('Opção 1')).toBeInTheDocument()

    await userEvent.click(screen.getByText('Menu'))
    expect(screen.queryByText('Opção 1')).not.toBeInTheDocument()
  })

  it('fecha ao pressionar Esc', async () => {
    render(
      <DropdownMenu trigger={<button>Menu</button>}>
        <DropdownMenuItem>Opção 1</DropdownMenuItem>
      </DropdownMenu>
    )

    await userEvent.click(screen.getByText('Menu'))
    expect(screen.getByText('Opção 1')).toBeInTheDocument()

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByText('Opção 1')).not.toBeInTheDocument()
  })

  it('fecha ao clicar fora', async () => {
    render(
      <div>
        <div data-testid="outside">Fora</div>
        <DropdownMenu trigger={<button>Menu</button>}>
          <DropdownMenuItem>Opção 1</DropdownMenuItem>
        </DropdownMenu>
      </div>
    )

    await userEvent.click(screen.getByText('Menu'))
    expect(screen.getByText('Opção 1')).toBeInTheDocument()

    await userEvent.click(screen.getByTestId('outside'))
    expect(screen.queryByText('Opção 1')).not.toBeInTheDocument()
  })
})
