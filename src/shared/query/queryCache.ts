/**
 * CACHE DE REQUISIÇÕES — o equivalente a um serviço com `BehaviorSubject`
 * ======================================================================
 *
 * Para quem vem do Angular, o mapa mental é direto:
 *
 * | Angular / RxJS                                  | Aqui                        |
 * | ----------------------------------------------- | --------------------------- |
 * | `BehaviorSubject<T>` no serviço                 | `Entry` dentro do `Map`     |
 * | `.asObservable()`                               | `subscribe(key, listener)`  |
 * | `.value` / valor corrente                       | `getSnapshot(key)`          |
 * | `shareReplay({ bufferSize: 1, refCount: false })` | o próprio `Map` — cache que sobrevive à saída do componente |
 * | dedupe de requisição em voo                     | `entry.inFlight` (a promise guardada) |
 * | `startWith(valorConhecido)`                     | `seed(key, data)`           |
 * | resolver de rota preenchendo dados              | `seed` chamado ao carregar a lista |
 * | `async` pipe no template                        | `useSyncExternalStore` no hook |
 *
 * A diferença conceitual que importa: no Angular o `Observable` é o dono do
 * fluxo e o template se inscreve. No React o componente não "se inscreve" em
 * nada por padrão — ele re-renderiza. Por isso existe o `useSyncExternalStore`:
 * é a API oficial do React para ligar um store externo (este arquivo) ao ciclo
 * de render, garantindo consistência inclusive com renderização concorrente.
 *
 * Por que não TanStack Query: ele faz tudo isto e mais. Foi descartado porque
 * este projeto precisa de três comportamentos (dedupe, stale-while-revalidate
 * e priming a partir da lista), e 150 linhas legíveis explicam melhor a
 * estratégia do que uma dependência configurada. Está registrado em
 * docs/PROGRESSO.md como decisão consciente, não como desconhecimento.
 */

export type QueryStatus = 'idle' | 'loading' | 'success' | 'error'

export interface QueryState<T> {
  data: T | undefined
  error: Error | undefined
  status: QueryStatus
  /** Há uma requisição em voo — inclusive revalidação com dado já na tela. */
  isFetching: boolean
  /**
   * O dado veio de `seed`, não da API. É o caso do detalhe preenchido a partir
   * da listagem: dá para pintar a tela na hora, mas os campos exclusivos do
   * detalhe ainda não chegaram.
   */
  isPlaceholder: boolean
  /** `Date.now()` da última resolução bem-sucedida. Base do cálculo de stale. */
  updatedAt: number
}

/**
 * Segmento de chave: qualquer valor serializável em JSON.
 *
 * Objetos são aceitos para que filtros entrem direto na chave — a listagem
 * usa `['events', 'list', { page: 2, city: 'SP' }]`. Como `JSON.stringify`
 * preserva a ordem de inserção das propriedades, o mesmo filtro precisa ser
 * montado sempre na mesma ordem para gerar o mesmo hash; por isso os
 * parâmetros são construídos num único lugar (`toQueryParams`).
 */
export type QueryKeyPart =
  | string
  | number
  | boolean
  | null
  | undefined
  | Readonly<Record<string, string | number | boolean | null | undefined>>

export type QueryKey = readonly QueryKeyPart[]

interface Entry<T = unknown> {
  /** Estado imutável. Trocado por um objeto novo a cada mudança. */
  state: QueryState<T>
  listeners: Set<() => void>
  inFlight: Promise<T> | undefined
}

export interface FetchOptions {
  /**
   * Por quanto tempo o dado em cache é considerado fresco, em ms.
   *
   * Dentro da janela, `fetchQuery` devolve o cache e **não** chama a rede —
   * é o que faz a navegação lista → detalhe → voltar não gerar requisição.
   * Fora dela, o dado antigo continua na tela enquanto a revalidação corre em
   * segundo plano (stale-while-revalidate).
   */
  staleTime?: number
  /** Ignora o cache e busca de novo. Usado por `refetch`. */
  force?: boolean
}

const DEFAULT_STALE_TIME = 60_000

/** Serializa a chave. `['event', id]` vira `["event","abc"]`. */
export function hashKey(key: QueryKey): string {
  return JSON.stringify(key)
}

function initialState<T>(): QueryState<T> {
  return {
    data: undefined,
    error: undefined,
    status: 'idle',
    isFetching: false,
    isPlaceholder: false,
    updatedAt: 0,
  }
}

export class QueryCache {
  private readonly entries = new Map<string, Entry>()

  /**
   * Estado devolvido para chaves que ninguém tocou.
   *
   * Precisa ser **a mesma referência** sempre: `useSyncExternalStore` compara
   * o snapshot com `Object.is` e entra em loop infinito de render se receber
   * um objeto novo a cada chamada. Foi o erro mais fácil de cometer aqui.
   */
  private readonly emptyState = Object.freeze(initialState<unknown>())

  private entryFor<T>(hash: string): Entry<T> {
    let entry = this.entries.get(hash)

    if (!entry) {
      entry = { state: initialState<unknown>(), listeners: new Set(), inFlight: undefined }
      this.entries.set(hash, entry)
    }

    return entry as Entry<T>
  }

  /** Valor corrente da chave — o `.value` do BehaviorSubject. */
  getSnapshot<T>(key: QueryKey): QueryState<T> {
    const entry = this.entries.get(hashKey(key))

    return (entry?.state ?? this.emptyState) as QueryState<T>
  }

  /** Inscrição. Devolve a função de cancelamento, como `Subscription.unsubscribe`. */
  subscribe(key: QueryKey, listener: () => void): () => void {
    const entry = this.entryFor(hashKey(key))

    entry.listeners.add(listener)

    return () => {
      entry.listeners.delete(listener)

      /**
       * Sem inscritos, o dado **permanece** no cache. É o `refCount: false` do
       * `shareReplay`: sair da página não joga fora o que já foi buscado —
       * é justamente o que torna a volta instantânea.
       */
    }
  }

  private setState<T>(hash: string, patch: Partial<QueryState<T>>): void {
    const entry = this.entryFor<T>(hash)

    entry.state = { ...entry.state, ...patch }
    entry.listeners.forEach((listener) => listener())
  }

  /**
   * Preenche a chave com um dado que já temos em mãos, sem ir à rede.
   *
   * É o equivalente ao resolver de rota do Angular, ou a um `startWith`: a
   * listagem já traz nome, data, local e imagem do evento, então a tela de
   * detalhe pode pintar na hora e completar o resto depois.
   *
   * `isPlaceholder: true` marca que o dado é parcial — quem consome sabe que
   * ainda vem coisa e não deve, por exemplo, esconder o skeleton dos setores.
   */
  seed<T>(key: QueryKey, data: T, options: { placeholder?: boolean } = {}): void {
    const hash = hashKey(key)
    const entry = this.entryFor<T>(hash)

    // Um dado completo já buscado nunca é rebaixado por um placeholder.
    if (entry.state.status === 'success' && !entry.state.isPlaceholder && options.placeholder) {
      return
    }

    this.setState<T>(hash, {
      data,
      error: undefined,
      status: 'success',
      isPlaceholder: options.placeholder ?? false,
      // Placeholder não conta como "buscado agora": deixamos `updatedAt` em 0
      // para que ele seja sempre considerado velho e dispare a busca real.
      updatedAt: options.placeholder ? 0 : Date.now(),
    })
  }

  /** Já existe dado servível para esta chave? */
  has(key: QueryKey): boolean {
    return this.getSnapshot(key).status === 'success'
  }

  private isFresh(state: QueryState<unknown>, staleTime: number): boolean {
    return (
      state.status === 'success' &&
      !state.isPlaceholder &&
      Date.now() - state.updatedAt < staleTime
    )
  }

  /**
   * Busca com cache, dedupe e revalidação em segundo plano.
   *
   * Três caminhos:
   * 1. **Fresco** — devolve o cache, zero requisições.
   * 2. **Em voo** — devolve a promise existente. Dois componentes pedindo a
   *    mesma chave no mesmo tick geram **uma** chamada, como `shareReplay`.
   * 3. **Velho ou ausente** — busca. Se já havia dado, ele continua na tela
   *    com `isFetching: true`; a troca acontece quando a resposta chega.
   */
  async fetchQuery<T>(
    key: QueryKey,
    fetcher: () => Promise<T>,
    options: FetchOptions = {},
  ): Promise<T> {
    const { staleTime = DEFAULT_STALE_TIME, force = false } = options
    const hash = hashKey(key)
    const entry = this.entryFor<T>(hash)

    if (!force && this.isFresh(entry.state, staleTime)) {
      return entry.state.data as T
    }

    if (entry.inFlight) {
      return entry.inFlight
    }

    this.setState<T>(hash, {
      // Só é `loading` quando não há nada para mostrar. Com dado antigo em
      // tela, o status continua `success` e apenas `isFetching` sobe — é o que
      // evita a tela piscar um spinner sobre conteúdo já visível.
      status: entry.state.data === undefined ? 'loading' : entry.state.status,
      isFetching: true,
      error: undefined,
    })

    const promise = fetcher()
      .then((data) => {
        this.setState<T>(hash, {
          data,
          error: undefined,
          status: 'success',
          isFetching: false,
          isPlaceholder: false,
          updatedAt: Date.now(),
        })

        return data
      })
      .catch((cause: unknown) => {
        const error = cause instanceof Error ? cause : new Error(String(cause))

        this.setState<T>(hash, {
          error,
          // Mantém o dado antigo: falha de revalidação não deve apagar o que o
          // usuário já está lendo.
          status: entry.state.data === undefined ? 'error' : 'success',
          isFetching: false,
        })

        throw error
      })
      .finally(() => {
        this.entryFor<T>(hash).inFlight = undefined
      })

    entry.inFlight = promise

    return promise
  }

  /**
   * Marca como velho sem apagar. O próximo `fetchQuery` busca de novo, mas o
   * dado atual continua disponível para exibição.
   *
   * `prefix: true` invalida tudo que começa com a chave — `['events']`
   * derruba a frescura de todas as listagens, com qualquer filtro.
   */
  invalidate(key: QueryKey, options: { prefix?: boolean } = {}): void {
    const target = hashKey(key)
    const prefixMatch = target.slice(0, -1)

    for (const [hash] of this.entries) {
      const matches = options.prefix ? hash.startsWith(prefixMatch) : hash === target

      if (matches) {
        this.setState(hash, { updatedAt: 0 })
      }
    }
  }

  /** Descarta tudo. Usado no logout e entre testes. */
  clear(): void {
    for (const [, entry] of this.entries) {
      entry.listeners.forEach((listener) => listener())
    }

    this.entries.clear()
  }
}

/**
 * Instância única da aplicação — o "singleton service" do Angular.
 *
 * Testes montam a própria instância de `QueryCache` para não compartilhar
 * estado entre casos.
 */
export const queryCache = new QueryCache()
