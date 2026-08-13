import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Modal } from './Modal'

describe('Modal', () => {
  it('não renderiza quando fechado', () => {
    render(<Modal isOpen={false} onClose={() => {}}>Conteúdo</Modal>)
    expect(screen.queryByText('Conteúdo')).not.toBeInTheDocument()
  })

  it('renderiza com role="dialog" quando aberto', () => {
    render(<Modal isOpen={true} onClose={() => {}} title="Meu Modal">Conteúdo</Modal>)
    expect(screen.getByRole('dialog', { name: 'Meu Modal' })).toBeInTheDocument()
    expect(screen.getByText('Conteúdo')).toBeInTheDocument()
  })

  it('fecha ao clicar no overlay', async () => {
    const onClose = vi.fn()
    render(<Modal isOpen={true} onClose={onClose}>Conteúdo</Modal>)
    await userEvent.click(screen.getByTestId('modal-overlay'))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('não fecha ao clicar no painel', async () => {
    const onClose = vi.fn()
    render(<Modal isOpen={true} onClose={onClose}>Conteúdo</Modal>)
    await userEvent.click(screen.getByText('Conteúdo'))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('fecha ao pressionar Esc', async () => {
    const onClose = vi.fn()
    render(<Modal isOpen={true} onClose={onClose}>Conteúdo</Modal>)
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledOnce()
  })
})
