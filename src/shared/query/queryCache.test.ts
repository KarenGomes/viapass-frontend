import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QueryCache, hashKey } from './queryCache'

/**
 * O cache é a peça de onde vem a sensação de "a página abriu na hora".
 * Se ele errar, o sintoma é sutil: requisição a mais (lento) ou dado velho
 * grudado na tela (errado). Daí o peso dos testes de dedupe e de frescura.
 */

describe('hashKey', () => {
  it('gera a mesma chave para o mesmo conteúdo', () => {
    expect(hashKey(['events', 'detail', 'abc'])).toBe(hashKey(['events', 'detail', 'abc']))
  })

  it('distingue chaves diferentes', () => {
    expect(hashKey(['events', 'a'])).not.toBe(hashKey(['events', 'b']))
  })

  it('aceita objeto de filtros como segmento', () => {
    expect(hashKey(['events', { page: 1 }])).toBe(hashKey(['events', { page: 1 }]))
    expect(hashKey(['events', { page: 1 }])).not.toBe(hashKey(['events', { page: 2 }]))
  })
})

describe('QueryCache', () => {
  let cache: QueryCache

  beforeEach(() => {
    cache = new QueryCache()
    vi.useRealTimers()
  })

  describe('estado inicial', () => {
    it('devolve estado ocioso para chave desconhecida', () => {
      expect(cache.getSnapshot(['nada'])).toMatchObject({
        data: undefined,
        status: 'idle',
        isFetching: false,
      })
    })

    it('devolve a MESMA referência para chave vazia', () => {
      // Referência instável aqui põe o useSyncExternalStore em loop de render.
      expect(cache.getSnapshot(['nada'])).toBe(cache.getSnapshot(['outra']))
    })
  })

  describe('fetchQuery', () => {
    it('busca e guarda o resultado', async () => {
      const fetcher = vi.fn().mockResolvedValue({ id: 1 })

      await cache.fetchQuery(['item'], fetcher)

      expect(fetcher).toHaveBeenCalledOnce()
      expect(cache.getSnapshot(['item'])).toMatchObject({
        data: { id: 1 },
        status: 'success',
        isFetching: false,
      })
    })

    it('não busca de novo enquanto o dado está fresco', async () => {
      const fetcher = vi.fn().mockResolvedValue('valor')

      await cache.fetchQuery(['item'], fetcher, { staleTime: 60_000 })
      await cache.fetchQuery(['item'], fetcher, { staleTime: 60_000 })
      await cache.fetchQuery(['item'], fetcher, { staleTime: 60_000 })

      expect(fetcher).toHaveBeenCalledOnce()
    })

    it('busca de novo quando o dado envelheceu', async () => {
      const fetcher = vi.fn().mockResolvedValue('valor')

      await cache.fetchQuery(['item'], fetcher, { staleTime: 0 })
      await cache.fetchQuery(['item'], fetcher, { staleTime: 0 })

      expect(fetcher).toHaveBeenCalledTimes(2)
    })

    it('força a busca com { force: true }', async () => {
      const fetcher = vi.fn().mockResolvedValue('valor')

      await cache.fetchQuery(['item'], fetcher, { staleTime: 60_000 })
      await cache.fetchQuery(['item'], fetcher, { staleTime: 60_000, force: true })

      expect(fetcher).toHaveBeenCalledTimes(2)
    })

    it('deduplica chamadas simultâneas — é o shareReplay', async () => {
      let resolve: (value: string) => void = () => undefined
      const fetcher = vi.fn().mockReturnValue(
        new Promise<string>((r) => {
          resolve = r
        }),
      )

      const first = cache.fetchQuery(['item'], fetcher)
      const second = cache.fetchQuery(['item'], fetcher)
      const third = cache.fetchQuery(['item'], fetcher)

      resolve('valor')

      expect(await Promise.all([first, second, third])).toEqual(['valor', 'valor', 'valor'])
      expect(fetcher).toHaveBeenCalledOnce()
    })

    it('permite nova busca depois que a anterior terminou', async () => {
      const fetcher = vi.fn().mockResolvedValue('valor')

      await cache.fetchQuery(['item'], fetcher, { staleTime: 0 })
      await cache.fetchQuery(['item'], fetcher, { staleTime: 0 })

      expect(fetcher).toHaveBeenCalledTimes(2)
    })

    it('marca loading só quando não há nada para mostrar', async () => {
      const states: string[] = []
      cache.subscribe(['item'], () => states.push(cache.getSnapshot(['item']).status))

      await cache.fetchQuery(['item'], () => Promise.resolve('a'), { staleTime: 0 })
      await cache.fetchQuery(['item'], () => Promise.resolve('b'), { staleTime: 0 })

      // Primeira busca passa por loading; a segunda mantém success com dado em tela.
      expect(states[0]).toBe('loading')
      expect(states).not.toContain('idle')
      expect(states.slice(2)).not.toContain('loading')
    })

    it('sinaliza isFetching durante a revalidação, sem apagar o dado', async () => {
      await cache.fetchQuery(['item'], () => Promise.resolve('antigo'), { staleTime: 0 })

      const pending = cache.fetchQuery(['item'], () => Promise.resolve('novo'), { staleTime: 0 })
      const during = cache.getSnapshot<string>(['item'])

      expect(during.isFetching).toBe(true)
      expect(during.data).toBe('antigo')

      await pending
      expect(cache.getSnapshot<string>(['item']).data).toBe('novo')
    })
  })

  describe('erro', () => {
    it('registra o erro quando não havia dado', async () => {
      const fetcher = vi.fn().mockRejectedValue(new Error('falhou'))

      await expect(cache.fetchQuery(['item'], fetcher)).rejects.toThrow('falhou')

      expect(cache.getSnapshot(['item'])).toMatchObject({
        status: 'error',
        isFetching: false,
      })
    })

    it('mantém o dado anterior quando a revalidação falha', async () => {
      await cache.fetchQuery(['item'], () => Promise.resolve('bom'), { staleTime: 0 })

      await expect(
        cache.fetchQuery(['item'], () => Promise.reject(new Error('rede')), { staleTime: 0 }),
      ).rejects.toThrow('rede')

      const state = cache.getSnapshot<string>(['item'])
      // Falha de rede não pode apagar o que o usuário está lendo.
      expect(state.data).toBe('bom')
      expect(state.status).toBe('success')
      expect(state.error?.message).toBe('rede')
    })

    it('converte rejeição não-Error em Error', async () => {
      await expect(
        cache.fetchQuery(['item'], () => Promise.reject('texto solto')),
      ).rejects.toBeInstanceOf(Error)
    })
  })

  describe('seed — o priming vindo da listagem', () => {
    it('preenche a chave sem ir à rede', () => {
      cache.seed(['item'], { id: 1 })

      expect(cache.getSnapshot(['item'])).toMatchObject({ data: { id: 1 }, status: 'success' })
    })

    it('placeholder é marcado e continua sendo revalidado', async () => {
      const fetcher = vi.fn().mockResolvedValue({ id: 1, completo: true })

      cache.seed(['item'], { id: 1 }, { placeholder: true })
      expect(cache.getSnapshot(['item']).isPlaceholder).toBe(true)

      // Mesmo com staleTime longo, um placeholder nunca conta como fresco.
      await cache.fetchQuery(['item'], fetcher, { staleTime: 60_000 })

      expect(fetcher).toHaveBeenCalledOnce()
      expect(cache.getSnapshot(['item'])).toMatchObject({
        data: { id: 1, completo: true },
        isPlaceholder: false,
      })
    })

    it('não rebaixa dado completo para placeholder', async () => {
      await cache.fetchQuery(['item'], () => Promise.resolve({ completo: true }))

      cache.seed(['item'], { parcial: true }, { placeholder: true })

      expect(cache.getSnapshot(['item'])).toMatchObject({
        data: { completo: true },
        isPlaceholder: false,
      })
    })

    it('seed sem placeholder conta como fresco e evita a busca', async () => {
      const fetcher = vi.fn().mockResolvedValue('rede')

      cache.seed(['item'], 'local')
      await cache.fetchQuery(['item'], fetcher, { staleTime: 60_000 })

      expect(fetcher).not.toHaveBeenCalled()
    })
  })

  describe('inscrição', () => {
    it('avisa os inscritos a cada mudança', async () => {
      const listener = vi.fn()
      cache.subscribe(['item'], listener)

      await cache.fetchQuery(['item'], () => Promise.resolve('valor'))

      expect(listener).toHaveBeenCalled()
    })

    it('para de avisar após cancelar', async () => {
      const listener = vi.fn()
      const unsubscribe = cache.subscribe(['item'], listener)

      unsubscribe()
      await cache.fetchQuery(['item'], () => Promise.resolve('valor'))

      expect(listener).not.toHaveBeenCalled()
    })

    it('mantém o dado após o último inscrito sair — é o refCount:false', async () => {
      const unsubscribe = cache.subscribe(['item'], () => undefined)
      await cache.fetchQuery(['item'], () => Promise.resolve('valor'))

      unsubscribe()

      // Sair da página não pode jogar fora o cache: é o que torna a volta instantânea.
      expect(cache.getSnapshot<string>(['item']).data).toBe('valor')
    })

    it('isola inscritos de chaves diferentes', async () => {
      const listener = vi.fn()
      cache.subscribe(['a'], listener)

      await cache.fetchQuery(['b'], () => Promise.resolve('valor'))

      expect(listener).not.toHaveBeenCalled()
    })
  })

  describe('invalidate', () => {
    it('força nova busca sem apagar o dado', async () => {
      const fetcher = vi.fn().mockResolvedValue('valor')

      await cache.fetchQuery(['item'], fetcher, { staleTime: 60_000 })
      cache.invalidate(['item'])

      expect(cache.getSnapshot<string>(['item']).data).toBe('valor')

      await cache.fetchQuery(['item'], fetcher, { staleTime: 60_000 })
      expect(fetcher).toHaveBeenCalledTimes(2)
    })

    it('invalida por prefixo', async () => {
      const a = vi.fn().mockResolvedValue('a')
      const b = vi.fn().mockResolvedValue('b')

      await cache.fetchQuery(['events', 'list', 1], a, { staleTime: 60_000 })
      await cache.fetchQuery(['events', 'list', 2], b, { staleTime: 60_000 })

      cache.invalidate(['events'], { prefix: true })

      await cache.fetchQuery(['events', 'list', 1], a, { staleTime: 60_000 })
      await cache.fetchQuery(['events', 'list', 2], b, { staleTime: 60_000 })

      expect(a).toHaveBeenCalledTimes(2)
      expect(b).toHaveBeenCalledTimes(2)
    })
  })

  it('clear descarta tudo e avisa os inscritos', async () => {
    const listener = vi.fn()
    await cache.fetchQuery(['item'], () => Promise.resolve('valor'))
    cache.subscribe(['item'], listener)

    cache.clear()

    expect(cache.getSnapshot(['item']).status).toBe('idle')
    expect(listener).toHaveBeenCalled()
  })
})
