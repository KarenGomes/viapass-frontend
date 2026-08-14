import { Link } from 'react-router-dom'
import { useAuth } from '@/shared/auth'
import { DropdownMenu, Divider, Icon } from '@ds'
import styles from './Header.module.css'

/**
 * Itens do menu por papel.
 *
 * Declarados como dado, não como JSX condicional encadeado: com três papéis e
 * itens sobrepostos, o `&&` aninhado vira ilegível na terceira adição.
 *
 * O menu é conveniência, não segurança — quem souber a URL alcança a rota do
 * mesmo jeito. A proteção real está no `RequireAuth` e, principalmente, no
 * `roleGuard` do back-end.
 */
const MENU_BY_ROLE: Record<string, Array<{ to: string; label: string }>> = {
  client: [
    { to: '/meus-ingressos', label: 'Meus ingressos' },
    { to: '/favoritos', label: 'Eventos favoritados' },
    { to: '/historico-de-compras', label: 'Histórico de compras' },
  ],
  organizer: [{ to: '/meus-eventos', label: 'Meus eventos' }],
  gate: [{ to: '/portaria', label: 'Validar ingressos' }],
}

export function Header() {
  const { isAuthenticated, user, openLoginModal, logout } = useAuth()
  const items = MENU_BY_ROLE[user?.role ?? 'client'] ?? []

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link to="/" className={styles.logo}>
          ViaPass
        </Link>

        <div className={styles.actions}>
          {isAuthenticated && user?.role === 'organizer' && (
            <Link to="/meus-eventos" className={styles.headerLink}>Meus eventos</Link>
          )}
          {isAuthenticated && user?.role === 'gate' && (
            <Link to="/portaria" className={styles.headerLink}>Validar ingressos</Link>
          )}
          {isAuthenticated ? (
            <DropdownMenu
              align="right"
              trigger={
                <button className={styles.userButton}>
                  <Icon name="user" size="md" />
                  <span className={styles.userLabel}>{user?.name?.split(' ')[0] ?? 'Perfil'}</span>
                </button>
              }
            >
              {items.map((item) => (
                <Link key={item.to} to={item.to} className={styles.menuItem}>
                  {item.label}
                </Link>
              ))}
              <Divider />
              <button className={styles.menuItem} onClick={logout}>
                Sair
              </button>
            </DropdownMenu>
          ) : (
            <button className={styles.userButton} onClick={openLoginModal}>
              <Icon name="user" size="md" />
              <span className={styles.userLabel}>Fazer login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
