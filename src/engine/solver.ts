import type { Puzzle, Clue, Coord } from './types';

interface SolverRect {
  topLeft: Coord;
  bottomRight: Coord;
  width: number;
  height: number;
}

/**
 * Find all possible rectangles that contain a given clue cell
 * and have area equal to the clue value, within grid bounds.
 */
function getCandidateRectangles(
  clue: Clue,
  rows: number,
  cols: number,
): SolverRect[] {
  const candidates: SolverRect[] = [];
  const area = clue.value;

  // Enumerate all factor pairs of the area
  for (let h = 1; h <= area; h++) {
    if (area % h !== 0) continue;
    const w = area / h;

    // For each rectangle of dimensions h x w, enumerate all placements
    // that contain the clue cell (clue.row, clue.col)
    for (let topRow = clue.row - h + 1; topRow <= clue.row; topRow++) {
      for (let leftCol = clue.col - w + 1; leftCol <= clue.col; leftCol++) {
        const bottomRow = topRow + h - 1;
        const rightCol = leftCol + w - 1;

        // Check bounds
        if (topRow < 0 || leftCol < 0 || bottomRow >= rows || rightCol >= cols) {
          continue;
        }

        candidates.push({
          topLeft: { row: topRow, col: leftCol },
          bottomRight: { row: bottomRow, col: rightCol },
          width: w,
          height: h,
        });
      }
    }
  }

  return candidates;
}

function rectContainsCell(rect: SolverRect, row: number, col: number): boolean {
  return (
    row >= rect.topLeft.row &&
    row <= rect.bottomRight.row &&
    col >= rect.topLeft.col &&
    col <= rect.bottomRight.col
  );
}

/**
 * Solve a Shikaku puzzle using constraint propagation + backtracking.
 * Returns up to maxSolutions solutions.
 */
export function solve(
  puzzle: Puzzle,
  maxSolutions: number = 1,
): SolverRect[][] {
  const { rows, cols } = puzzle.gridSize;
  const clues = puzzle.clues;
  const numClues = clues.length;
  const solutions: SolverRect[][] = [];

  // Precompute candidates for each clue
  const allCandidates: SolverRect[][] = clues.map((clue) =>
    getCandidateRectangles(clue, rows, cols),
  );

  // Filter out candidates that contain other clues
  for (let i = 0; i < numClues; i++) {
    allCandidates[i] = allCandidates[i].filter((rect) => {
      // The rectangle must contain clue[i] and no other clues
      for (let j = 0; j < numClues; j++) {
        if (j === i) continue;
        if (rectContainsCell(rect, clues[j].row, clues[j].col)) {
          return false;
        }
      }
      return true;
    });
  }

  // Track which cells are covered
  const coverage: number[] = new Array(rows * cols).fill(-1);

  function markCells(rect: SolverRect, clueIdx: number) {
    for (let r = rect.topLeft.row; r <= rect.bottomRight.row; r++) {
      for (let c = rect.topLeft.col; c <= rect.bottomRight.col; c++) {
        coverage[r * cols + c] = clueIdx;
      }
    }
  }

  function unmarkCells(rect: SolverRect) {
    for (let r = rect.topLeft.row; r <= rect.bottomRight.row; r++) {
      for (let c = rect.topLeft.col; c <= rect.bottomRight.col; c++) {
        coverage[r * cols + c] = -1;
      }
    }
  }

  function isCellFree(row: number, col: number): boolean {
    return coverage[row * cols + col] === -1;
  }

  function isRectFree(rect: SolverRect): boolean {
    for (let r = rect.topLeft.row; r <= rect.bottomRight.row; r++) {
      for (let c = rect.topLeft.col; c <= rect.bottomRight.col; c++) {
        if (!isCellFree(r, c)) return false;
      }
    }
    return true;
  }

  const placed: (SolverRect | null)[] = new Array(numClues).fill(null);

  function search(depth: number): void {
    if (solutions.length >= maxSolutions) return;

    if (depth === numClues) {
      // Check all cells covered
      if (coverage.every((v) => v !== -1)) {
        solutions.push(placed.filter((r): r is SolverRect => r !== null));
      }
      return;
    }

    // MRV: find unplaced clue with fewest valid candidates
    let bestIdx = -1;
    let bestCount = Infinity;

    for (let i = 0; i < numClues; i++) {
      if (placed[i] !== null) continue;
      let count = 0;
      for (const rect of allCandidates[i]) {
        if (isRectFree(rect)) count++;
      }
      if (count < bestCount) {
        bestCount = count;
        bestIdx = i;
      }
    }

    if (bestIdx === -1 || bestCount === 0) return;

    for (const candidate of allCandidates[bestIdx]) {
      if (!isRectFree(candidate)) continue;

      placed[bestIdx] = candidate;
      markCells(candidate, bestIdx);

      // Forward check: ensure all unplaced clues still have at least one candidate
      let viable = true;
      for (let i = 0; i < numClues; i++) {
        if (placed[i] !== null) continue;
        let hasCandidate = false;
        for (const rect of allCandidates[i]) {
          if (isRectFree(rect)) {
            hasCandidate = true;
            break;
          }
        }
        if (!hasCandidate) {
          viable = false;
          break;
        }
      }

      if (viable) {
        search(depth + 1);
      }

      unmarkCells(candidate);
      placed[bestIdx] = null;

      if (solutions.length >= maxSolutions) return;
    }
  }

  search(0);
  return solutions;
}

/**
 * Check if a puzzle has exactly one solution
 */
export function hasUniqueSolution(puzzle: Puzzle): boolean {
  return solve(puzzle, 2).length === 1;
}
