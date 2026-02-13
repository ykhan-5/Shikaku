import { memo } from 'react';
import type { PlacedRectangle, GridSize } from '../../engine/types';
import { getRectColor, getRectBorderColor } from '../../utils/colors';
import styles from './Rectangle.module.css';

interface RectangleProps {
  rect: PlacedRectangle;
  gridSize: GridSize;
  isSelected: boolean;
  onTap: (id: string) => void;
}

export const Rectangle = memo(function Rectangle({
  rect,
  gridSize,
  isSelected,
  onTap,
}: RectangleProps) {
  const left = (rect.topLeft.col / gridSize.cols) * 100;
  const top = (rect.topLeft.row / gridSize.rows) * 100;
  const width = (rect.width / gridSize.cols) * 100;
  const height = (rect.height / gridSize.rows) * 100;

  const bgColor = getRectColor(rect.colorIndex);
  const borderColor = isSelected
    ? 'var(--color-selected)'
    : getRectBorderColor(rect.colorIndex);

  return (
    <div
      className={`${styles.rect} ${isSelected ? styles.selected : ''} ${rect.isHinted ? styles.hinted : ''}`}
      style={{
        left: `${left}%`,
        top: `${top}%`,
        width: `${width}%`,
        height: `${height}%`,
        backgroundColor: bgColor,
        borderColor,
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        onTap(rect.id);
      }}
    />
  );
});
