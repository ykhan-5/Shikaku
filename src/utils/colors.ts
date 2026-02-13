/** Muted, distinguishable rectangle colors */
export const RECT_COLORS = [
  '#b8d4e3', // soft blue
  '#d4e3b8', // soft green
  '#e3d4b8', // soft orange
  '#d4b8e3', // soft purple
  '#e3b8c8', // soft pink
  '#b8e3d4', // soft teal
  '#e3e3b8', // soft yellow
  '#c8d4d4', // soft gray-blue
] as const;

export const RECT_BORDER_COLORS = [
  '#7ba8c4', // blue
  '#a8c47b', // green
  '#c4a87b', // orange
  '#a87bc4', // purple
  '#c47b9a', // pink
  '#7bc4a8', // teal
  '#c4c47b', // yellow
  '#9ab0b0', // gray-blue
] as const;

/** Get color by index, cycling through palette */
export function getRectColor(index: number): string {
  return RECT_COLORS[index % RECT_COLORS.length];
}

export function getRectBorderColor(index: number): string {
  return RECT_BORDER_COLORS[index % RECT_BORDER_COLORS.length];
}

/** Find the next available color index not in use */
export function getNextColorIndex(usedIndices: number[]): number {
  for (let i = 0; i < RECT_COLORS.length; i++) {
    if (!usedIndices.includes(i)) return i;
  }
  // All colors in use, cycle
  return usedIndices.length % RECT_COLORS.length;
}
