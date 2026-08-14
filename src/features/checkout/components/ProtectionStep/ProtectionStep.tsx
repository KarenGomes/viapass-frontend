import { Button, Card, Text } from '@ds'
import { formatCurrency } from '@/shared/format'
import styles from './ProtectionStep.module.css'

interface ProtectionStepProps {
  unitPrice: number
  /**
   * `null` significa "ainda não escolheu" — estado distinto de "escolheu não".
   * Sem essa distinção não dá para exigir uma decisão explícita antes de
   * continuar, que é justamente o ponto desta etapa.
   */
  value: boolean | null
  onChange: (value: boolean) => void
  onContinue: () => void
}

/**
 * Etapa 2 — proteção opcional contra imprevistos.
 *
 * Nenhuma das opções vem marcada. Um opcional pago pré-selecionado é venda
 * casada: quem não presta atenção paga sem ter escolhido. O botão de continuar
 * fica desabilitado até haver uma escolha explícita — inclusive a de recusar.
 *
 * A recusa é escrita por extenso ("Entendo que não terei reembolso") porque
 * essa é a informação que importa, e ela só aparece se estiver na opção.
 */
export function ProtectionStep({ unitPrice, value, onChange, onContinue }: ProtectionStepProps) {
  const decided = value !== null

  return (
    <div className={styles.step}>
      <Card variant="flat" padding="lg" className={styles.offer}>
        <div className={styles.offerHeader}>
          <div className={styles.offerTitle}>
            <span className={styles.shield} aria-hidden="true">
              🛡
            </span>
            <Text as="span" variant="titleSm" weight="bold" tone="strong">
              Ingresso Protegido
            </Text>
          </div>
          <div className={styles.offerPrice}>
            <Text as="span" variant="titleSm" weight="bold" tone="strong">
              {formatCurrency(unitPrice)}
            </Text>
            <Text as="span" variant="caption" tone="subtle">
              por ingresso
            </Text>
          </div>
        </div>

        <Text variant="bodySm" tone="default">
          Garanta o reembolso do seu ingresso em caso de imprevistos cobertos, como problemas de
          saúde, acidentes ou compromissos de trabalho inadiáveis.
        </Text>

        <Text as="span" variant="bodySm" tone="brand" weight="semibold" className={styles.terms}>
          Ver termos e condições
        </Text>
      </Card>

      <fieldset className={styles.options}>
        <legend className={styles.legend}>Deseja proteger seu ingresso?</legend>

        <label className={styles.option} data-selected={value === true || undefined}>
          <input
            type="radio"
            name="protection"
            checked={value === true}
            onChange={() => onChange(true)}
          />
          <Text as="span" variant="bodySm" tone="strong">
            Sim, proteger meu ingresso por {formatCurrency(unitPrice)}
          </Text>
        </label>

        <label className={styles.option} data-selected={value === false || undefined}>
          <input
            type="radio"
            name="protection"
            checked={value === false}
            onChange={() => onChange(false)}
          />
          <Text as="span" variant="bodySm" tone="strong">
            Não, obrigado. Entendo que não terei reembolso em caso de imprevistos.
          </Text>
        </label>
      </fieldset>

      <div className={styles.actions}>
        <Button variant="primary" onClick={onContinue} disabled={!decided}>
          Continuar
        </Button>
      </div>
    </div>
  )
}
