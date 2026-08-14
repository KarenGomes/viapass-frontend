import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * `BarcodeDetector` é nativo do navegador (Chrome/Edge/Android). O TypeScript
 * ainda não traz o tipo, então declaramos o mínimo que usamos.
 */
interface DetectedBarcode {
  rawValue: string
}

interface BarcodeDetectorLike {
  detect: (source: CanvasImageSource) => Promise<DetectedBarcode[]>
}

declare global {
  interface Window {
    BarcodeDetector?: {
      new (options?: { formats: string[] }): BarcodeDetectorLike
      getSupportedFormats?: () => Promise<string[]>
    }
  }
}

export type ScannerStatus = 'idle' | 'starting' | 'scanning' | 'unsupported' | 'denied' | 'error'

export interface UseQrScannerOptions {
  /** Chamado a cada leitura nova. Códigos repetidos em sequência são ignorados. */
  onRead: (value: string) => void
  /** Intervalo entre tentativas de decodificação, em ms. */
  intervalMs?: number
}

/**
 * Leitura de QR pela câmera.
 *
 * Usa a API `BarcodeDetector` do próprio navegador — sem biblioteca de
 * decodificação. O motivo é peso: as bibliotecas de QR em JavaScript custam
 * entre 200KB e 600KB, e a portaria opera num celular, muitas vezes em rede
 * ruim. Onde a API não existe (Safari, Firefox), o `status` vira `unsupported`
 * e a tela oferece a digitação manual, que é requisito do desafio de qualquer
 * forma.
 *
 * `facingMode: environment` pede a câmera traseira: a portaria aponta o
 * aparelho para o ingresso, não para o próprio rosto.
 */
export function useQrScanner({ onRead, intervalMs = 400 }: UseQrScannerOptions) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<number | null>(null)
  /** Último código lido, para não disparar dez vezes com o QR parado na frente. */
  const lastValueRef = useRef<string | null>(null)
  const onReadRef = useRef(onRead)
  onReadRef.current = onRead

  const [status, setStatus] = useState<ScannerStatus>('idle')

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }

    // Sem parar as tracks, a luz da câmera fica acesa depois de sair da tela.
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    lastValueRef.current = null

    setStatus('idle')
  }, [])

  const start = useCallback(async () => {
    if (!window.BarcodeDetector) {
      setStatus('unsupported')
      return
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported')
      return
    }

    setStatus('starting')

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      })

      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      const detector = new window.BarcodeDetector({ formats: ['qr_code'] })

      timerRef.current = window.setInterval(() => {
        void (async () => {
          const video = videoRef.current

          if (!video || video.readyState !== video.HAVE_ENOUGH_DATA) return

          try {
            const [barcode] = await detector.detect(video)

            if (!barcode?.rawValue) return

            // Mesmo código na frente da câmera não deve disparar em rajada.
            if (barcode.rawValue === lastValueRef.current) return

            lastValueRef.current = barcode.rawValue
            onReadRef.current(barcode.rawValue)
          } catch {
            // Falha de decodificação num frame é normal — o próximo tenta de novo.
          }
        })()
      }, intervalMs)

      setStatus('scanning')
    } catch (error) {
      const denied = error instanceof DOMException && error.name === 'NotAllowedError'

      setStatus(denied ? 'denied' : 'error')
      stop()
      setStatus(denied ? 'denied' : 'error')
    }
  }, [intervalMs, stop])

  /** Libera o código atual para poder ser lido de novo (após "ler o próximo"). */
  const resetLastValue = useCallback(() => {
    lastValueRef.current = null
  }, [])

  // Sair da tela com a câmera ligada deixa o LED aceso e consome bateria.
  useEffect(() => stop, [stop])

  return { videoRef, status, start, stop, resetLastValue }
}
