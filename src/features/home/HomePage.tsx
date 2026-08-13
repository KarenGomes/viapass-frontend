import { useEffect, useState } from 'react';
import { httpClient as api } from '@/shared/api';
import type { EventsResponse, EventSummary } from './types';
import { HeroBanner } from './components/HeroBanner';
import { SearchFilters } from './components/SearchFilters';
import { EventGrid } from './components/EventGrid';
import { Pagination } from './components/Pagination';
import styles from './HomePage.module.css';

interface Filters {
  search?: string;
  city?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const HomePage = () => {
  const [events, setEvents] = useState<EventSummary[]>([]);
  const [heroBannerEvents, setHeroBannerEvents] = useState<EventSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, size: 4, totalItems: 0, totalPages: 0 });
  const [filters, setFilters] = useState<Filters>({});

  const fetchEvents = async (page: number, currentFilters: Filters) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('size', '4');
      
      const { search, city, dateFrom } = currentFilters;
      
      if (search) params.append('search', search);
      if (city) params.append('city', city);
      if (dateFrom) {
        if (dateFrom === 'today') {
          const today = new Date().toISOString().split('T')[0] || '';
          params.append('dateFrom', today);
          params.append('dateTo', today);
        } else if (currentFilters.dateFrom === 'weekend') {
          // Simplification for the example
          const today = new Date();
          const friday = new Date(today);
          friday.setDate(today.getDate() + (5 - today.getDay()));
          const sunday = new Date(friday);
          sunday.setDate(friday.getDate() + 2);
          
          params.append('dateFrom', friday.toISOString().split('T')[0] || '');
          params.append('dateTo', sunday.toISOString().split('T')[0] || '');
        }
      }

      const response = await api.get<EventsResponse>(`/api/events?${params.toString()}`);
      
      setEvents(response.data);
      setMeta(response.meta);
      
      if (page === 1 && !search && !city && !dateFrom) {
        setHeroBannerEvents(response.data.slice(0, 3));
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(1, filters);
  }, [filters]);

  const handleFilter = (newFilters: Filters) => {
    setFilters(newFilters);
  };

  const handlePageChange = (page: number) => {
    fetchEvents(page, filters);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  return (
    <div className={styles.homeContainer}>
      <HeroBanner events={heroBannerEvents} />
      <SearchFilters onFilter={handleFilter} />
      <EventGrid events={events} isLoading={isLoading} />
      <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={handlePageChange} />
    </div>
  );
};
