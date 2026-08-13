import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Skeleton } from './Skeleton'

describe('Skeleton', () => {
  it('renderiza a variante padrão (text)', () => {
    const { container } = render(<Skeleton />)
    const el = container.firstChild as HTMLElement
    expect(el).toHaveAttribute('data-variant', 'text')
  })

  it('aplica as dimensões customizadas', () => {
    const { container } = render(<Skeleton width="100px" height="200px" />)
    const el = container.firstChild as HTMLElement
    expect(el.style.width).toBe('100px')
    expect(el.style.height).toBe('200px')
  })

  it('renderiza com variante específica', () => {
    const { container } = render(<Skeleton variant="circular" />)
    const el = container.firstChild as HTMLElement
    expect(el).toHaveAttribute('data-variant', 'circular')
  })
})
