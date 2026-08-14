import { useMemo } from 'react'
import { Alert, Seat, Text } from '@ds'
import styles from './GeneralAdmissionMap.module.css'

interface GeneralAdmissionMapProps {
  /** Nome do setor, como o back-end o chama. Normalmente "Pista". */
  sectionName: string
  availableCount: number
  totalCount: number
  /** Quantos lugares o cliente já escolheu. */
  selectedCount: number
  /** Teto por pedido. */
  maxSelectable: number
  /**
   * Intenção, e não o novo total.
   *
   * Devolver `selectedCount + 1` daqui parece mais direto, mas o valor lido é
   * o da renderização atual: dois cliques antes do React re-renderizar
   * calculariam ambos a partir do mesmo número e o segundo desfaria o
   * primeiro. Somar do lado de quem guarda o estado elimina o problema.
   */
  onAdd: () => void
  onRemove: () => void
}

/**
 * Grade ilustrativa para evento de pista.
 *
 * Em pista não existe lugar marcado: o back-end guarda N ingressos idênticos e
 * entrega qualquer um disponível (`reserveAnySeats`). Por isso o endpoint de
 * mapa devolve só a contagem, sem lista de assentos.
 *
 * Ainda assim a grade aparece, por dois motivos. O primeiro é que a tela antes
 * simplesmente barrava a compra — o cliente chegava até aqui e não tinha como
 * seguir. O segundo é que a grade comunica lotação de um jeito que um número
 * sozinho não comunica: dá para ver quanto já saiu.
 *
 * O que ela **não** pode fazer é sugerir que a pessoa está escolhendo onde vai
 * ficar. Daí o aviso em destaque logo acima, e o fato de a seleção ser tratada
 * como quantidade: clicar na quinta posição da segunda fileira significa
 * "quero 1 ingresso", não "quero aquele lugar".
 */
export function GeneralAdmissionMap({
  sectionName,
  availableCount,
  totalCount,
  selectedCount,
  maxSelectable,
  onAdd,
  onRemove,
}: GeneralAdmissionMapProps) {
  const soldCount = totalCount - availableCount

  /**
   * As posições são derivadas da contagem, não de ingressos reais.
   *
   * A ordem é fixa — vendidos primeiro, depois selecionados, depois livres —
   * para a grade não embaralhar a cada clique. Como nenhuma posição
   * corresponde a um lugar físico, o que importa é a proporção ser fiel.
   */
  const positions = useMemo(
    () =>
      Array.from({ length: totalCount }, (_, index) => {
        if (index < soldCount) return 'occupied' as const
        if (index < soldCount + selectedCount) return 'selected' as const

        return 'available' as const
      }),
    [totalCount, soldCount, selectedCount],
  )

  /**
   * Clicar numa posição livre soma um ingresso; numa já escolhida, subtrai.
   * O índice em si não vai para lugar nenhum — só a quantidade final.
   */
  const handleClick = (index: number) => {
    const isSelected = index >= soldCount && index < soldCount + selectedCount

    if (isSelected) {
      onRemove()
      return
    }

    if (selectedCount < maxSelectable) {
      onAdd()
    }
  }

  return (
    <div className={styles.wrapper}>
      <Alert tone="warning" title="Evento por quantidade, sem lugar marcado">
        As posições abaixo são apenas ilustrativas e <strong>não representam o lugar real</strong>{' '}
        onde você ficará. A compra é por setor e quantidade: você escolhe quantos ingressos quer, e
        a acomodação é por ordem de chegada no dia do evento.
      </Alert>

      <div className={styles.header}>
        <Text as="span" variant="caption" weight="bold" uppercase tone="brand">
          {sectionName}
        </Text>
        <Text as="span" variant="caption" tone="subtle">
          {availableCount} de {totalCount} disponíveis
        </Text>
      </div>

      <div className={styles.grid} role="group" aria-label={`Quantidade de ingressos — ${sectionName}`}>
        {positions.map((state, index) => (
          <Seat
            key={index}
            // Sem fileira nem número reais: o rótulo acessível fala de
            // quantidade, que é o que o clique de fato controla.
            row={sectionName}
            number={index + 1}
            state={state}
            aria-label={ariaLabelFor(state, index)}
            onClick={() => handleClick(index)}
            className={styles.seat}
          />
        ))}
      </div>
    </div>
  )
}

/**
 * O número entra no rótulo só para diferenciar os botões na navegação por
 * teclado ou leitor de tela — numa grade de centenas, "adicionar ingresso"
 * repetido não dá para percorrer. O texto diz "posição ilustrativa" para não
 * sugerir que aquele número é o lugar que a pessoa vai ocupar.
 */
function ariaLabelFor(state: 'occupied' | 'selected' | 'available', index: number): string {
  const position = `posição ilustrativa ${index + 1}`

  if (state === 'occupied') return `Indisponível, ${position} já vendida`
  if (state === 'selected') return `Remover um ingresso da seleção, ${position}`

  return `Adicionar um ingresso à seleção, ${position}`
}
