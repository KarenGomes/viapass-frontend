import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Icon } from './Icon'

describe('Icon', () => {
  it('é decorativo por padrão — o texto ao lado já diz o que ele significa', () => {
    const { container } = render(<Icon name="calendar" />)
    const svg = container.querySelector('svg')

    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).not.toHaveAttribute('role')
  })

  it('vira imagem anunciável quando recebe rótulo', () => {
    render(<Icon name="share" label="Compartilhar" />)

    expect(screen.getByRole('img', { name: 'Compartilhar' })).toBeInTheDocument()
  })

  it.each(['sm', 'md', 'lg'] as const)('aplica o tamanho %s', (size) => {
    const { container } = render(<Icon name="pin" size={size} />)

    expect(container.querySelector('svg')).toHaveAttribute('data-size', size)
  })

  it('herda a cor do texto — nunca precisa de token próprio', () => {
    const { container } = render(<Icon name="ticket" />)

    expect(container.querySelector('svg')).toHaveAttribute('stroke', 'currentColor')
  })

  it.each([
    'calendar',
    'clock',
    'pin',
    'ticket',
    'share',
    'card',
    'user',
    'camera',
    'scan',
    'plus',
    'pencil',
    'grid',
    'alert',
    'close',
    'chevronDown',
    'chevronLeft',
    'chevronRight',
    'arrowRight',
    'check',
    'shield',
    'lock',
    'zap',
    'receipt',
  ] as const)('renderiza o glifo %s', (name) => {
    const { container } = render(<Icon name={name} />)

    expect(container.querySelector('svg')?.children.length).toBeGreaterThan(0)
  })

  it('não é focável pelo teclado', () => {
    const { container } = render(<Icon name="check" />)

    expect(container.querySelector('svg')).toHaveAttribute('focusable', 'false')
  })
})
