import styles from './PauseOverlay.module.css';

interface PauseOverlayProps {
  onResume: () => void;
}

export function PauseOverlay({ onResume }: PauseOverlayProps) {
  return (
    <div className={styles.backdrop}>
      <div className={styles.content}>
        <div className={styles.label}>Paused</div>
        <button className={styles.resumeBtn} onClick={onResume}>
          Resume
        </button>
      </div>
    </div>
  );
}
