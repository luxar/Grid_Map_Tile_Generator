import { describe, expect, it } from 'vitest';
import { CATEGORY_SET, TILES, TILE_MAP } from '../constants';
import { TileCategory, TileSet } from '../types';
import { countRequiredTiles, getUsedTiles, isCollectableTile } from '../utils/billOfMaterials';
import { categoriesOfSet, categoryLabel, groupTilesBySet, tileSetOf } from '../utils/tileGroups';

const CIVITAS_IDS = ['civitas_tile_i', 'civitas_tile_t', 'civitas_tile_x'];

describe('tile sets', () => {
  it('assigns every category to a set', () => {
    for (const cat of Object.values(TileCategory)) {
      expect(Object.values(TileSet)).toContain(CATEGORY_SET[cat]);
    }
  });

  it('keeps all previous categories under Fabricators, in order', () => {
    expect(categoriesOfSet(TileSet.FABRICATORS)).toEqual([
      TileCategory.TERRAIN,
      TileCategory.ROAD,
      TileCategory.CHANNEL,
      TileCategory.LAVA_CHANNEL,
      TileCategory.DOCK,
      TileCategory.INDUSTRY,
      TileCategory.TRENCH,
      TileCategory.MUD,
    ]);
  });

  it('has a single Tiles category under Civitas', () => {
    expect(categoriesOfSet(TileSet.CIVITAS)).toEqual([TileCategory.CIVITAS_TILES]);
  });

  it('labels a category with its set', () => {
    expect(categoryLabel(TILE_MAP.civitas_tile_i)).toBe('Civitas · Tiles');
    expect(categoryLabel(TILE_MAP.road_i)).toBe('Fabricators · Road');
  });
});

describe('groupTilesBySet', () => {
  it('orders Fabricators before Civitas and drops empty groups', () => {
    const groups = groupTilesBySet([TILE_MAP.civitas_tile_x, TILE_MAP.mud, TILE_MAP.road_i]);
    expect(groups.map(g => g.set)).toEqual([TileSet.FABRICATORS, TileSet.CIVITAS]);
    expect(groups[0].categories.map(c => c.category)).toEqual([TileCategory.ROAD, TileCategory.MUD]);
    expect(groups[1].categories[0].tiles.map(t => t.id)).toEqual(['civitas_tile_x']);
  });

  it('returns nothing for no tiles', () => {
    expect(groupTilesBySet([])).toEqual([]);
  });

  it('keeps every tile exactly once', () => {
    const ids = groupTilesBySet(TILES).flatMap(g => g.categories.flatMap(c => c.tiles.map(t => t.id)));
    expect(ids.sort()).toEqual(TILES.map(t => t.id).sort());
  });
});

describe('Civitas tiles', () => {
  it('have their own paved road icons, with a dark band and yellow edge lines', () => {
    for (const id of CIVITAS_IDS) {
      const tile = TILE_MAP[id];
      expect(tile.category).toBe(TileCategory.CIVITAS_TILES);
      expect(tileSetOf(tile)).toBe(TileSet.CIVITAS);
      expect(tile.iconType.startsWith('civitas_road_')).toBe(true);
      expect(tile.bgColor).toBe(TILE_MAP.dragons_foundation.bgColor);
      expect(tile.fgColor).toBe(TILE_MAP.road_i.fgColor);
      expect(tile.lineColor).toBe('#e0a020');
    }
  });

  it('are collectable and counted one piece each', () => {
    const counts = countRequiredTiles([[
      { tileId: 'civitas_tile_i', rotation: 0 },
      { tileId: 'civitas_tile_t', rotation: 90 },
      { tileId: 'civitas_tile_x', rotation: 0 },
      { tileId: 'civitas_tile_i', rotation: 180 },
    ]]);
    expect(counts.get('civitas_tile_i')).toBe(2);
    expect(counts.get('civitas_tile_t')).toBe(1);
    expect(counts.get('civitas_tile_x')).toBe(1);
    for (const id of CIVITAS_IDS) expect(isCollectableTile(id)).toBe(true);
  });

  it('are listed after Fabricators tiles in the bill of materials', () => {
    const counts = new Map([['civitas_tile_i', 1], ['road_x', 1], ['mud', 1]]);
    expect(getUsedTiles(counts).map(t => t.id)).toEqual(['road_x', 'mud', 'civitas_tile_i']);
  });
});
