import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { nanoid } from 'nanoid';
import type { Puzzle, PlacedRectangle, Coord, GameMode } from '../engine/types';
import { validateSolution } from '../engine/validator';
import { getNextColorIndex } from '../utils/colors';

interface GameState {
  puzzle: Puzzle | null;
  mode: GameMode;
  rectangles: PlacedRectangle[];
  undoStack: PlacedRectangle[][];
  selectedRectangleId: string | null;
  isComplete: boolean;
  hintsRemaining: number;
  hintsUsed: number;
}

interface GameActions {
  setPuzzle: (puzzle: Puzzle, mode: GameMode) => void;
  placeRectangle: (topLeft: Coord, bottomRight: Coord) => void;
  removeRectangle: (id: string) => void;
  selectRectangle: (id: string | null) => void;
  undo: () => void;
  reset: () => void;
  addHintedRectangle: (rect: PlacedRectangle) => void;
}

type GameStore = GameState & GameActions;

const MAX_HINTS = 3;

function getOverlappingIds(
  topLeft: Coord,
  bottomRight: Coord,
  existing: PlacedRectangle[],
): string[] {
  return existing
    .filter(
      (r) =>
        !(
          r.bottomRight.row < topLeft.row ||
          r.topLeft.row > bottomRight.row ||
          r.bottomRight.col < topLeft.col ||
          r.topLeft.col > bottomRight.col
        ),
    )
    .map((r) => r.id);
}

export const useGameStore = create<GameStore>()(
  immer((set) => ({
    puzzle: null,
    mode: 'daily',
    rectangles: [],
    undoStack: [],
    selectedRectangleId: null,
    isComplete: false,
    hintsRemaining: MAX_HINTS,
    hintsUsed: 0,

    setPuzzle: (puzzle, mode) =>
      set((state) => {
        state.puzzle = puzzle;
        state.mode = mode;
        state.rectangles = [];
        state.undoStack = [];
        state.selectedRectangleId = null;
        state.isComplete = false;
        state.hintsRemaining = MAX_HINTS;
        state.hintsUsed = 0;
      }),

    placeRectangle: (topLeft, bottomRight) =>
      set((state) => {
        if (!state.puzzle || state.isComplete) return;

        const width = bottomRight.col - topLeft.col + 1;
        const height = bottomRight.row - topLeft.row + 1;
        if (width <= 0 || height <= 0) return;

        // Save undo snapshot
        state.undoStack.push(
          state.rectangles.map((r) => ({ ...r })),
        );

        // Remove overlapping rectangles
        const overlappingIds = getOverlappingIds(
          topLeft,
          bottomRight,
          state.rectangles,
        );
        state.rectangles = state.rectangles.filter(
          (r) => !overlappingIds.includes(r.id),
        );

        // Find next color
        const usedColors = state.rectangles.map((r) => r.colorIndex);
        const colorIndex = getNextColorIndex(usedColors);

        // Place new rectangle
        state.rectangles.push({
          id: nanoid(8),
          topLeft: { ...topLeft },
          bottomRight: { ...bottomRight },
          width,
          height,
          area: width * height,
          colorIndex,
          isHinted: false,
        });

        state.selectedRectangleId = null;

        // Check completion
        const result = validateSolution(state.puzzle, state.rectangles);
        state.isComplete = result.valid;
      }),

    removeRectangle: (id) =>
      set((state) => {
        if (!state.puzzle || state.isComplete) return;

        const exists = state.rectangles.find((r) => r.id === id);
        if (!exists) return;

        // Save undo snapshot
        state.undoStack.push(
          state.rectangles.map((r) => ({ ...r })),
        );

        state.rectangles = state.rectangles.filter((r) => r.id !== id);
        if (state.selectedRectangleId === id) {
          state.selectedRectangleId = null;
        }
      }),

    selectRectangle: (id) =>
      set((state) => {
        state.selectedRectangleId = id;
      }),

    undo: () =>
      set((state) => {
        if (state.undoStack.length === 0 || state.isComplete) return;
        state.rectangles = state.undoStack.pop()!;
        state.selectedRectangleId = null;
      }),

    reset: () =>
      set((state) => {
        if (!state.puzzle) return;
        // Save current state for undo
        if (state.rectangles.length > 0) {
          state.undoStack.push(
            state.rectangles.map((r) => ({ ...r })),
          );
        }
        state.rectangles = [];
        state.selectedRectangleId = null;
        state.isComplete = false;
      }),

    addHintedRectangle: (rect) =>
      set((state) => {
        if (!state.puzzle || state.isComplete || state.hintsRemaining <= 0)
          return;

        // Save undo snapshot
        state.undoStack.push(
          state.rectangles.map((r) => ({ ...r })),
        );

        // Remove overlapping rectangles
        const overlappingIds = getOverlappingIds(
          rect.topLeft,
          rect.bottomRight,
          state.rectangles,
        );
        state.rectangles = state.rectangles.filter(
          (r) => !overlappingIds.includes(r.id),
        );

        state.rectangles.push({ ...rect, isHinted: true });
        state.hintsRemaining -= 1;
        state.hintsUsed += 1;
        state.selectedRectangleId = null;

        // Check completion
        const result = validateSolution(state.puzzle, state.rectangles);
        state.isComplete = result.valid;
      }),
  })),
);
