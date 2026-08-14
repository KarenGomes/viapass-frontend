import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '../../utils'
import { Icon, type IconName } from '../Icon'
import styles from './Alert.module.css'

export type AlertTone = 'info' | 'warning' | 'danger' | 'success'

/**
 * `title` é redefinido: o atributo nativo é uma `string` que vira tooltip do
 * navegador, e aqui ele é o cabeçalho visível do aviso.
 */
export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone
  /** Primeira linha, em destaque. Omitida, o corpo aparece sozinho. */
  title?: ReactNode
  children: ReactNode
}

/**
 * Aviso em bloco, para o que o usuário precisa ler antes de agir.
 *
 * Difere do `Badge`, que rotula um item, e do `Text tone="danger"`, que colore
 * uma frase solta: aqui o recado ganha fundo, ícone e função de marco na
 * página — é o formato certo quando ignorar o texto leva a uma compra que não
 * é o que a pessoa esperava.
 *
 * `role="status"` no tom de aviso e `role="alert"` no de erro: o primeiro é
 * anunciado sem interromper o que o leitor de tela está lendo, o segundo
 * interrompe. Aviso que sempre interrompe ensina a ignorar o aviso.
 */
export function Alert({ tone = 'info', title, children, className, ...rest }: AlertProps) {
  const icon: Record<AlertTone, IconName> = {
    info: 'alert',
    warning: 'alert',
    danger: 'alert',
    success: 'check',
  }

  return (
    <div
      className={cx(styles.alert, className)}
      data-tone={tone}
      role={tone === 'danger' ? 'alert' : 'status'}
      {...rest}
    >
      <Icon name={icon[tone]} size="sm" className={styles.icon} />

      <div className={styles.content}>
        {title && <strong className={styles.title}>{title}</strong>}
        <span className={styles.body}>{children}</span>
      </div>
    </div>
  )
}
