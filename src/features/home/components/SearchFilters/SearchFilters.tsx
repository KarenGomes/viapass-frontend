import { useEffect, useMemo, useState } from 'react'
import { Button, Icon } from '@ds'
import { useQuery } from '@/shared/query'
import { eventKeys, fetchEventLocations, type EventLocation } from '@/shared/api'
import styles from './SearchFilters.module.css'

export interface HomeFilters {
  search?: string
  city?: string
  dateFrom?: string
  dateTo?: string
}

interface SearchFiltersProps {
  /** Filtros aplicados no momento — o componente reflete o estado da página. */
  value: HomeFilters
  onFilter: (filters: HomeFilters) => void
  onClear: () => void
  /** Quantos eventos o filtro atual devolveu, para o resumo. */
  resultCount?: number
}

export const SearchFilters = ({ value, onFilter, onClear }: SearchFiltersProps) => {
  const [search, setSearch] = useState(value.search ?? '')
  const [city, setCity] = useState(value.city ?? '')
  const [date, setDate] = useState(value.dateFrom ?? '')

  /**
   * As cidades vêm do banco, não de uma lista fixa.
   *
   * Antes eram dois `<option>` escritos à mão — um organizador publicando em
   * Recife ficava invisível no filtro até alguém editar o código. O endpoint
   * só devolve cidades com evento publicado, então o filtro nunca oferece uma
   * opção que retorna vazio.
   */
  const { data: locations } = useQuery<{ data: EventLocation[] }>(
    eventKeys.locations(),
    fetchEventLocations,
    { staleTime: 5 * 60_000 },
  )

  // Filtro alterado por fora (ex.: "limpar") precisa refletir nos campos.
  useEffect(() => {
    setSearch(value.search ?? '')
    setCity(value.city ?? '')
    setDate(value.dateFrom ?? '')
  }, [value.search, value.city, value.dateFrom])

  const hasActiveFilters = useMemo(
    () => Boolean(value.search || value.city || value.dateFrom),
    [value.search, value.city, value.dateFrom],
  )

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    onFilter({
      search: search.trim() || undefined,
      city: city || undefined,
      dateFrom: date || undefined,
    })
  }

  return (
    <div className={styles.wrapper}>
      <form className={styles.container} onSubmit={handleSubmit} role="search">
        <div className={styles.inputGroup}>
          <span className={styles.icon} aria-hidden="true">
            <Icon name="search" size="sm" />
          </span>
          <input
            type="search"
            placeholder="Buscar experiências..."
            className={styles.input}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Buscar eventos"
          />
        </div>

        <div className={styles.divider} />

        <div className={styles.inputGroup}>
          <span className={styles.icon} aria-hidden="true">
            <Icon name="pin" size="sm" />
          </span>
          <select
            className={styles.select}
            value={city}
            onChange={(event) => setCity(event.target.value)}
            aria-label="Filtrar por local"
          >
            <option value="">Qualquer lugar</option>
            {locations?.data.map((location) => (
              <option key={`${location.city}-${location.stateCode}`} value={location.city}>
                {location.city}
                {location.stateCode ? ` - ${location.stateCode}` : ''} ({location.eventCount})
              </option>
            ))}
          </select>
        </div>

        <div className={styles.divider} />

        <div className={styles.inputGroup}>
          <span className={styles.icon} aria-hidden="true">
            <Icon name="calendar" size="sm" />
          </span>
          <select
            className={styles.select}
            value={date}
            onChange={(event) => setDate(event.target.value)}
            aria-label="Filtrar por data"
          >
            <option value="">Qualquer data</option>
            <option value="today">Hoje</option>
            <option value="weekend">Este fim de semana</option>
          </select>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={`${styles.clearButton} ${!hasActiveFilters ? styles.hidden : ''}`}
            onClick={onClear}
            disabled={!hasActiveFilters}
            aria-hidden={!hasActiveFilters}
          >
            Limpar filtro
          </button>
          <Button type="submit" variant="primary" className={styles.submitButton}>
            Filtrar
          </Button>
        </div>
      </form>


    </div>
  )
}
