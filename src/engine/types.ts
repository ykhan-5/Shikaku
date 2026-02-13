export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export interface GridSize {
  rows: number;
  cols: number;
}

export interface GridConfig {
  rows: number;
  cols: number;
  difficulty: Difficulty;
  label: string;
}

export const DIFFICULTY_CONFIG: Record<Difficulty, GridConfig> = {
  easy:   { rows: 5,  cols: 5,  difficulty: 'easy',   label: 'Easy (5×5)' },
  medium: { rows: 7,  cols: 7,  difficulty: 'medium', label: 'Medium (7×7)' },
  hard:   { rows: 9,  cols: 9,  difficulty: 'hard',   label: 'Hard (9×9)' },
  expert: { rows: 10, cols: 10, difficulty: 'expert', label: 'Expert (10×10)' },
};

/** Maps day-of-week (0=Sun) to daily difficulty */
export const DAILY_DIFFICULTY_SCHEDULE: Record<number, Difficulty> = {
  0: 'medium',  // Sunday
  1: 'easy',    // Monday
  2: 'medium',  // Tuesday
  3: 'hard',    // Wednesday
  4: 'expert',  // Thursday
  5: 'medium',  // Friday
  6: 'medium',  // Saturday
};

export interface Coord {
  row: number;
  col: number;
}

export interface Clue {
  row: number;
  col: number;
  value: number;
}

export interface Puzzle {
  id: string;
  gridSize: GridSize;
  difficulty: Difficulty;
  clues: Clue[];
  date?: string; // ISO date string for daily puzzles
}

export interface PlacedRectangle {
  id: string;
  topLeft: Coord;
  bottomRight: Coord;
  width: number;
  height: number;
  area: number;
  colorIndex: number;
  isHinted: boolean;
}

export type GameMode = 'daily' | 'practice';
