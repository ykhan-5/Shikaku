import type { SeasonEntry } from '../../services/leaderboard';
import styles from './PointsTable.module.css';

interface PointsTableProps {
  entries: SeasonEntry[];
  loading: boolean;
}

export function PointsTable({ entries, loading }: PointsTableProps) {
  if (loading) {
    return <div className={styles.loading}>Loading...</div>;
  }

  if (entries.length === 0) {
    return (
      <div className={styles.empty}>
        <p>No season data yet.</p>
        <p className={styles.hint}>Complete daily puzzles to earn points!</p>
      </div>
    );
  }

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th className={styles.rankCol}>#</th>
          <th className={styles.nameCol}>Name</th>
          <th className={styles.pointsCol}>Points</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={entry.rank} className={styles.row}>
            <td className={styles.rank}>{entry.rank}</td>
            <td className={styles.name}>{entry.displayName}</td>
            <td className={styles.points}>{entry.totalPoints}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
