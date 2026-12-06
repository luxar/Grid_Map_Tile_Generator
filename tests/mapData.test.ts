import { describe, expect, it } from 'vitest';
import { normalizeCell, normalizeGrid, normalizeInventory } from '../utils/mapData';
import { TILES } from '../constants';

describe('normalizeCell', () => {
  it('turns unknown tiles into empty cells', () => {
    expect(normalizeCell({ tileId: 'trench_bridge', rotation: 90 })).toEqual({ tileId: 'none', rotation: 90, height: 0 });
    expect(normalizeCell(null)).toEqual({ tileId: 'none', rotation: 0, height: 0 });
  });

  it('snaps rotation to quarter turns and clamps the level', () => {
    expect(normalizeCell({ tileId: 'mud', rotation: -90, height: 7 })).toEqual({ tileId: 'mud', rotation: 270, height: 3 });
    expect(normalizeCell({ tileId: 'mud', rotation: 450, height: -2 })).toEqual({ tileId: 'mud', rotation: 90, height: 0 });
  });

  it('defaults a missing height (files from before elevation)', () => {
    expect(normalizeCell({ tileId: 'mud', rotation: 0 }).height).toBe(0);
  });
});

describe('normalizeGrid', () => {
  it('rejects data that is not a grid', () => {
    expect(normalizeGrid(undefined)).toBeNull();
    expect(normalizeGrid([])).toBeNull();
    expect(normalizeGrid([[], []])).toBeNull();
    expect(normalizeGrid([1, 2])).toBeNull();
  });

  it('pads short rows so the grid stays rectangular', () => {
    const grid = normalizeGrid([[{ tileId: 'mud', rotation: 0 }, { tileId: 'mud', rotation: 0 }], [{ tileId: 'sea', rotation: 0 }]]);
    expect(grid?.[1]).toHaveLength(2);
    expect(grid?.[1][1].tileId).toBe('none');
  });
});

describe('normalizeInventory', () => {
  it('keeps known tiles with positive whole counts', () => {
    expect(normalizeInventory({ mud: 3.7, sea: '2', ghost_tile: 5, dirt: -1 })).toEqual({ mud: 3, sea: 2 });
  });

  it('rejects arrays and non-objects', () => {
    expect(normalizeInventory([1, 2])).toBeNull();
    expect(normalizeInventory('mud')).toBeNull();
  });
});

describe('tile catalogue', () => {
  it('has unique ids (saved files reference them)', () => {
    const ids = TILES.map(t => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
