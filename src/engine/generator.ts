import { nanoid } from 'nanoid';
import type { Puzzle, Difficulty, Clue } from './types';
import { DIFFICULTY_CONFIG } from './types';
import { hasUniqueSolution } from './solver';

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function randomInt(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

interface PartitionRect {
  topRow: number;
  leftCol: number;
  height: number;
  width: number;
  area: number;
}

/**
 * Generate a random valid rectangular partition of the grid.
 * Uses a greedy approach with backtracking.
 */
function generatePartition(rows: number, cols: number): PartitionRect[] | null {
  const covered: boolean[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(false),
  );
  const rectangles: PartitionRect[] = [];

  function findFirstUncovered(): { row: number; col: number } | null {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!covered[r][c]) return { row: r, col: c };
      }
    }
    return null;
  }

  function markCovered(rect: PartitionRect, value: boolean) {
    for (let r = rect.topRow; r < rect.topRow + rect.height; r++) {
      for (let c = rect.leftCol; c < rect.leftCol + rect.width; c++) {
        covered[r][c] = value;
      }
    }
  }

  function getPossibleRects(anchor: { row: number; col: number }): PartitionRect[] {
    const rects: PartitionRect[] = [];

    for (let h = 1; anchor.row + h <= rows; h++) {
      // Check the full row from anchor to anchor+h is available
      let maxW = cols - anchor.col;
      for (let r = anchor.row; r < anchor.row + h; r++) {
        let w = 0;
        for (let c = anchor.col; c < anchor.col + maxW; c++) {
          if (covered[r][c]) break;
          w++;
        }
        maxW = Math.min(maxW, w);
      }
      if (maxW === 0) break;

      for (let w = 1; w <= maxW; w++) {
        rects.push({
          topRow: anchor.row,
          leftCol: anchor.col,
          height: h,
          width: w,
          area: h * w,
        });
      }
    }

    return rects;
  }

  function fill(): boolean {
    const cell = findFirstUncovered();
    if (!cell) return true;

    let candidates = getPossibleRects(cell);

    // Weight toward medium-sized rectangles for interesting puzzles
    // Shuffle with preference for areas 2-6
    candidates = shuffle(candidates).sort((a, b) => {
      const aScore = a.area >= 2 && a.area <= 6 ? 0 : 1;
      const bScore = b.area >= 2 && b.area <= 6 ? 0 : 1;
      return aScore - bScore;
    });

    for (const rect of candidates) {
      markCovered(rect, true);
      rectangles.push(rect);

      if (fill()) return true;

      rectangles.pop();
      markCovered(rect, false);
    }

    return false;
  }

  return fill() ? rectangles : null;
}

/**
 * Generate a Shikaku puzzle with a unique solution.
 */
export function generatePuzzle(difficulty: Difficulty): Puzzle {
  const config = DIFFICULTY_CONFIG[difficulty];
  const { rows, cols } = config;
  const MAX_ATTEMPTS = 100;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const partition = generatePartition(rows, cols);
    if (!partition) continue;

    // Place clues: one per rectangle, at a random cell within it
    const clues: Clue[] = partition.map((rect) => ({
      row: randomInt(rect.topRow, rect.topRow + rect.height - 1),
      col: randomInt(rect.leftCol, rect.leftCol + rect.width - 1),
      value: rect.area,
    }));

    const puzzle: Puzzle = {
      id: nanoid(10),
      gridSize: { rows, cols },
      difficulty,
      clues,
    };

    // Verify unique solution
    if (hasUniqueSolution(puzzle)) {
      return puzzle;
    }
  }

  throw new Error(
    `Failed to generate unique ${difficulty} puzzle after ${MAX_ATTEMPTS} attempts`,
  );
}
