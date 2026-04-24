import styles from './Skeleton.module.css';

interface SkeletonRowProps {
  cols: number;
}

export function SkeletonRow({ cols }: SkeletonRowProps) {
  return (
    <tr className={styles.row} aria-hidden="true">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className={styles.cell}>
          <span className={styles.pulse} style={{ width: `${50 + (i * 23) % 40}%` }} />
        </td>
      ))}
    </tr>
  );
}

export function SkeletonTable({ rows = 8, cols = 8 }: { rows?: number; cols?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} cols={cols} />
      ))}
    </>
  );
}
