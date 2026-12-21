import { describe, expect, it } from 'vitest';
import { DEFAULT_COLS, DEFAULT_ROWS, DEFAULT_TILE, TILE_MAP, TILES } from '../constants';
import { MapMode, TileSet } from '../types';
import { DEFAULT_MODE, DEFAULT_TILE_SIZE, isMapMode, MAP_MODES, MODE_CONFIG, tilesForMode } from '../utils/mapModes';
import { tileSetOf } from '../utils/tileGroups';

describe('map modes', () => {
  it('defaults to Custom, which shows every set', () => {
    expect(DEFAULT_MODE).toBe(MapMode.CUSTOM);
    expect(MODE_CONFIG[MapMode.CUSTOM].sets).toEqual(Object.values(TileSet));
    expect(tilesForMode(TILES, MapMode.CUSTOM)).toEqual(TILES);
  });

  it('switches to Custom without touching the map; the other modes reset it', () => {
    expect(MODE_CONFIG[MapMode.CUSTOM].resetsMap).toBe(false);
    expect(MODE_CONFIG[MapMode.FABRICATORS].resetsMap).toBe(true);
    expect(MODE_CONFIG[MapMode.CIVITAS].resetsMap).toBe(true);
  });

  it('keeps the current defaults for Custom and Fabricators', () => {
    for (const mode of [MapMode.CUSTOM, MapMode.FABRICATORS]) {
      expect(MODE_CONFIG[mode]).toMatchObject({
        clearTile: DEFAULT_TILE,
        rows: DEFAULT_ROWS,
        cols: DEFAULT_COLS,
        tileSize: DEFAULT_TILE_SIZE,
      });
    }
  });

  it('uses 12" Civitas tiles on a 6 x 5 grid cleared with Tile X', () => {
    expect(MODE_CONFIG[MapMode.CIVITAS]).toMatchObject({ clearTile: 'civitas_tile_x', cols: 6, rows: 5, tileSize: 12 });
  });

  it("uses 6\" Dragon's Rest tiles on a 10 x 8 grid cleared with Foundation", () => {
    expect(MODE_CONFIG[MapMode.DRAGONS_REST]).toMatchObject({
      resetsMap: true, clearTile: 'dragons_foundation', cols: 10, rows: 8, tileSize: 6,
    });
    const tiles = tilesForMode(TILES, MapMode.DRAGONS_REST);
    expect(tiles).toHaveLength(18);
    expect(tiles.every(t => t.id.startsWith('dragons_'))).toBe(true);
  });

  it('uses 112.5 mm Lumos tiles on a grid that fits a 5 x 4 feet table', () => {
    const { clearTile, cols, rows, tileSize } = MODE_CONFIG[MapMode.LUMOS];
    expect(clearTile).toBe('lumos_plate_6');
    expect(tileSize * 25.4).toBeCloseTo(112.5, 0);
    expect(cols * tileSize).toBeLessThanOrEqual(60);
    expect(rows * tileSize).toBeLessThanOrEqual(48);
    const tiles = tilesForMode(TILES, MapMode.LUMOS);
    expect(tiles).toHaveLength(30);
    expect(tiles.every(t => t.id.startsWith('lumos_plate_'))).toBe(true);
  });

  it('clears with a tile the mode shows', () => {
    for (const mode of MAP_MODES) {
      const tile = TILE_MAP[MODE_CONFIG[mode].clearTile];
      expect(tile).toBeDefined();
      expect(MODE_CONFIG[mode].sets).toContain(tileSetOf(tile));
    }
  });

  it('shows only the tiles of the mode sets', () => {
    const fabricators = tilesForMode(TILES, MapMode.FABRICATORS);
    const civitas = tilesForMode(TILES, MapMode.CIVITAS);
    expect(fabricators.some(t => t.id.startsWith('civitas_'))).toBe(false);
    expect(fabricators.some(t => t.id === DEFAULT_TILE)).toBe(true);
    expect(civitas.map(t => t.id)).toEqual(['civitas_tile_i', 'civitas_tile_t', 'civitas_tile_x', 'civitas_sunken_plaza']);
  });

  it('recognises saved mode values', () => {
    expect(isMapMode('Civitas')).toBe(true);
    expect(isMapMode('GW')).toBe(false);
    expect(isMapMode(undefined)).toBe(false);
  });
});
