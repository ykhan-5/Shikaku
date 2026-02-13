import type { ReactNode } from 'react';
import styles from './GameLayout.module.css';

interface GameLayoutProps {
  header: ReactNode;
  board: ReactNode;
  controls: ReactNode;
}

export function GameLayout({ header, board, controls }: GameLayoutProps) {
  return (
    <div className={styles.layout}>
      <div className={styles.header}>{header}</div>
      <div className={styles.boardContainer}>
        <div className={styles.boardSizer}>{board}</div>
      </div>
      <div className={styles.controls}>{controls}</div>
    </div>
  );
}
