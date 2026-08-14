import styles from './Footer.module.css'

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.logo}>ViaPass</div>
        <div className={styles.copy}>
          <p>© 2026 ViaPass. A Arte do Convite.</p>
          <p>Dados fornecidos por Ticketmaster Discovery API</p>
        </div>
      </div>
    </footer>
  )
}
