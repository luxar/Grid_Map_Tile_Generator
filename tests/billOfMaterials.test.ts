import { describe, expect, it } from 'vitest';
import {
  collectionTiles,
  COMPOSITE_TILES,
  IGNORED_TILES,
  countMissingTiles,
  countRequiredTiles,
  isCollectableTile,
  sumCounts,
} from '../utils/billOfMaterials';
import { CellData, GridState, TileCategory } from '../types';
import { TILE_MAP, TILES } from '../constants';
import { paletteTiles } from '../utils/tileGroups';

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

describe('45° tiles', () => {
  it('count as one piece of their own', () => {
    const counts = countRequiredTiles([[cell('road_i_45_a'), cell('road_i_45_a'), cell('road_i'), cell('ground_45')]]);
    expect(Object.fromEntries(counts)).toEqual({ road_i_45_a: 2, road_i: 1, ground_45: 1 });
  });
});

describe('hidden tiles', () => {
  const paletteIds = paletteTiles(TILES, TileCategory.TERRAIN).map(t => t.id);
  const owned = (inventory: Record<string, number>) => collectionTiles(TILES, inventory).map(t => t.id);

  it('keeps Tile Riser in the collection but not in the palette', () => {
    expect(paletteIds).not.toContain('tile_riser');
    expect(owned({})).toContain('tile_riser');
  });

  it('shows the retired Dirt only to users who own some, and still counts it on old maps', () => {
    expect(paletteIds).not.toContain('dirt');
    expect(owned({})).not.toContain('dirt');
    expect(owned({ dirt: 2 })).toContain('dirt');
    expect(countRequiredTiles([[cell('dirt')]]).get('dirt')).toBe(1);
  });
});
