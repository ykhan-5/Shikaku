import type { PlacedRectangle, GridSize } from '../engine/types';
import { formatTime } from '../hooks/useTimer';

const SHARE_COLORS = ['🟦', '🟩', '🟨', '🟪', '🟥', '🟧', '⬜', '🟫'];

export function generateShareText(
  _date: string,
  difficulty: string,
  timeMs: number,
  hintsUsed: number,
  rectangles: PlacedRectangle[],
  gridSize: GridSize,
): string {
  // Build grid of color indices
  const grid: number[][] = Array.from({ length: gridSize.rows }, () =>
    Array(gridSize.cols).fill(-1),
  );

  rectangles.forEach((rect, idx) => {
    for (let r = rect.topLeft.row; r <= rect.bottomRight.row; r++) {
      for (let c = rect.topLeft.col; c <= rect.bottomRight.col; c++) {
        grid[r][c] = idx % SHARE_COLORS.length;
      }
    }
  });

  const visual = grid
    .map((row) => row.map((idx) => (idx >= 0 ? SHARE_COLORS[idx] : '⬛')).join(''))
    .join('\n');

  const lines = [
    `Shikaku Daily (${difficulty})`,
    `${formatTime(timeMs)}${hintsUsed > 0 ? ` | ${hintsUsed} hint${hintsUsed > 1 ? 's' : ''}` : ''}`,
    '',
    visual,
    '',
    'shikaku.app',
  ];

  return lines.join('\n');
}

export async function shareResult(text: string): Promise<boolean> {
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return true;
    } catch {
      // User cancelled or error
    }
  }
  // Fallback: clipboard
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
