import type { Difficulty } from './types';
import { DIFFICULTY_CONFIG } from './types';

interface DifficultyParams {
  rows: number;
  cols: number;
  maxRectArea: number;
  minRectCount: number;
}

export function getDifficultyParams(difficulty: Difficulty): DifficultyParams {
  const config = DIFFICULTY_CONFIG[difficulty];
  const totalCells = config.rows * config.cols;

  // More rectangles = easier (more constrained)
  // Fewer rectangles with bigger areas = harder
  const params: Record<Difficulty, { maxRectArea: number; minRectFraction: number }> = {
    easy:   { maxRectArea: 6,  minRectFraction: 0.5 },
    medium: { maxRectArea: 9,  minRectFraction: 0.4 },
    hard:   { maxRectArea: 12, minRectFraction: 0.3 },
    expert: { maxRectArea: 15, minRectFraction: 0.25 },
  };

  const p = params[difficulty];
  return {
    rows: config.rows,
    cols: config.cols,
    maxRectArea: p.maxRectArea,
    minRectCount: Math.max(3, Math.floor(totalCells * p.minRectFraction / p.maxRectArea)),
  };
}
