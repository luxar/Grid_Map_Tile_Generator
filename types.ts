export enum TileCategory {
  TERRAIN = 'Terrain',
  ROAD = 'Road',
  WATER = 'Water',
  LAVA = 'Lava',
  INDUSTRY = 'Industry',
  TRENCH = 'Trench',
  MUD = 'Mud',
  CIVITAS_TILES = 'Tiles',
  DRAGONS_STREETS = 'Streets',
  DRAGONS_WATER = 'Water Run-off',
  DRAGONS_45 = '45° Tiles',
  LUMOS_BASIC = 'Basic Tiles',
}

/** Top-level tile set (maker / range). Each category belongs to one set (see CATEGORY_SET). */
export enum TileSet {
  FABRICATORS = 'Fabricators',
  CIVITAS = 'Civitas',
  DRAGONS_REST = "The Dragon's Rest",
  LUMOS = 'Lumos',
}

/** Editor mode: which tile system the map is built with (grid size, tile size, tiles shown). */
// Order = order in the Vendor selector and the start dialog (Custom last)
export enum MapMode {
  FABRICATORS = 'Fabricators',
  CIVITAS = 'Civitas',
  DRAGONS_REST = "The Dragon's Rest",
  LUMOS = 'Lumos',
  CUSTOM = 'Custom',
}

/**
 * Half of a 45° tile that is kept, by the corner of its right angle: a = top right, b = bottom left,
 * c = top left, d = bottom right.
 */
export type DiagonalCut = 'a' | 'b' | 'c' | 'd';

export interface TileDefinition {
  id: string;
  label: string;
  category: TileCategory;
  bgColor: string;
  fgColor: string;
  iconType: string; // Used to render specific SVG shapes
  /**
   * Left out of the palette; maps that use the tile still work. `palette`: still in My Collection.
   * `retired`: in My Collection only while the user owns some.
   */
  hidden?: 'palette' | 'retired';
  /** 45° tile: the artwork is cut along a diagonal and only this half is drawn. */
  cut?: DiagonalCut;
  /** Colour of the dashed centre line of road icons. Defaults to bgColor. */
  lineColor?: string;
  /** Colour of the wave lines drawn on channel and dock water. No waves when unset. */
  waveColor?: string;
  /** Colour of the glowing cracks drawn on lava. No cracks when unset. */
  crackColor?: string;
  /** Colour of the dark crust patches drawn on lava. No crust when unset. */
  crustColor?: string;
}

export interface CellData {
  tileId: string;
  rotation: number;
  height?: number;
}

export type GridState = CellData[][]; // 2D array of CellData

/** Editing tools of the map canvas. */
export type EditorTool = 'paint' | 'erase' | 'fill' | 'rect' | 'pick';