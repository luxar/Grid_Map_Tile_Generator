import { describe, expect, it } from 'vitest';
import {
  COMPOSITE_TILES,
  IGNORED_TILES,
  countMissingTiles,
  countRequiredTiles,
  isCollectableTile,
  sumCounts,
} from '../utils/billOfMaterials';
import { CellData, GridState } from '../types';
import { TILE_MAP } from '../constants';

const cell = (tileId: string, height = 0): CellData => ({ tileId, rotation: 0, height });

describe('countRequiredTiles', () => {
  it('splits High Mud into a Mud tile and a Tile Riser', () => {
    const counts = countRequiredTiles([[cell('high_mud'), cell('mud')]]);
    expect(counts.get('mud')).toBe(2);
    expect(counts.get('tile_riser')).toBe(1);
    expect(counts.has('high_mud')).toBe(false);
    expect(sumCounts(counts)).toBe(3);
  });

  it('ignores empty cells and Channel Long L filler cells', () => {
    const grid: GridState = [[cell('none'), cell('channel_long_l_aux_1'), cell('channel_long_l_aux_2'), cell('channel_long_l')]];
    const counts = countRequiredTiles(grid);
    expect(Array.from(counts.keys())).toEqual(['channel_long_l']);
  });

  it('ignores Lava Channel Long L filler cells too', () => {
    const grid: GridState = [[cell('lava_channel_long_l'), cell('lava_channel_long_l_aux_1'), cell('lava_channel_long_l_aux_2')]];
    const counts = countRequiredTiles(grid);
    expect(Array.from(counts.keys())).toEqual(['lava_channel_long_l']);
  });

  it('does not add risers for elevation', () => {
    const counts = countRequiredTiles([[cell('mud', 3)]]);
    expect(counts.has('tile_riser')).toBe(false);
  });
});

describe('countMissingTiles', () => {
  it('counts only the shortfall', () => {
    const counts = new Map([['mud', 4], ['sea', 1]]);
    expect(countMissingTiles(counts, { mud: 1, sea: 5 })).toBe(3);
  });
});

describe('isCollectableTile', () => {
  it('hides composite and ignored tiles from the collection', () => {
    expect(isCollectableTile('high_mud')).toBe(false);
    expect(isCollectableTile('none')).toBe(false);
    expect(isCollectableTile('mud')).toBe(true);
  });

  it('only refers to tiles that exist', () => {
    const ids = [...IGNORED_TILES, ...Object.keys(COMPOSITE_TILES), ...Object.values(COMPOSITE_TILES).flatMap(Object.keys)];
    for (const id of ids) {
      expect(TILE_MAP[id], id).toBeDefined();
    }
  });
});
