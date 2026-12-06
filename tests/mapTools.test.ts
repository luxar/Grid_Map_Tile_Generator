import { describe, expect, it } from 'vitest';
import { fillRect, floodFill, lineCells } from '../utils/mapTools';
import { createInitialGrid, createMapState, mapReducer } from '../utils/mapReducer';
import { CellData, GridState } from '../types';

const mud: CellData = { tileId: 'mud', rotation: 0, height: 0 };
const sea: CellData = { tileId: 'sea', rotation: 0, height: 0 };

const withCell = (grid: GridState, row: number, col: number, cell: CellData) =>
  grid.map((r, ri) => r.map((c, ci) => (ri === row && ci === col ? cell : c)));

describe('floodFill', () => {
  it('fills the connected area of the same tile', () => {
    const grid = withCell(createInitialGrid(4, 5), 3, 4, mud);
    const changes = floodFill(grid, 0, 0, sea);
    expect(changes).toHaveLength(19);
    expect(changes.some(c => c.row === 3 && c.col === 4)).toBe(false);
  });

  it('does not cross a different level', () => {
    let grid = createInitialGrid(1, 3);
    grid = withCell(grid, 0, 1, { ...grid[0][1], height: 1 });
    expect(floodFill(grid, 0, 0, sea)).toHaveLength(1);
  });

  it('adds no undo step when the area already has the brush', () => {
    const state = createMapState(createInitialGrid(2, 2).map(r => r.map(() => sea)));
    const next = mapReducer(state, { type: 'apply', changes: floodFill(state.grid, 0, 0, sea) });
    expect(next).toBe(state);
  });
});

describe('fillRect', () => {
  it('covers the rectangle whatever the drag direction', () => {
    const cells = fillRect({ row: 2, col: 3 }, { row: 0, col: 1 }, mud);
    expect(cells).toHaveLength(9);
    expect(cells.every(c => c.cell === mud)).toBe(true);
  });
});

describe('lineCells', () => {
  it('returns a gap-free line that excludes the start cell', () => {
    const line = lineCells({ row: 0, col: 0 }, { row: 3, col: 6 });
    expect(line).toHaveLength(6);
    expect(line[line.length - 1]).toEqual({ row: 3, col: 6 });
    expect(line.some(p => p.row === 0 && p.col === 0)).toBe(false);
    for (let i = 1; i < line.length; i++) {
      expect(Math.abs(line[i].row - line[i - 1].row)).toBeLessThanOrEqual(1);
      expect(Math.abs(line[i].col - line[i - 1].col)).toBeLessThanOrEqual(1);
    }
  });
});
