import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { hashKey, queryCache, type FetchOptions, type QueryKey, type QueryState } from './queryCache'

export interface UseQueryOptions extends FetchOptions {
  /** `false` adia a busca — útil quando a chave depende de algo ainda indefinido. */
  enabled?: boolean
}

export interface UseQueryResult<T> extends QueryState<T> {
  /** Força uma nova busca, ignorando a janela de frescura. */
  refetch: () => Promise<T | undefined>
}

/**
 * Liga um componente a uma chave do cache.
 *
 * É o `async` pipe do Angular: o componente lê o valor corrente e re-renderiza
 * sozinho quando ele muda, sem `subscribe`/`unsubscribe` manual.
 *
 * ```tsx
 * const { data, status, isFetching } = useQuery(
 *   ['event', id],
 *   () => fetchEventDetail(id),
 * )
 * ```
 *
 * `useSyncExternalStore` é a API oficial do React para stores externos. Usar
 * `useEffect` + `useState` no lugar dela parece equivalente e não é: com
 * renderização concorrente, o componente pode ler um valor já desatualizado
 * entre o render e o efeito ("tearing"). O `useSyncExternalStore` fecha isso.
 */
export function useQuery<T>(
  key: QueryKey,
  fetcher: () => Promise<T>,
  options: UseQueryOptions = {},
): UseQueryResult<T> {
  const { enabled = true, staleTime, force } = options

  // A chave é comparada pelo hash, não por referência: `['event', id]` cria um
  // array novo a cada render e reiniciaria o efeito para sempre.
  const keyHash = hashKey(key)
  const stableKey = useMemo(() => key, [keyHash]) // eslint-disable-line react-hooks/exhaustive-deps

  /**
   * O fetcher fica numa ref porque quase sempre é uma arrow criada no render.
   * Colocá-lo nas dependências do efeito dispararia uma busca por render;
   * omiti-lo sem a ref deixaria a closure velha. A ref resolve os dois.
   */
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const subscribe = useCallback(
    (onStoreChange: () => void) => queryCache.subscribe(stableKey, onStoreChange),
    [stableKey],
  )

  const getSnapshot = useCallback(() => queryCache.getSnapshot<T>(stableKey), [stableKey])

  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  useEffect(() => {
    if (!enabled) return

    // O `catch` vazio é intencional: o erro já foi gravado no estado da query
    // e será lido via `state.error`. Sem ele, vira uma rejeição não tratada.
    void queryCache.fetchQuery(stableKey, () => fetcherRef.current(), { staleTime, force }).catch(
      () => undefined,
    )
  }, [stableKey, enabled, staleTime, force])

  const refetch = useCallback(
    () =>
      queryCache
        .fetchQuery(stableKey, () => fetcherRef.current(), { staleTime, force: true })
        .catch(() => undefined),
    [stableKey, staleTime],
  )

  return { ...state, refetch }
}
