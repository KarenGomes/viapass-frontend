import { useAuth } from '@/shared/auth'
import { DropdownMenu, Divider } from '@ds'
import styles from './Header.module.css'

function UserIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="5" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </svg>
  )
}

export function Header() {
  const { isAuthenticated, openLoginModal, logout } = useAuth()

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.logo}>ViaPass</div>
        <div className={styles.actions}>
          {isAuthenticated ? (
            <DropdownMenu
              trigger={
                <button className={styles.userButton}>
                  <UserIcon />
                  <span>Perfil</span>
                </button>
              }
            >
              <button className={styles.menuItem}>Meus pedidos</button>
              <button className={styles.menuItem}>Eventos favoritados</button>
              <Divider />
              <button className={styles.menuItem} onClick={logout}>Sair</button>
            </DropdownMenu>
          ) : (
            <button className={styles.userButton} onClick={openLoginModal}>
              <UserIcon />
              <span>Fazer login</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
