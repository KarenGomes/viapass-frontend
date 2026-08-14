import type { EventSummary } from '../../api'
import { EventCard } from '../EventCard'
import { Heading, Text } from '@ds'
import styles from './EventGrid.module.css'

interface EventGridProps {
  events: EventSummary[]
  isLoading: boolean
  /** Cabeçalho da seção. Omitido, a grade entra sem título. */
  title?: string
  subtitle?: string
  emptyMessage?: string
  /**
   * Densidade da grade. `comfortable` = 2 colunas com card alto (home);
   * `compact` = até 4 colunas com card quadrado (favoritos).
   */
  density?: 'comfortable' | 'compact'
  /** Passado adiante ao card: em listas de favoritos, descurtir pede confirmação. */
  onUnfavorite?: (event: EventSummary) => void
}

/**
 * Grade de eventos.
 *
 * Mora em `shared` porque a home e os favoritos usam a mesma — e a segunda
 * cópia é onde as duas começam a divergir. O que varia entre as telas entra
 * por prop; o card, o esqueleto e o vazio são idênticos.
 */
export const EventGrid = ({
  events,
  isLoading,
  title,
  subtitle,
  emptyMessage = 'Nenhum evento encontrado. Tente ajustar seus filtros.',
  density = 'comfortable',
  onUnfavorite,
}: EventGridProps) => {
  return (
    <div className={styles.container}>
      {(title || subtitle) && (
        <div className={styles.header}>
          {title && (
            <Heading level={2} className={styles.title}>
              {title}
            </Heading>
          )}
          {subtitle && <Text className={styles.subtitle}>{subtitle}</Text>}
        </div>
      )}

      <div className={styles.grid} data-density={density}>
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className={styles.skeleton}>
              <div className={styles.skeletonImage} />
              <div className={styles.skeletonContent}>
                <div className={styles.skeletonTitle} />
                <div className={styles.skeletonDesc} />
              </div>
            </div>
          ))
        ) : events.length > 0 ? (
          events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              density={density}
              onUnfavorite={onUnfavorite}
            />
          ))
        ) : (
          <div className={styles.empty}>{emptyMessage}</div>
        )}
      </div>
    </div>
  )
}
