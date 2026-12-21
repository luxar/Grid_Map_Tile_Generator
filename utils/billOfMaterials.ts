import { GridState, TileDefinition } from '../types';
import { TILES } from '../constants';
import { compareTileGroups } from './tileGroups';

// Tiles that are never counted or shown in the collection:
// 'none' is an empty cell; the aux tiles are filler cells of the multi-cell (Lava) Channel Long L.
export const IGNORED_TILES = new Set([
  'none',
  'channel_long_l_aux_1',
  'channel_long_l_aux_2',
  'lava_channel_long_l_aux_1',
  'lava_channel_long_l_aux_2',
]);

// Palette tiles that are made of several printed pieces. They are not listed
// themselves: their pieces are counted instead, and they are hidden from the collection.
export const COMPOSITE_TILES: Record<string, Record<string, number>> = {
  high_mud: { mud: 1, tile_riser: 1 },
};

/** True for tiles that the user prints and can own (shown in "My Collection"). */
export const isCollectableTile = (id: string) => !IGNORED_TILES.has(id) && !COMPOSITE_TILES[id];

/** Tiles listed in "My Collection". Retired tiles stay only while the user owns some. */
export const collectionTiles = (tiles: TileDefinition[], inventory: Record<string, number>): TileDefinition[] =>
  tiles.filter(tile => isCollectableTile(tile.id) && (tile.hidden !== 'retired' || inventory[tile.id] > 0));

/** Number of each physical piece needed to build the grid. */
export const countRequiredTiles = (grid: GridState): Map<string, number> => {
  const counts = new Map<string, number>();
  const add = (id: string, n: number) => counts.set(id, (counts.get(id) || 0) + n);
  for (const cell of grid.flat()) {
    if (IGNORED_TILES.has(cell.tileId)) continue;
    const pieces = COMPOSITE_TILES[cell.tileId];
    if (pieces) {
      for (const [id, n] of Object.entries(pieces)) add(id, n);
    } else {
      add(cell.tileId, 1);
    }
  }
  return counts;
};

export const sumCounts = (counts: Map<string, number>) =>
  Array.from(counts.values()).reduce((a, b) => a + b, 0);

export const countMissingTiles = (counts: Map<string, number>, inventory: Record<string, number>) => {
  let missing = 0;
  counts.forEach((needed, id) => {
    missing += Math.max(0, needed - (inventory[id] || 0));
  });
  return missing;
};

/** Tiles with a required count, sorted by set, then category, then label. */
export const getUsedTiles = (counts: Map<string, number>): TileDefinition[] =>
  TILES.filter(t => (counts.get(t.id) || 0) > 0).sort((a, b) =>
    compareTileGroups(a, b) || a.label.localeCompare(b.label)
  );
