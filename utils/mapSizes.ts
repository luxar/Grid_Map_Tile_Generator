/** Most columns and rows the Resize dialog allows. */
export const MAX_GRID_CELLS = 50;

/** Inches to show: at most one decimal, for tiles that are not a whole number of inches. */
export const showInches = (inches: number): number => Number(inches.toFixed(1));

/** A Legion Imperialis table size, width × height in feet. */
export interface TablePreset {
  name: string;
  widthFt: number;
  heightFt: number;
}

export const LEGION_IMPERIALIS_PRESETS: TablePreset[] = [
  { name: 'Vanguard', widthFt: 3, heightFt: 4 },
  { name: 'Battlefront', widthFt: 6, heightFt: 4 },
  { name: 'Warfront', widthFt: 9, heightFt: 4 },
];

/**
 * Columns and rows of `tileSize`-inch tiles that cover a table of the given size in feet. A table
 * that is not a whole number of tiles is rounded up, so the map always covers it; capped at
 * MAX_GRID_CELLS.
 */
export const gridForTable = (widthFt: number, heightFt: number, tileSize: number): { cols: number; rows: number } => {
  const cells = (feet: number) => Math.min(MAX_GRID_CELLS, Math.max(1, Math.ceil((feet * 12) / tileSize - 1e-9)));
  return { cols: cells(widthFt), rows: cells(heightFt) };
};
