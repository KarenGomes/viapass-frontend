import { useState, useEffect } from 'react';
import type { EventSummary } from '../../types';
import { Badge } from '@ds';
import styles from './EventCard.module.css';

interface EventCardProps {
  event: EventSummary;
}

const formatDate = (dateStr?: string, timeStr?: string | null) => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  const month = parts[1] || '1';
  const day = parts[2] || '1';
  const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const monthName = months[parseInt(month, 10) - 1];
  let res = `${parseInt(day, 10)} de ${monthName}`;
  if (timeStr) {
    res += ` • ${timeStr.slice(0, 5)}`;
  }
  return res;
};

export const EventCard = ({ event }: EventCardProps) => {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const favs = JSON.parse(localStorage.getItem('viapass-favorites') || '{}');
    if (favs[event.id]) setIsFavorite(true);
  }, [event.id]);

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const favs = JSON.parse(localStorage.getItem('viapass-favorites') || '{}');
    if (isFavorite) {
      delete favs[event.id];
    } else {
      favs[event.id] = true;
    }
    localStorage.setItem('viapass-favorites', JSON.stringify(favs));
    setIsFavorite(!isFavorite);
  };

  return (
    <div className={styles.card}>
      <div 
        className={styles.imageArea}
        style={{ 
          backgroundImage: event.imageUrl ? `url(${event.imageUrl})` : 'linear-gradient(135deg, var(--vp-color-primary), var(--vp-color-primary-active))' 
        }}
      >
        <div className={styles.imageHeader}>
          {event.classification ? (
            <Badge className={styles.badge}>{event.classification.segmentName}</Badge>
          ) : (
            <div />
          )}
          <button 
            className={`${styles.heartBtn} ${isFavorite ? styles.favorite : ''}`} 
            onClick={toggleFavorite}
            aria-label="Toggle favorite"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </button>
        </div>
      </div>
      
      <div className={styles.content}>
        <h3 className={styles.title}>{event.name}</h3>
        {event.description && (
          <p className={styles.description}>
            {event.description}
          </p>
        )}
        
        <div className={styles.footer}>
          <div className={styles.details}>
            <div className={styles.detailRow}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              <span>{formatDate(event.eventDate, event.eventTime)}</span>
            </div>
            {event.venue && (
              <div className={styles.detailRow}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                <span>{event.venue.name} • {event.venue.city}</span>
              </div>
            )}
          </div>
          <div className={styles.arrow}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </div>
        </div>
      </div>
    </div>
  );
};
