import { useMemo } from 'react';
import { useTheme } from './hooks/useTheme';
import { useTableData } from './hooks/useTableData';
import { DataTable } from './components/Table/DataTable';
import { SearchBar } from './components/SearchBar/SearchBar';
import { Pagination } from './components/Pagination/Pagination';
import { ThemeToggle } from './components/ThemeToggle/ThemeToggle';
import styles from './App.module.css';
import { ALL_USERS } from './data/users';

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statValue}>{value}</span>
      <span className={styles.statLabel}>{label}</span>
      {sub && <span className={styles.statSub}>{sub}</span>}
    </div>
  );
}

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const {
    data, total, loading, error,
    filters, sort, pagination,
    setSearch, setStatus, setRole,
    setSort, setPage, setPageSize,
    retry,
  } = useTableData();

  const stats = useMemo(() => {
    const active = ALL_USERS.filter(u => u.status === 'active').length;
    const pending = ALL_USERS.filter(u => u.status === 'pending').length;
    const admins = ALL_USERS.filter(u => u.role === 'admin').length;
    return { total: ALL_USERS.length, active, pending, admins };
  }, []);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.brand}>
            <span className={styles.logo} aria-hidden="true">◈</span>
            <div>
              <h1 className={styles.title}>DataGrid</h1>
              <p className={styles.subtitle}>User management dashboard</p>
            </div>
          </div>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      <main className={styles.main} id="main-content">
        <div className={styles.statsRow} aria-label="Summary statistics">
          <StatCard label="Total users" value={stats.total} />
          <StatCard label="Active" value={stats.active} sub={`${Math.round(stats.active / stats.total * 100)}%`} />
          <StatCard label="Pending" value={stats.pending} />
          <StatCard label="Admins" value={stats.admins} />
        </div>

        <section className={styles.card} aria-label="Users table">
          <div className={styles.cardHeader}>
            <div>
              <h2 className={styles.cardTitle}>Users</h2>
              {!loading && (
                <p className={styles.cardCount} aria-live="polite">
                  {total === ALL_USERS.length ? `${total} users` : `${total} of ${ALL_USERS.length} users`}
                </p>
              )}
            </div>
            <SearchBar
              search={filters.search}
              status={filters.status}
              role={filters.role}
              onSearch={setSearch}
              onStatus={setStatus}
              onRole={setRole}
            />
          </div>

          <DataTable
            data={data}
            sort={sort}
            loading={loading}
            error={error}
            onSort={setSort}
            onRetry={retry}
          />

          <Pagination
            page={pagination.page}
            pageSize={pagination.pageSize}
            total={total}
            onPage={setPage}
            onPageSize={setPageSize}
          />
        </section>
      </main>

      <footer className={styles.footer}>
        <span>React Dashboard — Test Assignment</span>
        <span className={styles.footerMono}>200 mock users · debounce + AbortController</span>
      </footer>
    </div>
  );
}
