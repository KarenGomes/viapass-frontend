import { Badge, Card, Heading, Skeleton, Text } from '@ds'
import { formatPriceRange, maxInstallments } from '@/shared/format'
import type { Sector } from '@/shared/api'
import styles from './SectorList.module.css'

interface SectorListProps {
  sectors: Sector[]
  currency: string
  isLoading: boolean
  onSelect: (sector: Sector) => void
}

/**
 * "Selecione um setor" — a ponte entre o detalhe e a escolha do assento.
 *
 * Cada setor é um `button`, não um card com `onClick`: o teclado precisa
 * alcançar e acionar cada opção, e um `div` clicável não entra na ordem de
 * tabulação nem responde a Enter.
 */
export function SectorList({ sectors, currency, isLoading, onSelect }: SectorListProps) {
  if (isLoading && sectors.length === 0) {
    return (
      <section className={styles.section}>
        <Heading level={2} size="displaySm">
          Selecione um setor
        </Heading>
        <div className={styles.grid}>
          {[0, 1, 2].map((index) => (
            <Card key={index} variant="outlined" padding="lg">
              <Skeleton width="8rem" height="1.25rem" />
              <Skeleton width="14rem" />
            </Card>
          ))}
        </div>
      </section>
    )
  }

  if (sectors.length === 0) return null

  return (
    <section className={styles.section} aria-labelledby="sectors-title">
      <Heading level={2} size="displaySm" id="sectors-title">
        Selecione um setor
      </Heading>

      <ul className={styles.grid} role="list">
        {sectors.map((sector) => {
          const installments = maxInstallments(sector.priceTo)
          const priceLabel = formatPriceRange(sector.priceFrom, sector.priceTo, currency)
          const isRange = sector.priceFrom !== sector.priceTo

          return (
            <li key={sector.name} className={styles.item}>
              <button
                type="button"
                className={styles.sector}
                onClick={() => onSelect(sector)}
                disabled={sector.soldOut}
                aria-label={`${sector.name}, ${priceLabel}${
                  sector.soldOut ? ', esgotado' : `, ${sector.availableSeats} lugares disponíveis`
                }`}
              >
                <span className={styles.sectorHeader}>
                  <span className={styles.sectorName}>{sector.name}</span>
                  {sector.soldOut && <Badge tone="neutral">Esgotado</Badge>}
                </span>

                <Text as="span" variant="bodySm" tone="default">
                  {isRange ? `Preços entre ${priceLabel}` : priceLabel}
                </Text>

                {!sector.soldOut && installments > 1 && (
                  <Text as="span" variant="bodySm" tone="brand" weight="semibold">
                    Pague em até {installments}x
                  </Text>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
