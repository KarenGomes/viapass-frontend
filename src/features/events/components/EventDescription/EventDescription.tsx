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

  if (paragraphs.length === 0) return null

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
