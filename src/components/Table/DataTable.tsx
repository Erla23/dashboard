import { memo, useCallback } from 'react';
import type { User, SortState } from '../../types';
import { StatusBadge } from '../StatusBadge/StatusBadge';
import { SkeletonTable } from '../Skeleton/Skeleton';
import styles from './DataTable.module.css';

interface Column {
  key: keyof User;
  label: string;
  sortable?: boolean;
  render?: (value: unknown, row: User) => React.ReactNode;
  width?: string;
}

const COLUMNS: Column[] = [
  { key: 'id', label: '#', sortable: true, width: '52px', render: (_v, row) => <span className={styles.id}>#{row.id}</span> },
  { key: 'name', label: 'Name', sortable: true, render: (_v, row) => (
    <div className={styles.nameCell}>
      <span className={styles.avatar} aria-hidden="true">{row.name.slice(0,1)}</span>
      <div>
        <div className={styles.name}>{row.name}</div>
        <div className={styles.email}>{row.email}</div>
      </div>
    </div>
  )},
  { key: 'role', label: 'Role', sortable: true, render: (v) => <span className={styles.role}>{v as string}</span> },
  { key: 'status', label: 'Status', sortable: true, render: (_v, row) => <StatusBadge status={row.status} /> },
  { key: 'department', label: 'Department', sortable: true },
  { key: 'country', label: 'Country', sortable: true },
  { key: 'sessionsCount', label: 'Sessions', sortable: true, render: (v) => <span className={styles.mono}>{(v as number).toLocaleString()}</span> },
  { key: 'joinDate', label: 'Joined', sortable: true, render: (v) => <span className={styles.mono}>{v as string}</span> },
];

interface Props {
  data: User[];
  sort: SortState;
  loading: boolean;
  error: string | null;
  onSort: (col: keyof User) => void;
  onRetry: () => void;
}

function SortIcon({ active, direction }: { active: boolean; direction: SortState['direction'] }) {
  return (
    <span className={`${styles.sortIcon} ${active ? styles.sortActive : ''}`} aria-hidden="true">
      {active && direction === 'asc' ? '↑' : active && direction === 'desc' ? '↓' : '↕'}
    </span>
  );
}

export const DataTable = memo(({ data, sort, loading, error, onSort, onRetry }: Props) => {
  const handleKeySort = useCallback((e: React.KeyboardEvent, col: keyof User) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSort(col);
    }
  }, [onSort]);

  return (
    <div className={styles.container}>
      <div className={styles.tableWrapper} role="region" aria-label="Users table" tabIndex={0}>
        <table className={styles.table} aria-label="Users data table" aria-busy={loading}>
          <thead>
            <tr>
              {COLUMNS.map((col) => (
                <th
                  key={col.key}
                  className={`${styles.th} ${col.sortable ? styles.sortable : ''} ${sort.column === col.key ? styles.sorted : ''}`}
                  style={col.width ? { width: col.width, minWidth: col.width } : undefined}
                  aria-sort={
                    sort.column === col.key
                      ? sort.direction === 'asc' ? 'ascending' : 'descending'
                      : col.sortable ? 'none' : undefined
                  }
                  tabIndex={col.sortable ? 0 : undefined}
                  role={col.sortable ? 'columnheader button' : 'columnheader'}
                  onClick={col.sortable ? () => onSort(col.key) : undefined}
                  onKeyDown={col.sortable ? (e) => handleKeySort(e, col.key) : undefined}
                >
                  <span className={styles.thContent}>
                    {col.label}
                    {col.sortable && (
                      <SortIcon active={sort.column === col.key} direction={sort.direction} />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <SkeletonTable rows={8} cols={COLUMNS.length} />
            ) : error ? (
              <tr>
                <td colSpan={COLUMNS.length} className={styles.errorCell}>
                  <div className={styles.errorState} role="alert">
                    <span className={styles.errorIcon} aria-hidden="true">⚠</span>
                    <p>{error}</p>
                    <button className={styles.retryBtn} onClick={onRetry}>Try again</button>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length} className={styles.emptyCell}>
                  <div className={styles.emptyState}>
                    <span aria-hidden="true" className={styles.emptyIcon}>◎</span>
                    <p>No users match your filters</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr key={row.id} className={styles.tr} style={{ animationDelay: `${rowIndex * 20}ms` }}>
                  {COLUMNS.map((col) => (
                    <td key={col.key} className={styles.td} data-label={col.label}>
                      {col.render
                        ? col.render(row[col.key], row)
                        : <span>{String(row[col.key])}</span>}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
});

DataTable.displayName = 'DataTable';
