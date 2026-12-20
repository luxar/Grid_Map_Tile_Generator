import { describe, expect, it } from 'vitest';
import { gridForTable, LEGION_IMPERIALIS_PRESETS, MAX_GRID_CELLS } from '../utils/mapSizes';

describe('table presets', () => {
  it('lists the Legion Imperialis sizes in feet, width x height', () => {
    expect(LEGION_IMPERIALIS_PRESETS.map(p => [p.name, p.widthFt, p.heightFt])).toEqual([
      ['Vanguard', 3, 4],
      ['Battlefront', 6, 4],
      ['Warfront', 9, 4],
    ]);
  });

  it('fits whole tiles of every vendor size', () => {
    expect(gridForTable(6, 4, 4)).toEqual({ cols: 18, rows: 12 });
    expect(gridForTable(9, 4, 6)).toEqual({ cols: 18, rows: 8 });
    expect(gridForTable(3, 4, 12)).toEqual({ cols: 3, rows: 4 });
  });

  it('rounds up so the map covers the table, and stays within the limit', () => {
    expect(gridForTable(3, 4, 5)).toEqual({ cols: 8, rows: 10 });
    expect(gridForTable(9, 4, 1)).toEqual({ cols: MAX_GRID_CELLS, rows: 48 });
  });
});
