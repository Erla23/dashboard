import { memo, useMemo } from 'react';
import styles from './Pagination.module.css';

interface Props {
  page: number;
  pageSize: number;
  total: number;
  onPage: (p: number) => void;
  onPageSize: (s: number) => void;
}

const PAGE_SIZES = [10, 20, 50];

function getPages(current: number, total: number): Array<number | '...'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: Array<number | '...'> = [1];
  if (current > 3) pages.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

export const Pagination = memo(({ page, pageSize, total, onPage, onPageSize }: Props) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pages = useMemo(() => getPages(page, totalPages), [page, totalPages]);
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className={styles.wrapper}>
      <div className={styles.info} aria-live="polite" aria-atomic="true">
        {total === 0 ? 'No results' : `${from}–${to} of ${total}`}
      </div>

      <nav className={styles.nav} aria-label="Pagination">
        <button
          className={styles.btn}
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        </button>

        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`ellipsis-${i}`} className={styles.ellipsis} aria-hidden="true">…</span>
          ) : (
            <button
              key={p}
              className={`${styles.btn} ${styles.pageBtn} ${p === page ? styles.active : ''}`}
              onClick={() => onPage(p as number)}
              aria-label={`Page ${p}`}
              aria-current={p === page ? 'page' : undefined}
            >
              {p}
            </button>
          )
        )}

        <button
          className={styles.btn}
          onClick={() => onPage(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </button>
      </nav>

      <div className={styles.sizeWrap}>
        <label htmlFor="page-size" className={styles.sizeLabel}>Per page:</label>
        <select
          id="page-size"
          className={styles.sizeSelect}
          value={pageSize}
          onChange={(e) => onPageSize(Number(e.target.value))}
          aria-label="Rows per page"
        >
          {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
});

Pagination.displayName = 'Pagination';
