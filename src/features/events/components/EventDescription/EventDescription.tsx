import { useMemo, useState } from 'react'
import { Heading, Icon, Text } from '@ds'
import styles from './EventDescription.module.css'

interface EventDescriptionProps {
  description: string | null
}

/** Acima disto, o texto é dobrado atrás do "Ler mais". */
const COLLAPSED_PARAGRAPHS = 2

/**
 * Descrição do evento com dobra.
 *
 * O primeiro parágrafo recebe destaque — é a chamada do evento, e no design
 * aparece em azul e peso maior. Os demais seguem como corpo.
 *
 * A dobra só aparece quando há o que dobrar: um "Ler mais" que expande duas
 * linhas irrita mais do que ajuda.
 */
export function EventDescription({ description }: EventDescriptionProps) {
  const [expanded, setExpanded] = useState(false)

  const paragraphs = useMemo(
    () =>
      (description ?? '')
        .split(/\n{2,}|\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
    [description],
  )

  /**
   * Evento sem descrição mantém a seção, com o aviso no lugar do texto.
   *
   * Devolver `null` aqui deixava a coluna da esquerda vazia — o layout é uma
   * grade de duas colunas, e a célula continuava ocupando espaço ao lado do
   * card de compra. O buraco parecia falha de carregamento; dizer que não há
   * descrição responde a pergunta que o vazio deixava no ar.
   *
   * Boa parte do catálogo real cai neste caso: a Ticketmaster não traz `info`
   * nem `pleaseNote` na maioria dos eventos.
   */
  if (paragraphs.length === 0) {
    return (
      <section className={styles.section} aria-labelledby="event-description-title">
        <Heading level={2} size="displaySm" id="event-description-title">
          Descrição do evento
        </Heading>

        <Text variant="body" tone="subtle">
          Sem descrição disponível.
        </Text>
      </section>
    )
  }

  const [lead, ...rest] = paragraphs
  const isCollapsible = paragraphs.length > COLLAPSED_PARAGRAPHS
  const visibleRest = expanded || !isCollapsible ? rest : rest.slice(0, COLLAPSED_PARAGRAPHS - 1)

  return (
    <section className={styles.section} aria-labelledby="event-description-title">
      <Heading level={2} size="displaySm" id="event-description-title">
        Descrição do evento
      </Heading>

      <div className={styles.body}>
        <Text variant="titleSm" weight="bold" tone="brand" className={styles.lead}>
          {lead}
        </Text>

        {visibleRest.map((paragraph) => (
          <Text key={paragraph.slice(0, 48)} variant="body">
            {paragraph}
          </Text>
        ))}
      </div>

      {isCollapsible && (
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-controls="event-description-title"
        >
          {expanded ? 'Ler menos' : 'Ler mais'}
          <Icon name="chevronDown" size="sm" className={expanded ? styles.chevronUp : undefined} />
        </button>
      )}
    </section>
  )
}
