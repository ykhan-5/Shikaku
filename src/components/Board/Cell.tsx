import { memo } from 'react';
import type { Clue } from '../../engine/types';
import styles from './Cell.module.css';

interface CellProps {
  row: number;
  col: number;
  clue: Clue | null;
  gridCols: number;
}

export const Cell = memo(function Cell({ row, col, clue, gridCols }: CellProps) {
  // Determine border styles for grid lines
  const isRightEdge = col === gridCols - 1;

  return (
    <div
      className={styles.cell}
      data-row={row}
      data-col={col}
      style={{
        borderRight: isRightEdge ? 'none' : undefined,
      }}
    >
      {clue && <span className={styles.clueNumber}>{clue.value}</span>}
    </div>
  );
});
