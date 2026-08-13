import type { EventSummary } from '../../types';
import { EventCard } from '../EventCard';
import { Heading, Text } from '@ds';
// Assuming Skeleton might not exist perfectly or we mock it with a div if needed
import styles from './EventGrid.module.css';

interface EventGridProps {
  events: EventSummary[];
  isLoading: boolean;
}

export const EventGrid = ({ events, isLoading }: EventGridProps) => {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Heading level={2} className={styles.title}>Encontre mais eventos</Heading>
        <Text className={styles.subtitle}>Utilize os filtros para encontrar experiências que combinem com você.</Text>
      </div>

      <div className={styles.grid}>
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={styles.skeleton}>
              <div className={styles.skeletonImage} />
              <div className={styles.skeletonContent}>
                <div className={styles.skeletonTitle} />
                <div className={styles.skeletonDesc} />
                <div className={styles.skeletonDesc} style={{ width: '60%' }} />
              </div>
            </div>
          ))
        ) : events.length > 0 ? (
          events.map(event => (
            <EventCard key={event.id} event={event} />
          ))
        ) : (
          <div className={styles.empty}>
            Nenhum evento encontrado. Tente ajustar seus filtros.
          </div>
        )}
      </div>
    </div>
  );
};
