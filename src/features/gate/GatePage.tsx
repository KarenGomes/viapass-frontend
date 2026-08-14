import { useCallback, useMemo, useRef, useState } from 'react'
import { Button, Card, Heading, Icon, Input, Skeleton, Text } from '@ds'
import { useQuery } from '@/shared/query'
import { formatEventDateShort } from '@/shared/format'
import { eventKeys, fetchEventList } from '@/shared/api'
import type { EventsResponse } from '@/shared/api'
import { validateTicket, type GateResponse } from './api/gate.queries'
import { ValidationResultCard } from './components/ValidationResultCard'
import { useQrScanner } from './hooks/useQrScanner'
import styles from './GatePage.module.css'

/**
 * Portaria — validação de ingresso na entrada.
 *
 * Dois passos: escolher o evento em que a portaria está operando e ler o
 * ingresso. O evento é obrigatório porque é o que permite devolver
 * `wrong_event`; sem ele, um ingresso de outro dia passaria como válido.
 *
 * A leitura pela câmera usa a API nativa do navegador. Onde ela não existe,
 * a digitação manual assume — que é alternativa exigida pelo desafio e o que
 * salva a operação quando a câmera falha.
 */
export function GatePage() {
  const [eventId, setEventId] = useState('')
  const [manualCode, setManualCode] = useState('')
  const [result, setResult] = useState<GateResponse | null>(null)
  const [isValidating, setValidating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Trava contra leituras concorrentes.
   *
   * A câmera dispara a cada 400ms. Sem esta trava, dois frames com o mesmo QR
   * enviariam duas validações, e a segunda voltaria `already_used` — a portaria
   * veria "já utilizado" num ingresso que ela mesma acabou de aceitar.
   */
  const inFlightRef = useRef(false)

  const params = useMemo(() => ({ page: 1, size: 50 }), [])

  const { data: events, status: eventsStatus } = useQuery<EventsResponse>(
    eventKeys.list(params),
    () => fetchEventList(params),
  )

  const runValidation = useCallback(
    async (payload: string) => {
      if (inFlightRef.current) return

      inFlightRef.current = true
      setValidating(true)
      setError(null)

      try {
        const response = await validateTicket({ payload, eventId: eventId || undefined })

        setResult(response)
        // Para a câmera enquanto o veredito está na tela: continuar lendo
        // enquanto a portaria confere o resultado só gera ruído.
        scanner.stop()
      } catch (cause) {
        const message =
          cause && typeof cause === 'object' && 'msg' in cause
            ? String((cause as { msg: unknown }).msg)
            : 'Falha ao validar. Tente novamente.'

        setError(message)
      } finally {
        inFlightRef.current = false
        setValidating(false)
      }
    },
    // `scanner` é criado abaixo; a referência é estável entre renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [eventId],
  )

  const scanner = useQrScanner({ onRead: (value) => void runValidation(value) })

  const handleNext = useCallback(() => {
    setResult(null)
    setManualCode('')
    setError(null)
    scanner.resetLastValue()

    if (scanner.status === 'idle') {
      void scanner.start()
    }
  }, [scanner])

  const selectedEvent = events?.data.find((event) => event.id === eventId)

  return (
    <div className={styles.page}>
      <Heading level={1} size="displaySm">
        Validar ingressos
      </Heading>

      <Card variant="outlined" padding="lg" className={styles.eventPicker}>
        <label htmlFor="gate-event" className={styles.label}>
          Evento desta portaria
        </label>

        {eventsStatus === 'loading' || eventsStatus === 'idle' ? (
          <Skeleton height="2.5rem" />
        ) : (
          <select
            id="gate-event"
            className={styles.select}
            value={eventId}
            onChange={(input) => {
              setEventId(input.target.value)
              setResult(null)
            }}
          >
            <option value="">Selecione o evento…</option>
            {events?.data.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name} — {formatEventDateShort(event.eventDate, event.eventTime)}
              </option>
            ))}
          </select>
        )}

        <Text variant="caption" tone="subtle">
          Sem selecionar o evento, o sistema não consegue recusar ingressos de outra data.
        </Text>
      </Card>

      {!eventId ? (
        <Card variant="outlined" padding="lg" className={styles.placeholder}>
          <Icon name="scan" size="lg" />
          <Text variant="body" tone="default">
            Escolha o evento acima para começar a validar.
          </Text>
        </Card>
      ) : result ? (
        <ValidationResultCard response={result} onNext={handleNext} />
      ) : (
        <div className={styles.scanArea}>
          <Card variant="outlined" padding="lg" className={styles.camera}>
            <div className={styles.viewport}>
              <video ref={scanner.videoRef} className={styles.video} muted playsInline />
              <div className={styles.reticle} aria-hidden="true" />

              {scanner.status !== 'scanning' && (
                <div className={styles.viewportOverlay}>
                  <Icon name="camera" size="lg" />
                  <Text variant="bodySm" tone="inverse">
                    {cameraMessage(scanner.status)}
                  </Text>
                </div>
              )}
            </div>

            {scanner.status === 'scanning' ? (
              <Button variant="secondary" fullWidth onClick={scanner.stop}>
                Parar câmera
              </Button>
            ) : (
              <Button
                variant="primary"
                fullWidth
                onClick={() => void scanner.start()}
                disabled={scanner.status === 'unsupported'}
                startIcon={<Icon name="camera" size="sm" />}
              >
                {scanner.status === 'starting' ? 'Abrindo câmera…' : 'Abrir câmera'}
              </Button>
            )}
          </Card>

          <Card variant="outlined" padding="lg" className={styles.manual}>
            <Text variant="bodySm" weight="bold" tone="strong">
              Ou digite o código
            </Text>

            <form
              className={styles.manualForm}
              onSubmit={(submitEvent) => {
                submitEvent.preventDefault()
                if (manualCode.trim()) void runValidation(manualCode.trim())
              }}
            >
              <Input
                label="Código do ingresso"
                hideLabel
                placeholder="VP-A3S12-X7K9"
                value={manualCode}
                onChange={(input) => setManualCode(input.target.value.toUpperCase())}
                autoComplete="off"
                // Teclado de texto no celular: o código tem letras.
                autoCapitalize="characters"
              />
              <Button type="submit" variant="primary" loading={isValidating}>
                Validar
              </Button>
            </form>

            {error && (
              <Text variant="bodySm" tone="danger" weight="semibold" role="alert">
                {error}
              </Text>
            )}
          </Card>
        </div>
      )}

      {selectedEvent && (
        <Text variant="caption" tone="subtle" className={styles.footer}>
          Validando entradas de <strong>{selectedEvent.name}</strong>
        </Text>
      )}
    </div>
  )
}

function cameraMessage(status: ReturnType<typeof useQrScanner>['status']): string {
  switch (status) {
    case 'starting':
      return 'Abrindo a câmera…'
    case 'denied':
      return 'Permissão de câmera negada. Use a digitação manual.'
    case 'unsupported':
      return 'Este navegador não lê QR pela câmera. Use a digitação manual.'
    case 'error':
      return 'Não foi possível acessar a câmera.'
    default:
      return 'Câmera desligada'
  }
}
