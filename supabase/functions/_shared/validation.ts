interface Clue {
  row: number;
  col: number;
  value: number;
}

interface Rect {
  topLeft: { row: number; col: number };
  bottomRight: { row: number; col: number };
  width: number;
  height: number;
  area: number;
}

interface GridSize {
  rows: number;
  cols: number;
}

export function validateSolution(
  clues: Clue[],
  gridSize: GridSize,
  rectangles: Rect[],
): { valid: boolean; errors: string[] } {
  const { rows, cols } = gridSize;
  const errors: string[] = [];

  const coverage: (number | null)[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(null),
  );

  rectangles.forEach((rect, idx) => {
    for (let r = rect.topLeft.row; r <= rect.bottomRight.row; r++) {
      for (let c = rect.topLeft.col; c <= rect.bottomRight.col; c++) {
        if (r < 0 || r >= rows || c < 0 || c >= cols) {
          errors.push(`Rectangle ${idx} out of bounds`);
          continue;
        }
        if (coverage[r][c] !== null) {
          errors.push(`Cell (${r},${c}) covered by multiple rectangles`);
        }
        coverage[r][c] = idx;
      }
    }
  });

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (coverage[r][c] === null) {
        errors.push(`Cell (${r},${c}) not covered`);
      }
    }
  }

  for (const rect of rectangles) {
    const area = rect.width * rect.height;
    const cluesInRect = clues.filter(
      (clue) =>
        clue.row >= rect.topLeft.row &&
        clue.row <= rect.bottomRight.row &&
        clue.col >= rect.topLeft.col &&
        clue.col <= rect.bottomRight.col,
    );

    if (cluesInRect.length !== 1) {
      errors.push(`Rectangle has ${cluesInRect.length} clues`);
    } else if (cluesInRect[0].value !== area) {
      errors.push(`Area ${area} != clue ${cluesInRect[0].value}`);
    }
  }

  return { valid: errors.length === 0, errors };
}
