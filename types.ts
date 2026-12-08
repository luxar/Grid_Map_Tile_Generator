export enum TileCategory {
  TERRAIN = 'Terrain',
  ROAD = 'Road',
  CHANNEL = 'Channel',
  LAVA_CHANNEL = 'Lava Channel',
  DOCK = 'Dock',
  INDUSTRY = 'Industry',
  TRENCH = 'Trench',
  MUD = 'Mud',
  CIVITAS_TILES = 'Tiles',
}

/** Top-level tile set (maker / range). Each category belongs to one set (see CATEGORY_SET). */
export enum TileSet {
  FABRICATORS = 'Fabricators',
  CIVITAS = 'Civitas',
}

/** Editor mode: which tile system the map is built with (grid size, tile size, tiles shown). */
// Order = order in the Vendor selector and the start dialog (Custom last)
export enum MapMode {
  FABRICATORS = 'Fabricators',
  CIVITAS = 'Civitas',
  CUSTOM = 'Custom',
}

export interface TileDefinition {
  id: string;
  label: string;
  category: TileCategory;
  bgColor: string;
  fgColor: string;
  iconType: string; // Used to render specific SVG shapes
  /** Colour of the dashed centre line of road icons. Defaults to bgColor. */
  lineColor?: string;
}

export interface CellData {
  tileId: string;
  rotation: number;
  height?: number;
}

export type GridState = CellData[][]; // 2D array of CellData

/** Editing tools of the map canvas. */
export type EditorTool = 'paint' | 'erase' | 'fill' | 'rect' | 'pick';