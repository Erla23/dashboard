import { memo } from 'react';
import type { Status } from '../../types';
import styles from './StatusBadge.module.css';

interface Props {
  status: Status;
}

const labels: Record<Status, string> = {
  active: 'Active',
  inactive: 'Inactive',
  pending: 'Pending',
  blocked: 'Blocked',
};

export const StatusBadge = memo(({ status }: Props) => (
  <span className={`${styles.badge} ${styles[status]}`} aria-label={`Status: ${labels[status]}`}>
    <span className={styles.dot} aria-hidden="true" />
    {labels[status]}
  </span>
));

StatusBadge.displayName = 'StatusBadge';
