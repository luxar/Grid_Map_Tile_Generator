import { CellData, GridState } from '../types';
import { DEFAULT_TILE } from '../constants';

/** Maximum number of undo steps kept in memory. */
export const HISTORY_LIMIT = 100;

/**
 * The grid and its undo/redo history. History entries are whole-grid snapshots: updates copy only
 * the rows and cells they change, so a snapshot costs little memory. Keeping everything in one
 * reducer keeps updates pure (safe under React StrictMode, which runs reducers twice in development).
 */
export interface MapState {
  grid: GridState;
  past: GridState[];
  future: GridState[];
  /** The grid when the current stroke (mouse down to mouse up) began; null outside a stroke. */
  strokeBase: GridState | null;
}

export interface CellChange {
  row: number;
  col: number;
  cell: CellData;
}

export type MapAction =
  /** Starts a stroke: changes until strokeEnd become one undo step. */
  | { type: 'strokeStart' }
  | { type: 'strokeEnd' }
  /** Sets cells. Outside a stroke it is its own undo step. */
  | { type: 'apply'; changes: CellChange[] }
  | { type: 'undo' }
  | { type: 'redo' }
  /** Sets every cell to `tileId` (default: Sidewalk). */
  | { type: 'reset'; tileId?: string }
  /** New cells get `fillTileId` (default: Sidewalk). */
  | { type: 'resize'; rows: number; cols: number; fillTileId?: string }
  /** Replaces the whole grid as one undo step (a mode switch). */
  | { type: 'replace'; grid: GridState }
  /** Opens another map: the undo history starts again. */
  | { type: 'load'; grid: GridState };

export const createInitialGrid = (rows: number, cols: number, tileId: string = DEFAULT_TILE): GridState =>
  Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ tileId, rotation: 0, height: 0 }))
  );

export const createMapState = (grid: GridState): MapState => ({ grid, past: [], future: [], strokeBase: null });

export const sameCell = (a: CellData, b: CellData) =>
  a.tileId === b.tileId && a.rotation === b.rotation && (a.height || 0) === (b.height || 0);

/** Returns a new grid with the changes applied, or the same grid if nothing changed. */
const applyChanges = (grid: GridState, changes: CellChange[]): GridState => {
  let next: GridState | null = null;
  for (const { row, col, cell } of changes) {
    const prev = grid[row]?.[col];
    if (!prev || sameCell(prev, cell)) continue;
    if (!next) next = grid.slice();
    if (next[row] === grid[row]) next[row] = grid[row].slice();
    next[row][col] = { ...cell };
  }
  return next ?? grid;
};

/** Makes `grid` the current grid as a new undo step. */
const commit = (state: MapState, grid: GridState): MapState =>
  grid === state.grid
    ? state
    : { grid, past: [...state.past, state.grid].slice(-HISTORY_LIMIT), future: [], strokeBase: null };

export const mapReducer = (state: MapState, action: MapAction): MapState => {
  switch (action.type) {
    case 'strokeStart':
      return state.strokeBase ? state : { ...state, strokeBase: state.grid };

    case 'strokeEnd': {
      const base = state.strokeBase;
      if (!base) return state;
      if (base === state.grid) return { ...state, strokeBase: null };
      return { grid: state.grid, past: [...state.past, base].slice(-HISTORY_LIMIT), future: [], strokeBase: null };
    }

    case 'apply': {
      const grid = applyChanges(state.grid, action.changes);
      if (grid === state.grid) return state;
      return state.strokeBase ? { ...state, grid } : commit(state, grid);
    }

    case 'undo': {
      if (state.strokeBase || state.past.length === 0) return state;
      const grid = state.past[state.past.length - 1];
      return { grid, past: state.past.slice(0, -1), future: [...state.future, state.grid], strokeBase: null };
    }

    case 'redo': {
      if (state.strokeBase || state.future.length === 0) return state;
      const grid = state.future[state.future.length - 1];
      return { grid, past: [...state.past, state.grid], future: state.future.slice(0, -1), strokeBase: null };
    }

    case 'reset': {
      const cleared: CellData = { tileId: action.tileId ?? DEFAULT_TILE, rotation: 0, height: 0 };
      const changes = state.grid.flatMap((r, row) => r.map((_, col) => ({ row, col, cell: cleared })));
      return commit(state, applyChanges(state.grid, changes));
    }

    case 'resize': {
      if (action.rows === state.grid.length && action.cols === (state.grid[0]?.length || 0)) return state;
      const grid: GridState = Array.from({ length: action.rows }, (_, r) =>
        Array.from({ length: action.cols }, (_, c) =>
          state.grid[r]?.[c] ?? { tileId: action.fillTileId ?? DEFAULT_TILE, rotation: 0, height: 0 }
        )
      );
      return commit(state, grid);
    }

    case 'replace':
      if (state.strokeBase) return state;
      return commit(state, action.grid);

    case 'load':
      return createMapState(action.grid);
  }
};
