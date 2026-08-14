import { useMemo, useState, useRef } from 'react';
import { useQuery } from '@/shared/query';
import { Pagination } from '@ds';
import { eventKeys, fetchEventList } from '@/shared/api';
import type { EventsResponse } from '@/shared/api';
import { HeroBanner } from './components/HeroBanner';
import { SearchFilters } from './components/SearchFilters';
import { EventGrid } from '@/shared/components';

import styles from './HomePage.module.css';

interface Filters {
  search?: string;
  city?: string;
  dateFrom?: string;
  dateTo?: string;
}

const PAGE_SIZE = 4;

/** Traduz o filtro da UI ("hoje", "fim de semana") em intervalo de datas. */
function toQueryParams(page: number, filters: Filters): Record<string, string | number> {
  const params: Record<string, string | number> = { page, size: PAGE_SIZE };

  if (filters.search) params.search = filters.search;
  if (filters.city) params.city = filters.city;

  if (filters.dateFrom === 'today') {
    const today = new Date().toISOString().split('T')[0] ?? '';
    params.dateFrom = today;
    params.dateTo = today;
  } else if (filters.dateFrom === 'weekend') {
    const today = new Date();
    const friday = new Date(today);
    friday.setDate(today.getDate() + ((5 - today.getDay() + 7) % 7));
    const sunday = new Date(friday);
    sunday.setDate(friday.getDate() + 2);

    params.dateFrom = friday.toISOString().split('T')[0] ?? '';
    params.dateTo = sunday.toISOString().split('T')[0] ?? '';
  }

  return params;
}

export const HomePage = () => {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Filters>({});

  const params = useMemo(() => toQueryParams(page, filters), [page, filters]);

  /**
   * A listagem passa pelo cache.
   *
   * Dois efeitos: paginar para frente e voltar não refaz a requisição dentro
   * da janela de frescura, e cada item devolvido semeia o cache do detalhe
   * (ver `fetchEventList`) — o que faz a página do evento abrir já com
   * conteúdo em vez de spinner.
   */
  const { data, status } = useQuery<EventsResponse>(
    eventKeys.list(params),
    () => fetchEventList(params),
  );

  const prevData = useRef<EventsResponse | undefined>(undefined);
  if (data) {
    prevData.current = data;
  }

  const displayData = data ?? prevData.current;

  const events = displayData?.data ?? [];
  const meta = displayData?.meta ?? { page, size: PAGE_SIZE, totalItems: 0, totalPages: 0 };

  /**
   * O carrossel usa sempre os primeiros eventos sem filtro, e por isso tem a
   * própria query: se derivasse da listagem filtrada, aplicar um filtro
   * esvaziaria o banner do topo.
   */
  const { data: featured } = useQuery<EventsResponse>(
    eventKeys.list({ page: 1, size: 3 }),
    () => fetchEventList({ page: 1, size: 3 }),
  );

  const handleFilter = (newFilters: Filters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleClear = () => {
    setFilters({});
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  return (
    <div className={styles.homeContainer}>
      {/* O banner fica no topo em qualquer situação, com ou sem filtro: é o
          destaque fixo da home, e sumir com ele fazia a página saltar. */}
      <HeroBanner events={featured?.data ?? []} />

      <SearchFilters
        value={filters}
        onFilter={handleFilter}
        onClear={handleClear}
        resultCount={data ? meta.totalItems : undefined}
      />

      {/* `isFetching` e não `status`: com dado antigo em tela, a revalidação
          não deve trocar o conteúdo por um esqueleto. */}
      <EventGrid
        events={events}
        isLoading={status === 'loading' && !displayData}
        title="Encontre mais eventos"
        subtitle="Utilize os filtros para encontrar experiências que combinem com você."
      />
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        onPageChange={handlePageChange}
        label="Eventos"
      />
    </div>
  );
};
