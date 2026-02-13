import { formatTime } from '../../hooks/useTimer';
import styles from './CompletionModal.module.css';

interface CompletionModalProps {
  timeMs: number;
  difficulty: string;
  hintsUsed: number;
  onShare: () => void;
  onPractice: () => void;
  onViewLeaderboard: () => void;
}

export function CompletionModal({
  timeMs,
  difficulty,
  hintsUsed,
  onShare,
  onPractice,
  onViewLeaderboard,
}: CompletionModalProps) {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.checkmark}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>

        <h2 className={styles.title}>Puzzle Complete!</h2>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Time</span>
            <span className={styles.statValue}>{formatTime(timeMs)}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Difficulty</span>
            <span className={styles.statValue}>{difficulty}</span>
          </div>
          {hintsUsed > 0 && (
            <div className={styles.stat}>
              <span className={styles.statLabel}>Hints Used</span>
              <span className={styles.statValue}>{hintsUsed}</span>
            </div>
          )}
        </div>

        <div className={styles.actions}>
          <button className={styles.primaryBtn} onClick={onShare}>
            Share Result
          </button>
          <button className={styles.secondaryBtn} onClick={onViewLeaderboard}>
            Leaderboard
          </button>
          <button className={styles.secondaryBtn} onClick={onPractice}>
            Practice More
          </button>
        </div>
      </div>
    </div>
  );
}
