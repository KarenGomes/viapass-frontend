import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider, RequireAuth } from '@/shared/auth'
import { MainLayout } from './layouts'
import { HomePage } from '@/features/home'
import { EventDetailPage } from '@/features/events'
import { SeatSelectionPage } from '@/features/booking'
import { CheckoutPage } from '@/features/checkout'
import { PurchaseHistoryPage } from '@/features/orders'
import { MyTicketsPage } from '@/features/tickets'
import { FavoritesPage } from '@/features/favorites'
import { MyEventsPage } from '@/features/organizer'
import { GatePage } from '@/features/gate'
import { LoginModal } from '@/features/auth'
import { RegisterPage } from '@/features/auth'

/**
 * Raiz da aplicação.
 *
 * As rotas se dividem por exigência de sessão e por papel:
 *
 * - **Públicas**: navegar e ver evento.
 * - **Cliente**: comprar, ver ingressos e histórico.
 * - **Organizador**: painel de eventos.
 * - **Portaria**: validação na entrada.
 *
 * `RequireAuth` só garante que há sessão. A restrição por papel de verdade
 * está no `roleGuard` do back-end — o menu esconde o que não interessa, mas
 * quem digitar a URL esbarra na API, que é onde a decisão importa.
 */
export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MainLayout>
          <LoginModal />
          <Routes>
            {/* ── Públicas ── */}
            <Route path="/" element={<HomePage />} />
            <Route path="/eventos/:id" element={<EventDetailPage />} />
            <Route path="/cadastro" element={<RegisterPage />} />

            {/* ── Cliente ── */}
            <Route
              path="/eventos/:id/assentos"
              element={
                <RequireAuth>
                  <SeatSelectionPage />
                </RequireAuth>
              }
            />
            <Route
              path="/checkout/:orderId"
              element={
                <RequireAuth>
                  <CheckoutPage />
                </RequireAuth>
              }
            />
            <Route
              path="/meus-ingressos"
              element={
                <RequireAuth>
                  <MyTicketsPage />
                </RequireAuth>
              }
            />
            <Route
              path="/favoritos"
              element={
                <RequireAuth>
                  <FavoritesPage />
                </RequireAuth>
              }
            />
            <Route
              path="/historico-de-compras"
              element={
                <RequireAuth>
                  <PurchaseHistoryPage />
                </RequireAuth>
              }
            />

            {/* ── Organizador ── */}
            <Route
              path="/meus-eventos"
              element={
                <RequireAuth>
                  <MyEventsPage />
                </RequireAuth>
              }
            />

            {/* ── Portaria ── */}
            <Route
              path="/portaria"
              element={
                <RequireAuth>
                  <GatePage />
                </RequireAuth>
              }
            />
          </Routes>
        </MainLayout>
      </AuthProvider>
    </BrowserRouter>
  )
}
