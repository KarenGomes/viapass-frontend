import { useState } from 'react';
import { Button } from '@ds';
import styles from './SearchFilters.module.css';

interface SearchFiltersProps {
  onFilter: (filters: { search?: string, city?: string, dateFrom?: string, dateTo?: string }) => void;
}

export const SearchFilters = ({ onFilter }: SearchFiltersProps) => {
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [date, setDate] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onFilter({
      search: search || undefined,
      city: city || undefined,
      dateFrom: date || undefined
    });
  };

  return (
    <form className={styles.container} onSubmit={handleSearch}>
      <div className={styles.inputGroup}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.icon}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <input 
          type="text" 
          placeholder="Buscar experiências..." 
          className={styles.input}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className={styles.divider} />

      <div className={styles.inputGroup}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.icon}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
        <select className={styles.select} value={city} onChange={(e) => setCity(e.target.value)}>
          <option value="">Qualquer lugar</option>
          <option value="São Paulo">São Paulo</option>
          <option value="Rio de Janeiro">Rio de Janeiro</option>
        </select>
      </div>

      <div className={styles.divider} />

      <div className={styles.inputGroup}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={styles.icon}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
        <select className={styles.select} value={date} onChange={(e) => setDate(e.target.value)}>
          <option value="">Qualquer data</option>
          <option value="today">Hoje</option>
          <option value="weekend">Este fim de semana</option>
        </select>
      </div>

      <Button type="submit" variant="primary" className={styles.submitButton}>
        Filtrar
      </Button>
    </form>
  );
};
