import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { GeneralAdmissionMap } from './GeneralAdmissionMap'

/**
 * O risco desta tela não é visual: é prometer lugar marcado onde não existe.
 * Os testes cobrem o aviso, a proporção da grade e o fato de o clique mexer em
 * quantidade — nunca em posição.
 */

function setup(overrides: Partial<Parameters<typeof GeneralAdmissionMap>[0]> = {}) {
  const onAdd = vi.fn()
  const onRemove = vi.fn()

  render(
    <GeneralAdmissionMap
      sectionName="Pista"
      availableCount={10}
      totalCount={10}
      selectedCount={0}
      maxSelectable={8}
      onAdd={onAdd}
      onRemove={onRemove}
      {...overrides}
    />,
  )

  return { onAdd, onRemove }
}

describe('GeneralAdmissionMap', () => {
  it('avisa que as posições não representam o lugar real', () => {
    setup()

    const aviso = screen.getByRole('status')

    expect(aviso).toHaveTextContent(/não representam o lugar real/i)
    expect(aviso).toHaveTextContent(/por setor e quantidade/i)
  })

  it('desenha uma posição por ingresso do lote', () => {
    setup({ totalCount: 10, availableCount: 10 })

    expect(screen.getByRole('group').querySelectorAll('button')).toHaveLength(10)
  })

  it('mostra os já vendidos como ocupados, na proporção do lote', () => {
    setup({ totalCount: 10, availableCount: 4 })

    const grade = screen.getByRole('group')

    expect(grade.querySelectorAll('[data-state="occupied"]')).toHaveLength(6)
    expect(grade.querySelectorAll('[data-state="available"]')).toHaveLength(4)
  })

  it('soma um ingresso ao clicar numa posição livre', async () => {
    const user = userEvent.setup()
    const { onAdd } = setup()

    await user.click(screen.getAllByRole('button', { name: /adicionar um ingresso/i })[0]!)

    expect(onAdd).toHaveBeenCalledTimes(1)
  })

  it('remove ao clicar numa posição já escolhida', async () => {
    const user = userEvent.setup()
    const { onRemove } = setup({ selectedCount: 2 })

    await user.click(screen.getAllByRole('button', { name: /remover um ingresso/i })[0]!)

    expect(onRemove).toHaveBeenCalledTimes(1)
  })

  /** O teto é do pedido; passar dele não pode virar mais um ingresso. */
  it('não soma além do máximo permitido', async () => {
    const user = userEvent.setup()
    const { onAdd } = setup({ selectedCount: 8, maxSelectable: 8 })

    await user.click(screen.getAllByRole('button', { name: /adicionar um ingresso/i })[0]!)

    expect(onAdd).not.toHaveBeenCalled()
  })

  it('não deixa clicar no que já foi vendido', () => {
    setup({ totalCount: 10, availableCount: 4 })

    expect(screen.getAllByRole('button', { name: /já vendida/i })[0]).toBeDisabled()
  })

  it('informa quanto ainda resta do lote', () => {
    setup({ totalCount: 320, availableCount: 314 })

    expect(screen.getByText('314 de 320 disponíveis')).toBeInTheDocument()
  })
})
