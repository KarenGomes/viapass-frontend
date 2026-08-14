import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Heading, Skeleton, Text } from '@ds'
import { useQuery } from '@/shared/query'
import { useAuth } from '@/shared/auth'
import { CheckoutStep } from './components/CheckoutStep'
import { OrderSummary } from './components/OrderSummary'
import { PaymentStep } from './components/PaymentStep'
import { ProtectionStep } from './components/ProtectionStep'
import { RecipientStep } from './components/RecipientStep'
import { fetchOrder, orderKeys, payOrder } from '@/shared/api'
import type { Order, PaymentMethod } from '@/shared/api'
import type { RecipientForm } from './components/RecipientStep/RecipientStep'
import styles from './CheckoutPage.module.css'

/** Espelha `CHECKOUT_FEES.PROTECTION_FEE_PER_TICKET` do back-end. */
const PROTECTION_UNIT_PRICE = 15

type StepIndex = 1 | 2 | 3

/**
 * Checkout em três etapas (Figma 2:641).
 *
 * O pedido **já existe** quando esta tela abre — foi criado na seleção de
 * assentos, e os lugares estão reservados. Aqui só se coleta o que falta e se
 * dispara o pagamento.
 *
 * As etapas avançam localmente: só o passo 3 fala com o servidor. Salvar cada
 * etapa exigiria endpoints de rascunho que não agregam nada — se a pessoa
 * abandonar, o pedido pendente é o registro que importa.
 */
export function CheckoutPage() {
  const { orderId = '' } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [currentStep, setCurrentStep] = useState<StepIndex>(1)
  const [recipient, setRecipient] = useState<RecipientForm>({
    // Pré-preenche com quem está logado: é o caso comum, e digitar o próprio
    // e-mail duas vezes quando o sistema já o conhece é atrito puro.
    name: user?.name ?? '',
    email: user?.email ?? '',
    emailConfirmation: user?.email ?? '',
  })
  const [protection, setProtection] = useState<boolean | null>(null)
  const [isPaying, setPaying] = useState(false)
  const [payError, setPayError] = useState<string | null>(null)

  const { data: order, status, error } = useQuery<Order>(
    orderKeys.detail(orderId),
    () => fetchOrder(orderId),
    { enabled: orderId !== '', staleTime: 0 },
  )

  const total = useMemo(() => {
    if (!order) return 0

    const protectionAmount = protection ? order.items.length * PROTECTION_UNIT_PRICE : 0

    return Number(order.subtotalAmount) + Number(order.serviceFee) + protectionAmount
  }, [order, protection])

  const handlePay = useCallback(
    async (payload: { paymentMethod: PaymentMethod; cardNumber?: string }) => {
      setPaying(true)
      setPayError(null)

      try {
        await payOrder(orderId, { ...payload, protection: protection ?? false })

        navigate(`/meus-pedidos?destaque=${orderId}`)
      } catch (cause) {
        const message =
          cause && typeof cause === 'object' && 'msg' in cause
            ? String((cause as { msg: unknown }).msg)
            : 'Não foi possível concluir o pagamento.'

        setPayError(message)
        setPaying(false)
      }
    },
    [orderId, protection, navigate],
  )

  if (status === 'loading' || status === 'idle') {
    return (
      <div className={styles.page} aria-busy="true" aria-label="Carregando pedido">
        <div className={styles.columns}>
          <div className={styles.steps}>
            <Skeleton variant="rectangular" height="16rem" />
            <Skeleton variant="rectangular" height="4rem" />
            <Skeleton variant="rectangular" height="4rem" />
          </div>
          <Skeleton variant="rectangular" height="24rem" />
        </div>
      </div>
    )
  }

  if (status === 'error' || !order) {
    return (
      <div className={styles.feedback}>
        <Heading level={1} size="title">
          Pedido não encontrado
        </Heading>
        <Text variant="body">{error?.message ?? 'Ele pode ter expirado ou sido cancelado.'}</Text>
        <Button variant="secondary" onClick={() => navigate('/')}>
          Voltar para a home
        </Button>
      </div>
    )
  }

  if (order.status === 'paid') {
    return (
      <div className={styles.feedback}>
        <Heading level={1} size="title">
          Este pedido já foi pago
        </Heading>
        <Text variant="body">Você pode consultá-lo na área de pedidos.</Text>
        <Button variant="primary" onClick={() => navigate('/meus-pedidos')}>
          Ver meus pedidos
        </Button>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.columns}>
        <div className={styles.steps}>
          <CheckoutStep
            step={1}
            title="Recebimento do ingresso"
            state={stepState(1, currentStep)}
            summary={recipient.email}
            onEdit={() => setCurrentStep(1)}
          >
            <RecipientStep
              initialValue={recipient}
              onSubmit={(value) => {
                setRecipient(value)
                setCurrentStep(2)
              }}
            />
          </CheckoutStep>

          <CheckoutStep
            step={2}
            title="Proteção para imprevistos"
            state={stepState(2, currentStep)}
            summary={protection ? 'Ingresso protegido' : 'Sem proteção'}
            onEdit={() => setCurrentStep(2)}
          >
            <ProtectionStep
              unitPrice={PROTECTION_UNIT_PRICE}
              value={protection}
              onChange={setProtection}
              onContinue={() => setCurrentStep(3)}
            />
          </CheckoutStep>

          <CheckoutStep
            step={3}
            title="Pagamento e dados do comprador"
            state={stepState(3, currentStep)}
          >
            <PaymentStep
              total={total}
              isSubmitting={isPaying}
              error={payError}
              onPay={(payload) => void handlePay(payload)}
            />
          </CheckoutStep>
        </div>

        <OrderSummary
          order={order}
          pendingProtection={protection === true}
          protectionUnitPrice={PROTECTION_UNIT_PRICE}
        />
      </div>
    </div>
  )
}

function stepState(step: StepIndex, current: StepIndex): 'idle' | 'active' | 'complete' {
  if (step === current) return 'active'

  return step < current ? 'complete' : 'idle'
}
