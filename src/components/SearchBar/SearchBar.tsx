import { memo, useCallback, useRef } from 'react';
import type { FilterState } from '../../types';
import styles from './SearchBar.module.css';

interface Props {
  search: string;
  status: FilterState['status'];
  role: FilterState['role'];
  onSearch: (v: string) => void;
  onStatus: (v: FilterState['status']) => void;
  onRole: (v: FilterState['role']) => void;
}

const statuses: Array<{ value: FilterState['status']; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'pending', label: 'Pending' },
  { value: 'blocked', label: 'Blocked' },
];

const roles: Array<{ value: FilterState['role']; label: string }> = [
  { value: 'all', label: 'All roles' },
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
  { value: 'moderator', label: 'Moderator' },
  { value: 'viewer', label: 'Viewer' },
];

export const SearchBar = memo(({ search, status, role, onSearch, onStatus, onRole }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = useCallback(() => {
    onSearch('');
    inputRef.current?.focus();
  }, [onSearch]);

  return (
    <div className={styles.wrapper} role="search">
      <div className={styles.searchWrap}>
        <label htmlFor="table-search" className="sr-only">Search users</label>
        <span className={styles.icon} aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
        </span>
        <input
          ref={inputRef}
          id="table-search"
          type="search"
          className={styles.input}
          placeholder="Search by name, email, department…"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          aria-label="Search users"
          autoComplete="off"
        />
        {search && (
          <button className={styles.clear} onClick={handleClear} aria-label="Clear search">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        )}
      </div>

      <div className={styles.filters}>
        <div className={styles.selectWrap}>
          <label htmlFor="filter-status" className="sr-only">Filter by status</label>
          <select
            id="filter-status"
            className={styles.select}
            value={status}
            onChange={(e) => onStatus(e.target.value as FilterState['status'])}
          >
            {statuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <span className={styles.chevron} aria-hidden="true">▾</span>
        </div>

        <div className={styles.selectWrap}>
          <label htmlFor="filter-role" className="sr-only">Filter by role</label>
          <select
            id="filter-role"
            className={styles.select}
            value={role}
            onChange={(e) => onRole(e.target.value as FilterState['role'])}
          >
            {roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
          <span className={styles.chevron} aria-hidden="true">▾</span>
        </div>
      </div>
    </div>
  );
});

SearchBar.displayName = 'SearchBar';
