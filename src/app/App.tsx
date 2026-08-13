import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '@/shared/auth'
import { MainLayout } from './layouts'
import { HomePage } from '@/features/home'
import { LoginModal } from '@/features/auth'
import { RegisterPage } from '@/features/auth'

/**
 * Raiz da aplicação.
 *
 * Monta o router, o provider de autenticação e o layout principal.
 * O LoginModal é renderizado globalmente (controlado pelo AuthContext).
 */
export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MainLayout>
          <LoginModal />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/cadastro" element={<RegisterPage />} />
          </Routes>
        </MainLayout>
      </AuthProvider>
    </BrowserRouter>
  )
}
