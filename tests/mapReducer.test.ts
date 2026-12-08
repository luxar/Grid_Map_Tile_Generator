import { describe, expect, it } from 'vitest';
import { createInitialGrid, createMapState, HISTORY_LIMIT, mapReducer, MapState } from '../utils/mapReducer';
import { CellData } from '../types';

const mud: CellData = { tileId: 'mud', rotation: 90, height: 0 };
const sea: CellData = { tileId: 'sea', rotation: 0, height: 0 };

const paintStroke = (state: MapState, cols: number[]) => {
  let s = mapReducer(state, { type: 'strokeStart' });
  for (const col of cols) s = mapReducer(s, { type: 'apply', changes: [{ row: 0, col, cell: mud }] });
  return mapReducer(s, { type: 'strokeEnd' });
};

describe('mapReducer', () => {
  it('records a whole drag as one undo step', () => {
    let s = createMapState(createInitialGrid(4, 5));
    s = mapReducer(s, { type: 'strokeStart' });
    s = mapReducer(s, { type: 'apply', changes: [{ row: 0, col: 0, cell: mud }] });
    s = mapReducer(s, { type: 'apply', changes: [{ row: 0, col: 1, cell: mud }] });
    expect(s.past).toHaveLength(0);
    s = mapReducer(s, { type: 'strokeEnd' });
    expect(s.past).toHaveLength(1);
    expect(s.grid[0][1]).toEqual(mud);
  });

  it('copies only the rows that change', () => {
    const s0 = createMapState(createInitialGrid(4, 5));
    const s1 = paintStroke(s0, [0, 1, 2]);
    expect(s1.grid[0]).not.toBe(s0.grid[0]);
    expect(s1.grid[1]).toBe(s0.grid[1]);
    expect(s1.grid[0][3]).toBe(s0.grid[0][3]);
  });

  it('does not record an empty stroke', () => {
    const s = paintStroke(createMapState(createInitialGrid(2, 2)), []);
    expect(s.past).toHaveLength(0);
  });

  it('undoes and redoes', () => {
    const s0 = createMapState(createInitialGrid(2, 3));
    const s1 = paintStroke(s0, [0, 1]);
    const undone = mapReducer(s1, { type: 'undo' });
    expect(undone.grid).toBe(s0.grid);
    expect(undone.future).toHaveLength(1);
    const redone = mapReducer(undone, { type: 'redo' });
    expect(redone.grid).toBe(s1.grid);
    expect(redone.future).toHaveLength(0);
  });

  it('clears redo after a new edit', () => {
    let s = paintStroke(createMapState(createInitialGrid(2, 3)), [0]);
    s = mapReducer(s, { type: 'undo' });
    s = mapReducer(s, { type: 'apply', changes: [{ row: 1, col: 1, cell: sea }] });
    expect(s.future).toHaveLength(0);
    expect(s.past).toHaveLength(1);
  });

  it('ignores undo during a stroke', () => {
    let s = paintStroke(createMapState(createInitialGrid(2, 3)), [0]);
    s = mapReducer(s, { type: 'strokeStart' });
    const during = mapReducer(s, { type: 'undo' });
    expect(during).toBe(s);
  });

  it('makes reset and resize undoable', () => {
    let s = createMapState(createInitialGrid(3, 3));
    s = mapReducer(s, { type: 'apply', changes: [{ row: 2, col: 2, cell: sea }] });
    s = mapReducer(s, { type: 'reset' });
    s = mapReducer(s, { type: 'resize', rows: 2, cols: 2 });
    expect(s.grid).toHaveLength(2);
    s = mapReducer(mapReducer(s, { type: 'undo' }), { type: 'undo' });
    expect(s.grid[2][2]).toEqual(sea);
  });

  it('clears and grows with the given tile', () => {
    let s = createMapState(createInitialGrid(2, 2));
    s = mapReducer(s, { type: 'reset', tileId: 'civitas_tile_x' });
    expect(s.grid.flat().every(c => c.tileId === 'civitas_tile_x')).toBe(true);
    s = mapReducer(s, { type: 'apply', changes: [{ row: 0, col: 0, cell: sea }] });
    s = mapReducer(s, { type: 'resize', rows: 3, cols: 3, fillTileId: 'mud' });
    expect(s.grid[0][0]).toEqual(sea);
    expect(s.grid[2][2].tileId).toBe('mud');
    expect(s.grid[1][1].tileId).toBe('civitas_tile_x');
  });

  it('replaces the grid as one undo step and keeps the history', () => {
    let s = paintStroke(createMapState(createInitialGrid(2, 2)), [0]);
    const before = s.grid;
    s = mapReducer(s, { type: 'replace', grid: createInitialGrid(6, 5, 'civitas_tile_x') });
    expect(s.grid).toHaveLength(6);
    expect(s.grid[0]).toHaveLength(5);
    expect(s.past).toHaveLength(2);
    s = mapReducer(s, { type: 'undo' });
    expect(s.grid).toBe(before);
  });

  it('clears the history when a map is loaded', () => {
    let s = paintStroke(createMapState(createInitialGrid(2, 2)), [0]);
    s = mapReducer(s, { type: 'load', grid: createInitialGrid(3, 3) });
    expect(s.past).toHaveLength(0);
    expect(s.grid).toHaveLength(3);
  });

  it(`keeps at most ${HISTORY_LIMIT} steps`, () => {
    let s = createMapState(createInitialGrid(1, 1));
    for (let i = 0; i < HISTORY_LIMIT + 50; i++) {
      s = mapReducer(s, { type: 'apply', changes: [{ row: 0, col: 0, cell: i % 2 ? mud : sea }] });
    }
    expect(s.past).toHaveLength(HISTORY_LIMIT);
  });
});
