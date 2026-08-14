import { Button, Card, Icon, Skeleton, Text } from '@ds'
import { formatPriceRange, maxInstallments } from '@/shared/format'
import type { EventPriceRange } from '@/shared/api'
import styles from './PurchaseCard.module.css'

interface PurchaseCardProps {
  priceRange: EventPriceRange | null
  availableCapacity: number
  isSoldOut: boolean
  isLoading: boolean
  onBuy: () => void
}

/**
 * Bloco de compra. Fica fixo na lateral em telas largas.
 *
 * Nunca some da tela: é a única ação primária da página, e escondê-la ao
 * rolar até os setores obrigaria o usuário a voltar ao topo para comprar.
 */
export function PurchaseCard({
  priceRange,
  availableCapacity,
  isSoldOut,
  isLoading,
  onBuy,
}: PurchaseCardProps) {
  const installments = maxInstallments(priceRange?.max)

  return (
    <Card variant="outlined" padding="lg" className={styles.card} as="aside">
      <div className={styles.header}>
        <Icon name="ticket" size="sm" />
        <Text variant="bodySm" tone="default">
          Ingressos entre
        </Text>
      </div>

      {isLoading && !priceRange ? (
        <Skeleton width="14rem" height="2rem" />
      ) : (
        <Text as="span" variant="titleSm" weight="bold" tone="strong" className={styles.price}>
          {priceRange
            ? formatPriceRange(priceRange.min, priceRange.max, priceRange.currency)
            : 'A definir'}
        </Text>
      )}

      {priceRange && installments > 1 && (
        <Text variant="bodySm" tone="brand" weight="semibold">
          Pague em até {installments}x
        </Text>
      )}

      <Button
        variant="primary"
        size="lg"
        fullWidth
        onClick={onBuy}
        disabled={isSoldOut}
        className={styles.buy}
      >
        {isSoldOut ? 'Esgotado' : 'Comprar ingressos'}
      </Button>

      {/*
        A contagem só aparece quando é baixa. Mostrar "184 disponíveis" não
        informa nada útil; "12 disponíveis" muda a decisão de quem está lendo.
      */}
      {!isSoldOut && availableCapacity > 0 && availableCapacity <= 20 && (
        <Text variant="caption" tone="danger" weight="semibold">
          Últimos {availableCapacity} ingressos
        </Text>
      )}
    </Card>
  )
}
