import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuth } from './AuthContext'

interface RequireAuthProps {
  children: ReactNode
}

/**
 * Protege rotas que exigem login.
 *
 * Três comportamentos importam aqui:
 *
 * 1. **Espera a sessão resolver.** O `AuthProvider` tenta renovar o token no
 *    boot; renderizar antes disso mandaria para o login quem já está logado,
 *    num piscar de tela a cada F5.
 * 2. **Guarda o destino.** A rota pretendida vai em `state.from`, e o modal de
 *    login devolve o usuário para lá depois de autenticar. Sem isso, quem
 *    clica em "comprar" e faz login cai na home e precisa refazer o caminho.
 * 3. **Abre o modal, não uma página.** O login deste projeto é modal; mandar
 *    para uma rota `/login` inexistente quebraria o fluxo.
 */
export function RequireAuth({ children }: RequireAuthProps) {
  const { isAuthenticated, isLoading, openLoginModal } = useAuth()
  const location = useLocation()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      openLoginModal()
    }
  }, [isLoading, isAuthenticated, openLoginModal])

  if (isLoading) {
    // Sessão ainda sendo verificada. Sem placeholder aqui o usuário logado vê
    // a home aparecer e sumir.
    return null
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace state={{ from: location.pathname + location.search }} />
  }

  return <>{children}</>
}
