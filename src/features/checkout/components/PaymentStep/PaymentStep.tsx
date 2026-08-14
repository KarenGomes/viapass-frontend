import { useState } from 'react'
import { Button, Icon, Input, Text } from '@ds'
import type { IconName } from '@ds'
import { formatCurrency, maxInstallments } from '@/shared/format'
import type { PaymentMethod } from '@/shared/api'
import styles from './PaymentStep.module.css'

interface PaymentStepProps {
  total: number
  isSubmitting: boolean
  error: string | null
  onPay: (payload: { paymentMethod: PaymentMethod; cardNumber?: string }) => void
}

interface CardForm {
  number: string
  holder: string
  expiry: string
  cvv: string
  postalCode: string
  address: string
  addressNumber: string
  complement: string
}

const EMPTY_CARD: CardForm = {
  number: '',
  holder: '',
  expiry: '',
  cvv: '',
  postalCode: '',
  address: '',
  addressNumber: '',
  complement: '',
}

const METHODS: Array<{ id: PaymentMethod; label: string; icon: IconName }> = [
  { id: 'credit_card', label: 'Cartão de Crédito', icon: 'card' },
  { id: 'pix', label: 'Pix', icon: 'zap' },
  { id: 'boleto', label: 'Boleto', icon: 'receipt' },
]

/**
 * Etapa 3 — pagamento simulado.
 *
 * **Nenhum dado de cartão é armazenado.** O número existe só no estado deste
 * componente e é usado pelo gateway simulado para decidir aprovação: final
 * `0000` recusa, qualquer outro aprova. É a convenção dos cartões de teste de
 * provedores reais, e permite exercitar os dois caminhos.
 */
export function PaymentStep({ total, isSubmitting, error, onPay }: PaymentStepProps) {
  const [method, setMethod] = useState<PaymentMethod>('credit_card')
  const [card, setCard] = useState<CardForm>(EMPTY_CARD)
  const [errors, setErrors] = useState<Partial<Record<keyof CardForm, string>>>({})

  const installments = maxInstallments(total)

  const update =
    (field: keyof CardForm, mask?: (value: string) => string) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = mask ? mask(event.target.value) : event.target.value

      setCard((current) => ({ ...current, [field]: value }))
      setErrors((current) => ({ ...current, [field]: undefined }))
    }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    if (method !== 'credit_card') {
      onPay({ paymentMethod: method })
      return
    }

    const found = validateCard(card)

    if (Object.keys(found).length > 0) {
      setErrors(found)
      return
    }

    onPay({ paymentMethod: method, cardNumber: card.number.replace(/\D/g, '') })
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.methods} role="radiogroup" aria-label="Forma de pagamento">
        {METHODS.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={method === option.id}
            className={styles.method}
            data-selected={method === option.id || undefined}
            onClick={() => setMethod(option.id)}
          >
            <Icon name={option.icon} className={styles.methodIcon} />
            <Text as="span" variant="bodySm" weight="semibold" tone="strong">
              {option.label}
            </Text>
          </button>
        ))}
      </div>

      {method === 'credit_card' ? (
        <>
          <Text variant="titleSm" weight="bold" tone="strong">
            Dados do Cartão
          </Text>

          <Input
            label="Número do Cartão"
            placeholder="0000 0000 0000 0000"
            required
            inputMode="numeric"
            value={card.number}
            onChange={update('number', maskCardNumber)}
            error={errors.number}
            endAdornment={<Icon name="card" size="sm" />}
            autoComplete="off"
          />

          <Input
            label="Nome Impresso no Cartão"
            placeholder="Nome Completo"
            required
            value={card.holder}
            onChange={update('holder')}
            error={errors.holder}
            autoComplete="off"
          />

          <div className={styles.pair}>
            <Input
              label="Validade"
              placeholder="MM/AA"
              required
              inputMode="numeric"
              value={card.expiry}
              onChange={update('expiry', maskExpiry)}
              error={errors.expiry}
              autoComplete="off"
            />
            <Input
              label="CVV"
              placeholder="123"
              required
              inputMode="numeric"
              value={card.cvv}
              onChange={update('cvv', (value) => value.replace(/\D/g, '').slice(0, 4))}
              error={errors.cvv}
              autoComplete="off"
            />
          </div>

          <div className={styles.installments}>
            <label htmlFor="installments" className={styles.label}>
              Parcelamento
            </label>
            <select id="installments" className={styles.select} defaultValue="1">
              {Array.from({ length: installments }, (_, index) => index + 1).map((count) => (
                <option key={count} value={count}>
                  {count}x de {formatCurrency(total / count)} sem juros
                </option>
              ))}
            </select>
          </div>

          <Text variant="titleSm" weight="bold" tone="strong">
            Endereço de Cobrança
          </Text>

          <div className={styles.pair}>
            <Input
              label="CEP"
              placeholder="00000-000"
              required
              inputMode="numeric"
              value={card.postalCode}
              onChange={update('postalCode', maskPostalCode)}
              error={errors.postalCode}
              autoComplete="postal-code"
            />
            <Input
              label="Endereço"
              placeholder="Rua, Avenida..."
              required
              value={card.address}
              onChange={update('address')}
              error={errors.address}
              autoComplete="street-address"
            />
          </div>

          <div className={styles.pair}>
            <Input
              label="Número"
              placeholder="123"
              required
              value={card.addressNumber}
              onChange={update('addressNumber')}
              error={errors.addressNumber}
            />
            <Input
              label="Complemento (opcional)"
              placeholder="Apto, Bloco..."
              value={card.complement}
              onChange={update('complement')}
            />
          </div>
        </>
      ) : (
        <Text variant="bodySm" tone="default" className={styles.altNote}>
          {method === 'pix'
            ? 'Ao finalizar, o código Pix seria exibido para pagamento. Nesta simulação, o pagamento é aprovado imediatamente.'
            : 'Ao finalizar, o boleto seria gerado. Nesta simulação, o pagamento é aprovado imediatamente.'}
        </Text>
      )}

      {error && (
        <Text variant="bodySm" tone="danger" weight="semibold" role="alert">
          {error}
        </Text>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        fullWidth
        loading={isSubmitting}
        endIcon={<Icon name="lock" size="sm" />}
      >
        Finalizar compra
      </Button>

      <Text variant="caption" tone="subtle" className={styles.disclaimer}>
        Transação simulada. Nenhuma cobrança real é efetuada e nenhum dado de cartão é armazenado.
      </Text>
    </form>
  )
}

// ── Máscaras ─────────────────────────────────────────────────────────────────

function maskCardNumber(value: string): string {
  return value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

function maskExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4)

  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

function maskPostalCode(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8)

  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits
}

function validateCard(card: CardForm): Partial<Record<keyof CardForm, string>> {
  const errors: Partial<Record<keyof CardForm, string>> = {}
  const digits = card.number.replace(/\D/g, '')

  if (digits.length < 13) errors.number = 'Número de cartão inválido'
  if (card.holder.trim().length < 3) errors.holder = 'Informe o nome impresso no cartão'

  const [month, year] = card.expiry.split('/')
  const monthNumber = Number(month)

  if (!month || !year || monthNumber < 1 || monthNumber > 12) {
    errors.expiry = 'Validade inválida'
  }

  if (card.cvv.length < 3) errors.cvv = 'CVV inválido'
  if (card.postalCode.replace(/\D/g, '').length !== 8) errors.postalCode = 'CEP inválido'
  if (card.address.trim().length < 3) errors.address = 'Informe o endereço'
  if (card.addressNumber.trim() === '') errors.addressNumber = 'Informe o número'

  return errors
}
