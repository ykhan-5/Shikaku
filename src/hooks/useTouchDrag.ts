import { useState, useRef, useCallback } from 'react';
import type { RefObject } from 'react';
import type { Coord, GridSize } from '../engine/types';

interface DragPreviewState {
  topLeft: Coord;
  bottomRight: Coord;
}

function pointerToCell(
  clientX: number,
  clientY: number,
  boardEl: HTMLElement,
  gridSize: GridSize,
): Coord {
  const rect = boardEl.getBoundingClientRect();
  const cellWidth = rect.width / gridSize.cols;
  const cellHeight = rect.height / gridSize.rows;
  const col = Math.floor((clientX - rect.left) / cellWidth);
  const row = Math.floor((clientY - rect.top) / cellHeight);
  return {
    row: Math.max(0, Math.min(row, gridSize.rows - 1)),
    col: Math.max(0, Math.min(col, gridSize.cols - 1)),
  };
}

function normalizeRect(a: Coord, b: Coord): { topLeft: Coord; bottomRight: Coord } {
  return {
    topLeft: {
      row: Math.min(a.row, b.row),
      col: Math.min(a.col, b.col),
    },
    bottomRight: {
      row: Math.max(a.row, b.row),
      col: Math.max(a.col, b.col),
    },
  };
}

export function useTouchDrag(
  boardRef: RefObject<HTMLElement | null>,
  gridSize: GridSize,
  onPlace: (topLeft: Coord, bottomRight: Coord) => void,
  onTapEmpty: () => void,
) {
  const [preview, setPreview] = useState<DragPreviewState | null>(null);
  const anchorRef = useRef<Coord | null>(null);
  const isDraggingRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!boardRef.current) return;
      // Only track one pointer at a time
      if (pointerIdRef.current !== null) return;

      pointerIdRef.current = e.pointerId;
      boardRef.current.setPointerCapture(e.pointerId);

      const cell = pointerToCell(e.clientX, e.clientY, boardRef.current, gridSize);
      anchorRef.current = cell;
      isDraggingRef.current = false;
      setPreview({ topLeft: cell, bottomRight: cell });
    },
    [boardRef, gridSize],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!boardRef.current || e.pointerId !== pointerIdRef.current || !anchorRef.current) return;

      const cell = pointerToCell(e.clientX, e.clientY, boardRef.current, gridSize);

      // Check if we've moved to a different cell
      if (
        !isDraggingRef.current &&
        (cell.row !== anchorRef.current.row || cell.col !== anchorRef.current.col)
      ) {
        isDraggingRef.current = true;
      }

      const { topLeft, bottomRight } = normalizeRect(anchorRef.current, cell);
      setPreview({ topLeft, bottomRight });
    },
    [boardRef, gridSize],
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (e.pointerId !== pointerIdRef.current) return;

      if (boardRef.current) {
        boardRef.current.releasePointerCapture(e.pointerId);
      }

      pointerIdRef.current = null;

      if (!anchorRef.current) {
        setPreview(null);
        return;
      }

      if (!isDraggingRef.current) {
        // This was a tap, not a drag — deselect
        onTapEmpty();
      } else if (preview) {
        // Place the rectangle
        onPlace(preview.topLeft, preview.bottomRight);
      }

      anchorRef.current = null;
      isDraggingRef.current = false;
      setPreview(null);
    },
    [boardRef, preview, onPlace, onTapEmpty],
  );

  return {
    preview,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
    },
  };
}
