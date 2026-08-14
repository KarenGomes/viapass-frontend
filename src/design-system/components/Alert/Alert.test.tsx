import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Alert } from './Alert'

describe('Alert', () => {
  it('mostra o conteúdo', () => {
    render(<Alert>Os lugares exibidos são ilustrativos.</Alert>)

    expect(screen.getByText('Os lugares exibidos são ilustrativos.')).toBeInTheDocument()
  })

  it('mostra o título junto do corpo quando recebe um', () => {
    render(<Alert title="Evento por quantidade">A compra é por setor.</Alert>)

    expect(screen.getByText('Evento por quantidade')).toBeInTheDocument()
    expect(screen.getByText('A compra é por setor.')).toBeInTheDocument()
  })

  /**
   * Aviso é anunciado sem cortar a leitura em curso; erro interrompe. Um aviso
   * que sempre interrompe ensina o usuário a ignorar o aviso.
   */
  it.each([
    ['info', 'status'],
    ['warning', 'status'],
    ['success', 'status'],
    ['danger', 'alert'],
  ] as const)('anuncia o tom %s como %s', (tone, role) => {
    render(<Alert tone={tone}>Mensagem</Alert>)

    expect(screen.getByRole(role)).toBeInTheDocument()
  })

  it('assume o tom info por padrão', () => {
    const { container } = render(<Alert>Mensagem</Alert>)

    expect(container.querySelector('[data-tone="info"]')).not.toBeNull()
  })

  it('aplica o tom recebido', () => {
    const { container } = render(<Alert tone="warning">Mensagem</Alert>)

    expect(container.querySelector('[data-tone="warning"]')).not.toBeNull()
  })

  it('traz um ícone decorativo — o texto já diz o que importa', () => {
    const { container } = render(<Alert tone="warning">Mensagem</Alert>)

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('repassa atributos do elemento nativo', () => {
    render(<Alert aria-label="Aviso de pista">Mensagem</Alert>)

    expect(screen.getByRole('status', { name: 'Aviso de pista' })).toBeInTheDocument()
  })
})
