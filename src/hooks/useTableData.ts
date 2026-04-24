import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchUsers } from '../utils/api';
import { useDebounce } from './useDebounce';
import type { User, FilterState, SortState, PaginationState } from '../types';

interface UseTableDataReturn {
  data: User[];
  total: number;
  loading: boolean;
  error: string | null;
  filters: FilterState;
  sort: SortState;
  pagination: PaginationState;
  setSearch: (search: string) => void;
  setStatus: (status: FilterState['status']) => void;
  setRole: (role: FilterState['role']) => void;
  setSort: (column: keyof User) => void;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
  retry: () => void;
}

const DEFAULT_FILTERS: FilterState = { search: '', status: 'all', role: 'all' };
const DEFAULT_SORT: SortState = { column: null, direction: null };
const DEFAULT_PAGINATION: PaginationState = { page: 1, pageSize: 10 };

export function useTableData(): UseTableDataReturn {
  const [rawSearch, setRawSearch] = useState('');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortState>(DEFAULT_SORT);
  const [pagination, setPagination] = useState<PaginationState>(DEFAULT_PAGINATION);

  const [data, setData] = useState<User[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const debouncedSearch = useDebounce(rawSearch, 350);

  // Sync debounced search into filters and reset to page 1
  useEffect(() => {
    setFilters((f) => ({ ...f, search: debouncedSearch }));
    setPagination((p) => ({ ...p, page: 1 }));
  }, [debouncedSearch]);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // Cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    fetchUsers({ filters, sort, page: pagination.page, pageSize: pagination.pageSize, signal: controller.signal })
      .then(({ data, total }) => {
        setData(data);
        setTotal(total);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(err instanceof Error ? err.message : 'Something went wrong');
        setLoading(false);
      });

    return () => controller.abort();
  }, [filters, sort, pagination, retryCount]);

  const handleSetSort = useCallback((column: keyof User) => {
    setSort((prev) => {
      if (prev.column !== column) return { column, direction: 'asc' };
      if (prev.direction === 'asc') return { column, direction: 'desc' };
      return { column: null, direction: null };
    });
    setPagination((p) => ({ ...p, page: 1 }));
  }, []);

  const handleSetStatus = useCallback((status: FilterState['status']) => {
    setFilters((f) => ({ ...f, status }));
    setPagination((p) => ({ ...p, page: 1 }));
  }, []);

  const handleSetRole = useCallback((role: FilterState['role']) => {
    setFilters((f) => ({ ...f, role }));
    setPagination((p) => ({ ...p, page: 1 }));
  }, []);

  const handleSetPageSize = useCallback((pageSize: number) => {
    setPagination({ page: 1, pageSize });
  }, []);

  return {
    data,
    total,
    loading,
    error,
    filters,
    sort,
    pagination,
    setSearch: setRawSearch,
    setStatus: handleSetStatus,
    setRole: handleSetRole,
    setSort: handleSetSort,
    setPage: (page) => setPagination((p) => ({ ...p, page })),
    setPageSize: handleSetPageSize,
    retry: () => setRetryCount((c) => c + 1),
  };
}
