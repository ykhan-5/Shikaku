import type { LeaderboardEntry } from '../../services/leaderboard';
import { formatTime } from '../../hooks/useTimer';
import styles from './LeaderboardTable.module.css';

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  loading: boolean;
}

export function LeaderboardTable({ entries, loading }: LeaderboardTableProps) {
  if (loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (entries.length === 0) {
    return (
      <div className={styles.empty}>
        <p>No scores yet today.</p>
        <p className={styles.hint}>Be the first to complete the daily puzzle!</p>
      </div>
    );
  }

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th className={styles.rankCol}>#</th>
          <th className={styles.nameCol}>Name</th>
          <th className={styles.timeCol}>Time</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.rank} className={styles.row}>
            <td className={styles.rank}>
              {entry.rank <= 3 ? (
                <span className={`${styles.medal} ${styles[`rank${entry.rank}`]}`}>
                  {entry.rank}
                </span>
              ) : (
                entry.rank
              )}
            </td>
            <td className={styles.name}>
              {entry.displayName}
              {entry.hintsUsed > 0 && (
                <span className={styles.hintBadge}>
                  {entry.hintsUsed} hint{entry.hintsUsed > 1 ? 's' : ''}
                </span>
              )}
            </td>
            <td className={styles.time}>{formatTime(entry.timeMs)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
