import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { EventDescription } from './EventDescription'

describe('EventDescription', () => {
  /**
   * A seção fica de pé mesmo sem texto: o layout é uma grade de duas colunas, e
   * sumir com ela deixava um buraco ao lado do card de compra que parecia falha
   * de carregamento. É o caso mais comum no catálogo real — a Ticketmaster não
   * devolve descrição na maioria dos eventos.
   */
  it.each([null, '', '   '])('avisa quando não há descrição (%p)', (description) => {
    render(<EventDescription description={description} />)

    expect(screen.getByRole('heading', { name: 'Descrição do evento' })).toBeInTheDocument()
    expect(screen.getByText('Sem descrição disponível.')).toBeInTheDocument()
  })

  it('mostra a descrição quando ela existe', () => {
    render(<EventDescription description="Uma noite de esplendor clássico." />)

    expect(screen.getByText('Uma noite de esplendor clássico.')).toBeInTheDocument()
    expect(screen.queryByText('Sem descrição disponível.')).not.toBeInTheDocument()
  })

  it('não oferece dobra em texto curto — expandir duas linhas irrita', () => {
    render(<EventDescription description={'Primeiro parágrafo.\n\nSegundo.'} />)

    expect(screen.queryByRole('button', { name: /ler mais/i })).not.toBeInTheDocument()
  })

  it('dobra o texto longo e expande ao clicar', async () => {
    const user = userEvent.setup()

    render(<EventDescription description={'Um.\n\nDois.\n\nTrês.\n\nQuatro.'} />)

    const toggle = screen.getByRole('button', { name: /ler mais/i })

    expect(screen.queryByText('Quatro.')).not.toBeInTheDocument()

    await user.click(toggle)

    expect(screen.getByText('Quatro.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /ler menos/i })).toBeInTheDocument()
  })
})
