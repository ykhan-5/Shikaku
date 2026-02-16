import styles from './HelpModal.module.css';

interface HelpModalProps {
  onClose: () => void;
}

export function HelpModal({ onClose }: HelpModalProps) {
  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.card} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>How to Play</h2>
          <div className={styles.rule}>
            <span className={styles.ruleNumber}>1</span>
            <span>Drag across cells to create a rectangle.</span>
          </div>
          <div className={styles.rule}>
            <span className={styles.ruleNumber}>2</span>
            <span>Each rectangle must contain exactly one number.</span>
          </div>
          <div className={styles.rule}>
            <span className={styles.ruleNumber}>3</span>
            <span>The number must equal the rectangle's area.</span>
          </div>
          <div className={styles.rule}>
            <span className={styles.ruleNumber}>4</span>
            <span>Cover every cell on the board — no gaps, no overlaps.</span>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Controls</h2>
          <div className={styles.tip}>
            <strong>Drag</strong> to place a rectangle. <strong>Tap</strong> an existing rectangle to erase it. Use <strong>Undo</strong> to revert your last move or <strong>Reset</strong> to start over.
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>About Shikaku</h2>
          <p className={styles.text}>
            Shikaku (also known as "Rectangles") is a logic puzzle created by Nikoli,
            the Japanese publisher behind Sudoku. The name means "four corners" in Japanese.
            First published in 2001, it challenges players to partition a grid into rectangles
            using only the number clues provided.
          </p>
        </div>
      </div>
    </div>
  );
}
