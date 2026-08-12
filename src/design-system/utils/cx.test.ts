import { describe, expect, it } from 'vitest'
import { cx } from './cx'

describe('cx', () => {
  it('junta classes com espaço', () => {
    expect(cx('a', 'b', 'c')).toBe('a b c')
  })

  it('ignora falsy — o caso de `cond && styles.x`', () => {
    expect(cx('a', false, null, undefined, '', 'b')).toBe('a b')
  })

  it('devolve string vazia quando não há nada', () => {
    expect(cx()).toBe('')
    expect(cx(false, undefined)).toBe('')
  })
})
