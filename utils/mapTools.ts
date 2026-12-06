import { CellData, GridState } from '../types';
import { CellChange } from './mapReducer';

export interface CellPos {
  row: number;
  col: number;
}

/**
 * Flood fill: every cell connected (4-way) to the start cell that has the same tile and elevation
 * becomes `cell`.
 */
export const floodFill = (grid: GridState, row: number, col: number, cell: CellData): CellChange[] => {
  const start = grid[row]?.[col];
  if (!start) return [];
  const matches = (c: CellData | undefined) =>
    !!c && c.tileId === start.tileId && (c.height || 0) === (start.height || 0);

  const cols = grid[0]?.length || 0;
  const seen = new Uint8Array(grid.length * cols);
  const changes: CellChange[] = [];
  const stack: CellPos[] = [{ row, col }];
  while (stack.length > 0) {
    const p = stack.pop()!;
    if (p.row < 0 || p.col < 0 || p.row >= grid.length || p.col >= cols) continue;
    const index = p.row * cols + p.col;
    if (seen[index] || !matches(grid[p.row][p.col])) continue;
    seen[index] = 1;
    changes.push({ row: p.row, col: p.col, cell });
    stack.push(
      { row: p.row + 1, col: p.col },
      { row: p.row - 1, col: p.col },
      { row: p.row, col: p.col + 1 },
      { row: p.row, col: p.col - 1 }
    );
  }
  return changes;
};

/** Sets every cell of the rectangle between two corners (inclusive) to `cell`. */
export const fillRect = (a: CellPos, b: CellPos, cell: CellData): CellChange[] => {
  const changes: CellChange[] = [];
  for (let row = Math.min(a.row, b.row); row <= Math.max(a.row, b.row); row++) {
    for (let col = Math.min(a.col, b.col); col <= Math.max(a.col, b.col); col++) {
      changes.push({ row, col, cell });
    }
  }
  return changes;
};

/** Cells on the straight line from `a` to `b`, excluding `a` (Bresenham). Fills gaps on fast drags. */
export const lineCells = (a: CellPos, b: CellPos): CellPos[] => {
  const cells: CellPos[] = [];
  const dc = Math.abs(b.col - a.col);
  const dr = -Math.abs(b.row - a.row);
  const sc = a.col < b.col ? 1 : -1;
  const sr = a.row < b.row ? 1 : -1;
  let err = dc + dr;
  let { row, col } = a;
  while (row !== b.row || col !== b.col) {
    const e2 = 2 * err;
    if (e2 >= dr) { err += dr; col += sc; }
    if (e2 <= dc) { err += dc; row += sr; }
    cells.push({ row, col });
  }
  return cells;
};
