import { useState } from 'react'
import { Button, Icon, Input, Text } from '@ds'
/**
 * Dados de quem recebe o ingresso.
 *
 * Fica na feature, não em `shared/api`: são campos do formulário do checkout,
 * não do contrato da API — o back-end ainda não os recebe.
 */
export interface RecipientForm {
  name: string
  email: string
  emailConfirmation: string
}
import styles from './RecipientStep.module.css'

interface RecipientStepProps {
  initialValue: RecipientForm
  onSubmit: (value: RecipientForm) => void
}

type Errors = Partial<Record<keyof RecipientForm, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Etapa 1 — para onde o ingresso vai.
 *
 * A confirmação de e-mail existe porque este é o único canal de entrega: um
 * caractere errado e o ingresso vai para uma caixa que não é do comprador, sem
 * ninguém perceber até a portaria.
 */
export function RecipientStep({ initialValue, onSubmit }: RecipientStepProps) {
  const [form, setForm] = useState<RecipientForm>(initialValue)
  const [errors, setErrors] = useState<Errors>({})

  const update = (field: keyof RecipientForm) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm((current: RecipientForm) => ({ ...current, [field]: event.target.value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    const found = validate(form)

    if (Object.keys(found).length > 0) {
      setErrors(found)
      return
    }

    onSubmit(form)
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <Input
        label="Nome completo"
        placeholder="Nome Sobrenome"
        required
        value={form.name}
        onChange={update('name')}
        error={errors.name}
        autoComplete="name"
      />

      <Input
        label="E-mail"
        type="email"
        placeholder="exemplo@email.com.br"
        required
        value={form.email}
        onChange={update('email')}
        error={errors.email}
        autoComplete="email"
      />

      <Input
        label="Confirmação de e-mail"
        type="email"
        placeholder="exemplo@email.com.br"
        required
        value={form.emailConfirmation}
        onChange={update('emailConfirmation')}
        error={errors.emailConfirmation}
        // Sem autocomplete de propósito: preencher automático anularia a
        // conferência que o campo existe para fazer.
        autoComplete="off"
        onPaste={(event) => event.preventDefault()}
      />

      <Text variant="bodySm" tone="default" className={styles.note}>
        Os ingressos serão enviados por e-mail assim que recebermos a confirmação do pagamento.
      </Text>

      <div className={styles.actions}>
        <Button type="submit" variant="primary" endIcon={<Icon name="arrowRight" size="sm" />}>
          Próximo
        </Button>
      </div>
    </form>
  )
}

function validate(form: RecipientForm): Errors {
  const errors: Errors = {}

  if (form.name.trim().length < 3) {
    errors.name = 'Informe o nome completo'
  }

  if (!EMAIL_PATTERN.test(form.email)) {
    errors.email = 'E-mail inválido'
  }

  if (form.email !== form.emailConfirmation) {
    errors.emailConfirmation = 'Os e-mails não conferem'
  }

  return errors
}
