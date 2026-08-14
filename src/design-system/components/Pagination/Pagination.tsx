import { cx } from '../../utils'
import { Icon } from '../Icon'
import styles from './Pagination.module.css'

export interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  /** Rótulo do bloco de navegação, para leitores de tela. */
  label?: string
}

/** Reticências ocupam um slot na sequência, mas não são página. */
const GAP = '…' as const

type PageSlot = number | typeof GAP

/**
 * Paginação numérica.
 *
 * Mora no design system porque a home e o painel do organizador usam a mesma —
 * e a segunda cópia é onde as duas começam a divergir.
 *
 * A janela mostra no máximo cinco números; acima disso, colapsa com reticências
 * mantendo sempre a primeira, a última e a vizinhança da atual. Listar todas as
 * páginas quebra o layout já na segunda dezena.
 */
export function Pagination({ page, totalPages, onPageChange, label }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav className={styles.container} aria-label={label ?? 'Paginação'}>
      <button
        type="button"
        className={styles.arrowBtn}
        onClick={() => page > 1 && onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="Página anterior"
      >
        <Icon name="chevronDown" size="sm" className={styles.chevronPrev} />
      </button>

      {buildSlots(page, totalPages).map((slot, index) =>
        slot === GAP ? (
          <span key={`gap-${index}`} className={styles.ellipsis} aria-hidden="true">
            {GAP}
          </span>
        ) : (
          <button
            key={slot}
            type="button"
            className={cx(styles.pageBtn, slot === page && styles.active)}
            onClick={() => onPageChange(slot)}
            aria-label={`Página ${slot}`}
            aria-current={slot === page ? 'page' : undefined}
          >
            {slot}
          </button>
        ),
      )}

      <button
        type="button"
        className={styles.arrowBtn}
        onClick={() => page < totalPages && onPageChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Próxima página"
      >
        <Icon name="chevronDown" size="sm" className={styles.chevronNext} />
      </button>
    </nav>
  )
}

function buildSlots(page: number, totalPages: number): PageSlot[] {
  const MAX_VISIBLE = 5

  if (totalPages <= MAX_VISIBLE) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  if (page <= 3) {
    return [1, 2, 3, 4, GAP, totalPages]
  }

  if (page >= totalPages - 2) {
    return [1, GAP, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }

  return [1, GAP, page - 1, page, page + 1, GAP, totalPages]
}
