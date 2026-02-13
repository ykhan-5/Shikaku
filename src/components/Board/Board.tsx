import { useRef, useMemo, useCallback } from 'react';
import type { Puzzle, Clue, Coord } from '../../engine/types';
import { useGameStore } from '../../stores/gameStore';
import { useTouchDrag } from '../../hooks/useTouchDrag';
import { Cell } from './Cell';
import { Rectangle } from './Rectangle';
import { DragPreview } from './DragPreview';
import styles from './Board.module.css';

interface BoardProps {
  puzzle: Puzzle;
}

export function Board({ puzzle }: BoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const { rows, cols } = puzzle.gridSize;

  const rectangles = useGameStore((s) => s.rectangles);
  const selectedId = useGameStore((s) => s.selectedRectangleId);
  const isComplete = useGameStore((s) => s.isComplete);
  const placeRectangle = useGameStore((s) => s.placeRectangle);
  const selectRectangle = useGameStore((s) => s.selectRectangle);
  const removeRectangle = useGameStore((s) => s.removeRectangle);

  // Build clue lookup map
  const clueMap = useMemo(() => {
    const map = new Map<string, Clue>();
    for (const clue of puzzle.clues) {
      map.set(`${clue.row},${clue.col}`, clue);
    }
    return map;
  }, [puzzle.clues]);

  const handlePlace = useCallback(
    (topLeft: Coord, bottomRight: Coord) => {
      if (!isComplete) {
        placeRectangle(topLeft, bottomRight);
      }
    },
    [placeRectangle, isComplete],
  );

  const handleTapEmpty = useCallback(() => {
    selectRectangle(null);
  }, [selectRectangle]);

  const handleRectTap = useCallback(
    (id: string) => {
      if (isComplete) return;
      if (selectedId === id) {
        // Tap selected again → delete
        removeRectangle(id);
      } else {
        selectRectangle(id);
      }
    },
    [selectedId, selectRectangle, removeRectangle, isComplete],
  );

  const { preview, handlers } = useTouchDrag(
    boardRef,
    puzzle.gridSize,
    handlePlace,
    handleTapEmpty,
  );

  // Generate cells
  const cells = useMemo(() => {
    const result = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        result.push({
          row: r,
          col: c,
          clue: clueMap.get(`${r},${c}`) ?? null,
        });
      }
    }
    return result;
  }, [rows, cols, clueMap]);

  return (
    <div
      ref={boardRef}
      className={styles.boardWrapper}
      {...handlers}
    >
      <div
        className={styles.grid}
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
      >
        {cells.map((cell) => (
          <Cell
            key={`${cell.row}-${cell.col}`}
            row={cell.row}
            col={cell.col}
            clue={cell.clue}
            gridCols={cols}
          />
        ))}
      </div>

      <div className={styles.overlays}>
        {rectangles.map((rect) => (
          <Rectangle
            key={rect.id}
            rect={rect}
            gridSize={puzzle.gridSize}
            isSelected={selectedId === rect.id}
            onTap={handleRectTap}
          />
        ))}

        {preview && !isComplete && (
          <DragPreview
            topLeft={preview.topLeft}
            bottomRight={preview.bottomRight}
            gridSize={puzzle.gridSize}
          />
        )}
      </div>
    </div>
  );
}
