// Validation of untrusted map data: imported files, localStorage and share links.
// Old files must keep loading, so anything unknown gets a safe default instead of an error.

import { CellData, GridState } from '../types';
import { TILE_MAP } from '../constants';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

/** Coerces untrusted cell data into a valid cell: unknown tiles become empty cells. */
export const normalizeCell = (cell: unknown): CellData => {
  const data = isRecord(cell) ? cell : {};
  const tileId = typeof data.tileId === 'string' && TILE_MAP[data.tileId] ? data.tileId : 'none';
  const rotation = typeof data.rotation === 'number' && Number.isFinite(data.rotation)
    ? ((Math.round(data.rotation / 90) * 90) % 360 + 360) % 360
    : 0;
  const height = typeof data.height === 'number' && Number.isFinite(data.height)
    ? Math.min(3, Math.max(0, Math.round(data.height)))
    : 0;
  return { tileId, rotation, height };
};

/** Returns a valid rectangular grid, or null if the data is not a usable grid. */
export const normalizeGrid = (data: unknown): GridState | null => {
  if (!Array.isArray(data) || data.length === 0) return null;
  if (!data.every(row => Array.isArray(row))) return null;
  const rows = data as unknown[][];
  const cols = Math.max(...rows.map(row => row.length));
  if (cols === 0) return null;
  // Pad short rows so the grid stays rectangular
  return rows.map(row => Array.from({ length: cols }, (_, c) => normalizeCell(row[c])));
};

/** Keeps only known tile ids with positive integer counts. */
export const normalizeInventory = (data: unknown): Record<string, number> | null => {
  if (!isRecord(data) || Array.isArray(data)) return null;
  const result: Record<string, number> = {};
  for (const [id, value] of Object.entries(data)) {
    if (!TILE_MAP[id]) continue;
    const count = typeof value === 'number' ? value : Number(value);
    if (Number.isFinite(count) && count > 0) {
      result[id] = Math.floor(count);
    }
  }
  return result;
};
