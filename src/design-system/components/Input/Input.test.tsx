import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Input } from './Input'

describe('Input', () => {
  it('associa o rótulo ao campo', () => {
    render(<Input label="Nome completo" />)

    expect(screen.getByLabelText('Nome completo')).toBeInTheDocument()
  })

  it('gera ids únicos para instâncias diferentes', () => {
    render(
      <>
        <Input label="CEP" />
        <Input label="Número" />
      </>,
    )

    const cep = screen.getByLabelText('CEP')
    const numero = screen.getByLabelText('Número')
    expect(cep.id).not.toBe(numero.id)
  })

  it('respeita um id fornecido pelo consumidor', () => {
    render(<Input label="E-mail" id="email-comprador" />)

    expect(screen.getByLabelText('E-mail')).toHaveAttribute('id', 'email-comprador')
  })

  it('aceita digitação', async () => {
    render(<Input label="E-mail" />)

    await userEvent.type(screen.getByLabelText('E-mail'), 'joao@exemplo.com')

    expect(screen.getByLabelText('E-mail')).toHaveValue('joao@exemplo.com')
  })

  describe('hint e erro', () => {
    it('descreve o campo pelo hint quando não há erro', () => {
      render(<Input label="E-mail" hint="Enviaremos o ingresso para este endereço." />)

      expect(screen.getByLabelText('E-mail')).toHaveAccessibleDescription(
        'Enviaremos o ingresso para este endereço.',
      )
    })

    it('marca aria-invalid e anuncia o erro', () => {
      render(<Input label="Cartão" error="Número inválido." />)

      const input = screen.getByLabelText('Cartão')
      expect(input).toHaveAttribute('aria-invalid', 'true')
      expect(input).toHaveAccessibleDescription('Número inválido.')
      expect(screen.getByRole('alert')).toHaveTextContent('Número inválido.')
    })

    it('o erro substitui o hint — as duas mensagens juntas confundem', () => {
      render(<Input label="Cartão" hint="16 dígitos" error="Número inválido." />)

      expect(screen.queryByText('16 dígitos')).not.toBeInTheDocument()
      expect(screen.getByText('Número inválido.')).toBeInTheDocument()
    })

    it('não marca aria-invalid quando não há erro', () => {
      render(<Input label="Cartão" />)

      expect(screen.getByLabelText('Cartão')).not.toHaveAttribute('aria-invalid')
    })
  })

  it('marca o campo obrigatório com asterisco decorativo e required real', () => {
    render(<Input label="Nome completo" required />)

    // O asterisco é aria-hidden: quem valida obrigatoriedade é o atributo.
    expect(screen.getByLabelText(/Nome completo/)).toBeRequired()
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
  })

  it('mantém o rótulo acessível quando escondido visualmente', () => {
    render(<Input label="Buscar experiências" hideLabel />)

    expect(screen.getByLabelText('Buscar experiências')).toBeInTheDocument()
  })

  it('desabilita o campo e sinaliza no container', () => {
    const { container } = render(<Input label="CVV" disabled />)

    expect(screen.getByLabelText('CVV')).toBeDisabled()
    expect(container.querySelector('[data-disabled]')).not.toBeNull()
  })

  it('renderiza adornos sem expô-los a leitores de tela', () => {
    render(<Input label="Buscar" startAdornment={<span>🔍</span>} endAdornment={<span>⌫</span>} />)

    expect(screen.getByText('🔍').parentElement).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('⌫').parentElement).toHaveAttribute('aria-hidden', 'true')
  })
})
