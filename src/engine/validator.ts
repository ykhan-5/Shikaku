import type { Puzzle, PlacedRectangle } from './types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates a Shikaku solution:
 * 1. Every cell is covered by exactly one rectangle
 * 2. Each rectangle contains exactly one clue
 * 3. Each rectangle's area equals its contained clue value
 */
export function validateSolution(
  puzzle: Puzzle,
  rectangles: PlacedRectangle[],
): ValidationResult {
  const { rows, cols } = puzzle.gridSize;
  const errors: string[] = [];

  // Build coverage grid: cell -> rectangle id
  const coverage: (string | null)[][] = Array.from(
    { length: rows },
    () => Array<string | null>(cols).fill(null),
  );

  for (const rect of rectangles) {
    for (let r = rect.topLeft.row; r <= rect.bottomRight.row; r++) {
      for (let c = rect.topLeft.col; c <= rect.bottomRight.col; c++) {
        if (r < 0 || r >= rows || c < 0 || c >= cols) {
          errors.push(`Rectangle ${rect.id} extends outside grid at (${r},${c})`);
          continue;
        }
        if (coverage[r][c] !== null) {
          errors.push(`Cell (${r},${c}) covered by multiple rectangles`);
        }
        coverage[r][c] = rect.id;
      }
    }
  }

  // Check all cells covered
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (coverage[r][c] === null) {
        errors.push(`Cell (${r},${c}) not covered`);
      }
    }
  }

  // Check each rectangle contains exactly one clue matching its area
  for (const rect of rectangles) {
    const cluesInRect = puzzle.clues.filter(
      (clue) =>
        clue.row >= rect.topLeft.row &&
        clue.row <= rect.bottomRight.row &&
        clue.col >= rect.topLeft.col &&
        clue.col <= rect.bottomRight.col,
    );

    if (cluesInRect.length === 0) {
      errors.push(`Rectangle ${rect.id} contains no clue`);
    } else if (cluesInRect.length > 1) {
      errors.push(
        `Rectangle ${rect.id} contains ${cluesInRect.length} clues (need exactly 1)`,
      );
    } else if (cluesInRect[0].value !== rect.area) {
      errors.push(
        `Rectangle ${rect.id}: area ${rect.area} ≠ clue ${cluesInRect[0].value}`,
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Quick check: is the board fully covered with no overlaps?
 * Used for completion detection without full error reporting.
 */
export function isBoardComplete(
  puzzle: Puzzle,
  rectangles: PlacedRectangle[],
): boolean {
  return validateSolution(puzzle, rectangles).valid;
}
