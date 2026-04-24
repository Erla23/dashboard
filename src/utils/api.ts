import { ALL_USERS } from '../data/users';
import type { User, FilterState, SortState, FetchResult } from '../types';

function filterUsers(users: User[], filters: FilterState): User[] {
  return users.filter((u) => {
    const searchLower = filters.search.toLowerCase().trim();
    if (searchLower) {
      const matchesSearch =
        u.name.toLowerCase().includes(searchLower) ||
        u.email.toLowerCase().includes(searchLower) ||
        u.department.toLowerCase().includes(searchLower) ||
        u.country.toLowerCase().includes(searchLower);
      if (!matchesSearch) return false;
    }
    if (filters.status !== 'all' && u.status !== filters.status) return false;
    if (filters.role !== 'all' && u.role !== filters.role) return false;
    return true;
  });
}

function sortUsers(users: User[], sort: SortState): User[] {
  if (!sort.column || !sort.direction) return users;
  return [...users].sort((a, b) => {
    const aVal = a[sort.column!];
    const bVal = b[sort.column!];
    let cmp = 0;
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      cmp = aVal - bVal;
    } else {
      cmp = String(aVal).localeCompare(String(bVal));
    }
    return sort.direction === 'asc' ? cmp : -cmp;
  });
}

export interface FetchUsersParams {
  filters: FilterState;
  sort: SortState;
  page: number;
  pageSize: number;
  signal?: AbortSignal;
}

export async function fetchUsers({
  filters,
  sort,
  page,
  pageSize,
  signal,
}: FetchUsersParams): Promise<FetchResult> {
  // Simulate network delay (100–300ms)
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(resolve, 100 + Math.random() * 200);
    signal?.addEventListener('abort', () => {
      clearTimeout(timeout);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });

  if (signal?.aborted) {
    throw new DOMException('Aborted', 'AbortError');
  }

  const filtered = filterUsers(ALL_USERS, filters);
  const sorted = sortUsers(filtered, sort);
  const start = (page - 1) * pageSize;
  const data = sorted.slice(start, start + pageSize);

  return { data, total: filtered.length };
}
