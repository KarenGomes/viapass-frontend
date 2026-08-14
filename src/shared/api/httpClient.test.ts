import { describe, expect, it } from 'vitest'
import { resolveAssetUrl } from './httpClient'

/**
 * `VITE_API_URL` é lida no build e vem de painel de hospedagem, colada à mão.
 * A barra final sobra com frequência — e, como as rotas já começam com `/api`,
 * ela produzia `https://host//api/events`, que o Express responde com 404.
 * Um caractere invisível derrubava a aplicação inteira em produção.
 *
 * O valor efetivo é fixado no import do módulo, então aqui se testa o que
 * `resolveAssetUrl` monta a partir dele: a mesma base normalizada usada pelas
 * requisições.
 */
describe('resolveAssetUrl', () => {
  it('não gera barra dupla ao montar o endereço', () => {
    expect(resolveAssetUrl('/uploads/capa.png')).not.toMatch(/[^:]\/\//)
  })

  it('prefixa caminho relativo com a origem da API', () => {
    expect(resolveAssetUrl('/uploads/capa.png')).toMatch(/\/uploads\/capa\.png$/)
  })

  it('aceita caminho sem barra inicial', () => {
    expect(resolveAssetUrl('uploads/capa.png')).toMatch(/\/uploads\/capa\.png$/)
  })

  it.each([
    'https://exemplo.test/imagem.png',
    'http://exemplo.test/imagem.png',
    'data:image/png;base64,iVBORw0KGgo=',
    'blob:http://localhost/abc-123',
  ])('deixa %s intacto — já é endereço completo', (url) => {
    expect(resolveAssetUrl(url)).toBe(url)
  })

  it.each([null, undefined, ''])('devolve undefined para %p', (url) => {
    expect(resolveAssetUrl(url)).toBeUndefined()
  })
})
