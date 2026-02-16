import type { Coord, GridSize } from '../../engine/types';
import styles from './DragPreview.module.css';

interface DragPreviewProps {
  topLeft: Coord;
  bottomRight: Coord;
  gridSize: GridSize;
}

export function DragPreview({ topLeft, bottomRight, gridSize }: DragPreviewProps) {
  const width = bottomRight.col - topLeft.col + 1;
  const height = bottomRight.row - topLeft.row + 1;
  const area = width * height;

  const left = (topLeft.col / gridSize.cols) * 100;
  const top = (topLeft.row / gridSize.rows) * 100;
  const pctWidth = (width / gridSize.cols) * 100;
  const pctHeight = (height / gridSize.rows) * 100;

  return (
    <div
      className={styles.preview}
      style={{
        left: `${left}%`,
        top: `${top}%`,
        width: `${pctWidth}%`,
        height: `${pctHeight}%`,
      }}
    >
      {area > 1 && <span className={styles.count}>{area}</span>}
    </div>
  );
}
