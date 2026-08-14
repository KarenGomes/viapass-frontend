import { Link } from 'react-router-dom';
import { resolveAssetUrl, type EventSummary } from '@/shared/api';
import { Badge, Icon } from '@ds';
import { formatEventDateShort } from '@/shared/format';
import { useFavorites } from '@/shared/favorites';
import styles from './EventCard.module.css';

interface EventCardProps {
  event: EventSummary;
  /**
   * Chamado no lugar do toggle quando o card está numa lista de favoritos —
   * lá, descurtir remove o item da tela e precisa de confirmação.
   */
  onUnfavorite?: (event: EventSummary) => void;
  /**
   * Acompanha a densidade da grade. `compact` deixa a capa quadrada e corta a
   * descrição: numa vitrine de quatro colunas a coluna é estreita demais para
   * texto corrido, e é a capa que faz o reconhecimento.
   */
  density?: 'comfortable' | 'compact';
}

export const EventCard = ({ event, onUnfavorite, density = 'comfortable' }: EventCardProps) => {
  /**
   * O estado do coração vem do store compartilhado, não de `useState` local.
   * Com estado por componente, descurtir na tela de favoritos deixaria o card
   * da home com o coração ainda preenchido até um recarregamento.
   */
  const { isFavorite, toggle } = useFavorites();
  const favorite = isFavorite(event.id);

  const toggleFavorite = (e: React.MouseEvent) => {
    // O card inteiro é um link; sem isto, curtir navegaria para o evento.
    e.preventDefault();
    e.stopPropagation();

    if (favorite && onUnfavorite) {
      onUnfavorite(event);
      return;
    }

    toggle(event.id);
  };

  return (
    // O card inteiro é o link para o detalhe. Com `Link`, a navegação continua
    // sendo do router (sem recarregar a app) e o cache semeado pela listagem é
    // aproveitado — a página de detalhe abre já com conteúdo.
    <Link
      to={`/eventos/${event.id}`}
      className={styles.card}
      data-density={density}
      aria-label={event.name}
    >
      <div
        className={styles.imageArea}
        style={{ 
          backgroundImage: resolveAssetUrl(event.imageUrl)
            ? `url(${resolveAssetUrl(event.imageUrl)})`
            : 'linear-gradient(135deg, var(--vp-color-primary), var(--vp-color-primary-active))' 
        }}
      >
        <div className={styles.imageHeader}>
          {event.classification ? (
            <Badge className={styles.badge}>{event.classification.segmentName}</Badge>
          ) : (
            <div />
          )}
          <button 
            className={`${styles.heartBtn} ${favorite ? styles.favorite : ''}`} 
            onClick={toggleFavorite}
            aria-label={favorite ? `Remover ${event.name} dos favoritos` : `Favoritar ${event.name}`}
            aria-pressed={favorite}
          >
            {/* Preenchido = favoritado. O traço vem do DS; só o `fill` varia. */}
            <Icon name="heart" size="sm" fill={favorite ? 'currentColor' : 'none'} />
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
              <Icon name="calendar" size="sm" />
              <span>{formatEventDateShort(event.eventDate, event.eventTime)}</span>
            </div>
            {event.venue && (
              <div className={styles.detailRow}>
                <Icon name="pin" size="sm" />
                <span>{event.venue.name} • {event.venue.city}</span>
              </div>
            )}
          </div>
          <div className={styles.arrow}>
            <Icon name="arrowRight" size="sm" />
          </div>
        </div>
      </div>
    </Link>
  );
};
