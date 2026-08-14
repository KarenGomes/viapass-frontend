import { useCallback, useSyncExternalStore } from 'react'

const STORAGE_KEY = 'viapass-favorites'

/**
 * Eventos favoritados, guardados no navegador.
 *
 * **Por que não no back-end:** favoritar não é operação de negócio — não afeta
 * estoque, preço nem pedido. Persistir no servidor exigiria tabela, endpoint e
 * autenticação para um dado que só interessa a quem está naquele navegador. O
 * custo aparece se o requisito virar "sincronizar entre dispositivos", e aí a
 * troca é substituir este módulo; quem consome não muda.
 *
 * A lista é um store externo com `useSyncExternalStore`, e não `useState` por
 * componente: o coração no card da home e a tela de favoritos precisam refletir
 * a mesma verdade. Com estado local, descurtir na tela de favoritos deixaria o
 * card da home com o coração ainda preenchido.
 */

type Listener = () => void

const listeners = new Set<Listener>()

/**
 * Snapshot memoizado.
 *
 * `useSyncExternalStore` compara com `Object.is` — devolver um `Set` novo a
 * cada chamada põe o React em loop infinito de render.
 */
let snapshot: ReadonlySet<string> = readFromStorage()

function readFromStorage(): ReadonlySet<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)

    if (!raw) return new Set()

    const parsed: unknown = JSON.parse(raw)

    // Formato antigo era `{ [id]: true }`; o atual é um array. Aceitamos os
    // dois para não perder os favoritos de quem já usava a aplicação.
    if (Array.isArray(parsed)) return new Set(parsed.filter((id): id is string => typeof id === 'string'))
    if (parsed && typeof parsed === 'object') return new Set(Object.keys(parsed))

    return new Set()
  } catch {
    // localStorage indisponível (modo privado, cota cheia) não pode derrubar a
    // aplicação — favoritos são um extra.
    return new Set()
  }
}

function persist(next: ReadonlySet<string>): void {
  snapshot = next

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]))
  } catch {
    // Falha ao gravar mantém o estado em memória: a sessão atual continua
    // funcionando, e o pior caso é perder a lista ao recarregar.
  }

  listeners.forEach((listener) => listener())
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener)

  /**
   * `storage` dispara em **outras** abas. Sem isto, favoritar numa aba deixaria
   * a outra exibindo a lista velha até um recarregamento.
   */
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      snapshot = readFromStorage()
      listeners.forEach((notify) => notify())
    }
  }

  window.addEventListener('storage', onStorage)

  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

const getSnapshot = (): ReadonlySet<string> => snapshot

export interface UseFavoritesResult {
  favorites: ReadonlySet<string>
  ids: string[]
  isFavorite: (eventId: string) => boolean
  add: (eventId: string) => void
  remove: (eventId: string) => void
  toggle: (eventId: string) => void
}

export function useFavorites(): UseFavoritesResult {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const add = useCallback((eventId: string) => {
    if (snapshot.has(eventId)) return

    persist(new Set([...snapshot, eventId]))
  }, [])

  const remove = useCallback((eventId: string) => {
    if (!snapshot.has(eventId)) return

    const next = new Set(snapshot)
    next.delete(eventId)
    persist(next)
  }, [])

  const toggle = useCallback(
    (eventId: string) => {
      if (snapshot.has(eventId)) remove(eventId)
      else add(eventId)
    },
    [add, remove],
  )

  const isFavorite = useCallback((eventId: string) => favorites.has(eventId), [favorites])

  return { favorites, ids: [...favorites], isFavorite, add, remove, toggle }
}
