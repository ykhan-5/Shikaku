import { useGameStore } from '../../stores/gameStore';
import styles from './Controls.module.css';

interface ControlsProps {
  onHint?: () => void;
}

export function Controls({ onHint }: ControlsProps) {
  const undoStack = useGameStore((s) => s.undoStack);
  const selectedId = useGameStore((s) => s.selectedRectangleId);
  const isComplete = useGameStore((s) => s.isComplete);
  const hintsRemaining = useGameStore((s) => s.hintsRemaining);
  const undo = useGameStore((s) => s.undo);
  const removeRectangle = useGameStore((s) => s.removeRectangle);
  const reset = useGameStore((s) => s.reset);

  return (
    <div className={styles.controls}>
      <button
        className={styles.btn}
        onClick={undo}
        disabled={undoStack.length === 0 || isComplete}
        aria-label="Undo"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="1 4 1 10 7 10" />
          <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
        </svg>
        <span className={styles.label}>Undo</span>
      </button>

      <button
        className={styles.btn}
        onClick={() => selectedId && removeRectangle(selectedId)}
        disabled={!selectedId || isComplete}
        aria-label="Erase selected rectangle"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 5H9l-7 7 7 7h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Z" />
          <line x1="18" y1="9" x2="12" y2="15" />
          <line x1="12" y1="9" x2="18" y2="15" />
        </svg>
        <span className={styles.label}>Erase</span>
      </button>

      <button
        className={styles.btn}
        onClick={onHint}
        disabled={hintsRemaining === 0 || isComplete || !onHint}
        aria-label={`Hint (${hintsRemaining} remaining)`}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
        <span className={styles.label}>Hint</span>
        {hintsRemaining > 0 && (
          <span className={styles.badge}>{hintsRemaining}</span>
        )}
      </button>

      <button
        className={styles.btn}
        onClick={reset}
        disabled={isComplete}
        aria-label="Reset puzzle"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
          <path d="M21 3v5h-5" />
          <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
          <path d="M3 21v-5h5" />
        </svg>
        <span className={styles.label}>Reset</span>
      </button>
    </div>
  );
}
