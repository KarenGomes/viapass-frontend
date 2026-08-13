import { useEffect, useRef, useState } from 'react'
import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '../../utils'
import styles from './DropdownMenu.module.css'

export interface DropdownMenuProps {
  trigger: ReactNode
  children: ReactNode
  align?: 'left' | 'right'
}

export function DropdownMenu({ trigger, children, align = 'left' }: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const toggle = () => setIsOpen((prev) => !prev)

  return (
    <div className={styles.container} ref={containerRef}>
      <div onClick={toggle} className={styles.triggerWrapper} data-testid="dropdown-trigger">
        {trigger}
      </div>
      {isOpen && (
        <div className={styles.menu} data-align={align}>
          {children}
        </div>
      )}
    </div>
  )
}

export interface DropdownMenuItemProps extends HTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode
}

export function DropdownMenuItem({ icon, children, className, onClick, ...rest }: DropdownMenuItemProps) {
  return (
    <button className={cx(styles.item, className)} onClick={onClick} {...rest} type="button">
      {icon && <span className={styles.icon}>{icon}</span>}
      <span className={styles.label}>{children}</span>
    </button>
  )
}
