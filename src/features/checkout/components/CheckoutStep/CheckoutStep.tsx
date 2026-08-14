import type { ReactNode } from 'react'
import { Card, StepMarker, Text } from '@ds'
import styles from './CheckoutStep.module.css'

interface CheckoutStepProps {
  step: number
  title: string
  state: 'idle' | 'active' | 'complete'
  /** Resumo mostrado quando a etapa está concluída e recolhida. */
  summary?: string
  onEdit?: () => void
  children?: ReactNode
}

/**
 * Uma etapa do acordeão do checkout.
 *
 * Etapa concluída recolhe e exibe um resumo com "Editar" — o cliente confere o
 * que preencheu sem reabrir tudo. Etapa futura fica visível mas apagada: some
 * a ansiedade de não saber quantos passos faltam.
 *
 * Reaproveita o `StepMarker` do design system, que já resolve o número, o
 * check de concluído e o texto para leitor de tela.
 */
export function CheckoutStep({
  step,
  title,
  state,
  summary,
  onEdit,
  children,
}: CheckoutStepProps) {
  const isActive = state === 'active'

  return (
    <Card
      variant="outlined"
      padding="lg"
      className={styles.step}
      data-state={state}
      aria-current={isActive ? 'step' : undefined}
    >
      <header className={styles.header}>
        <div className={styles.heading}>
          <StepMarker step={step} state={state} label={title} />
          <div className={styles.titleBlock}>
            <Text
              as="span"
              variant={isActive ? 'titleSm' : 'body'}
              weight={isActive ? 'bold' : 'semibold'}
              tone={state === 'idle' ? 'subtle' : 'strong'}
            >
              {step}. {title}
            </Text>
            {state === 'complete' && summary && (
              <Text as="span" variant="bodySm" tone="subtle">
                {summary}
              </Text>
            )}
          </div>
        </div>

        {state === 'complete' && onEdit && (
          <button type="button" className={styles.edit} onClick={onEdit}>
            Editar
          </button>
        )}
      </header>

      {isActive && children && <div className={styles.body}>{children}</div>}
    </Card>
  )
}
