import { useState, useEffect } from 'react';
import type { EventSummary } from '../../types';
import { Badge, Button, Text } from '@ds';
import styles from './HeroBanner.module.css';

interface HeroBannerProps {
  events: EventSummary[];
}

const formatDate = (dateStr?: string, timeStr?: string | null) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  const month = parts[1] || '1';
  const day = parts[2] || '1';
  const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const monthName = months[parseInt(month, 10) - 1];
  let res = `${parseInt(day, 10)} de ${monthName}`;
  if (timeStr) {
    res += `, ${timeStr.slice(0, 5)}`;
  }
  return res;
};

export const HeroBanner = ({ events }: HeroBannerProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (events.length === 0 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % events.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [events.length, isPaused]);

  if (events.length === 0) return null;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + events.length) % events.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % events.length);
  };

  return (
    <div 
      className={styles.bannerContainer}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className={styles.innerContainer}>
        {events.map((event, index) => (
          <div 
            key={event.id}
            className={`${styles.slide} ${index === currentIndex ? styles.active : ''}`}
            style={{ 
              backgroundImage: event.imageUrl ? `url(${event.imageUrl})` : 'linear-gradient(to right, var(--vp-color-primary), var(--vp-color-ink))' 
            }}
          >
            <div className={styles.overlay}>
              <div className={styles.content}>
                <Badge className={styles.badge}>DESTAQUE EXCLUSIVO</Badge>
                <h1 className={styles.title}>{event.name}</h1>
                {event.description && (
                  <Text className={styles.description} tone="inverse">
                    {event.description.length > 100 ? `${event.description.slice(0, 100)}...` : event.description}
                  </Text>
                )}
                <div className={styles.date}>
                  {formatDate(event.eventDate, event.eventTime)}
                </div>
                <Button variant="primary" className={styles.buyButton}>
                  Comprar Ingressos
                </Button>
              </div>
            </div>
          </div>
        ))}
        
        {events.length > 1 && (
          <>
            <button className={`${styles.navButton} ${styles.prevButton}`} onClick={handlePrev} aria-label="Previous">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <button className={`${styles.navButton} ${styles.nextButton}`} onClick={handleNext} aria-label="Next">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
            <div className={styles.dots}>
              {events.map((_, index) => (
                <button 
                  key={index} 
                  className={`${styles.dot} ${index === currentIndex ? styles.activeDot : ''}`}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
