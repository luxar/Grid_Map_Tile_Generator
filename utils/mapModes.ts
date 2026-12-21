import { DEFAULT_COLS, DEFAULT_ROWS, DEFAULT_TILE } from '../constants';
import { MapMode, TileDefinition, TileSet } from '../types';
import { tileSetOf } from './tileGroups';

/** Default tile size in inches (Fabricator's Lair tiles). */
export const DEFAULT_TILE_SIZE = 4;

export interface ModeConfig {
  /** Tile sets shown in the palette and in My Collection. */
  sets: TileSet[];
  /** Tile used by Clear Map, by a mode switch and for new cells when the map grows. */
  clearTile: string;
  /**
   * Whether switching to this mode starts a blank map (asks first). When false the switch only
   * changes which tiles are shown: the map, its size and the tile size are kept.
   */
  resetsMap: boolean;
  /** Grid size set when switching to this mode (if it resets the map). */
  rows: number;
  cols: number;
  /** Tile size in inches set when switching to this mode (if it resets the map). */
  tileSize: number;
  description: string;
}

export const MODE_CONFIG: Record<MapMode, ModeConfig> = {
  [MapMode.CUSTOM]: {
    sets: [TileSet.FABRICATORS, TileSet.CIVITAS, TileSet.DRAGONS_REST, TileSet.LUMOS],
    resetsMap: false,
    clearTile: DEFAULT_TILE,
    rows: DEFAULT_ROWS,
    cols: DEFAULT_COLS,
    tileSize: DEFAULT_TILE_SIZE,
    description: 'All tile sets.',
  },
  [MapMode.FABRICATORS]: {
    sets: [TileSet.FABRICATORS],
    resetsMap: true,
    clearTile: DEFAULT_TILE,
    rows: DEFAULT_ROWS,
    cols: DEFAULT_COLS,
    tileSize: DEFAULT_TILE_SIZE,
    description: "Fabricator's Lair tiles only.",
  },
  [MapMode.CIVITAS]: {
    sets: [TileSet.CIVITAS],
    resetsMap: true,
    clearTile: 'civitas_tile_x',
    rows: 5,
    cols: 6,
    tileSize: 12,
    description: 'Civitas tiles only.',
  },
  [MapMode.DRAGONS_REST]: {
    sets: [TileSet.DRAGONS_REST],
    resetsMap: true,
    clearTile: 'dragons_foundation',
    rows: 8,
    cols: 10,
    tileSize: 6,
    description: "The Dragon's Rest tiles only.",
  },
  // Tiles of 112.5 mm; the grid is the biggest one that fits a 5' × 4' table
  [MapMode.LUMOS]: {
    sets: [TileSet.LUMOS],
    resetsMap: true,
    clearTile: 'lumos_plate_6',
    rows: 10,
    cols: 13,
    tileSize: 4.43,
    description: 'Lumos Concretium Fields tiles only.',
  },
};

export const MAP_MODES = Object.values(MapMode);
export const DEFAULT_MODE = MapMode.CUSTOM;

export const isMapMode = (value: unknown): value is MapMode =>
  typeof value === 'string' && (MAP_MODES as string[]).includes(value);

/** The tiles of the sets a mode shows, in their original order. */
export const tilesForMode = (tiles: TileDefinition[], mode: MapMode): TileDefinition[] => {
  const { sets } = MODE_CONFIG[mode];
  return tiles.filter(tile => sets.includes(tileSetOf(tile)));
};
