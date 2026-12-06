import { useState, useEffect, useCallback, useReducer, useRef } from 'react';
import { MapGrid } from './components/MapGrid';
import { TilePalette } from './components/TilePalette';
import { ReportPanel } from './components/ReportPanel';
import { ResizeModal } from './components/ResizeModal';
import { HelpModal } from './components/HelpModal';
import { GridState, CellData, TileHistoryEntry } from './types';
import { DEFAULT_TILE, DEFAULT_COLS, DEFAULT_ROWS, TILE_MAP } from './constants';
import { downloadBlob, safeFileName } from './utils/download';
import { buildShareUrl, decodeMap, encodeMap, SHARE_HASH_PREFIX } from './utils/shareLink';

const INVENTORY_STORAGE_KEY = 'tilemap_inventory';
const MAP_STORAGE_KEY = 'tilemap_map';
const DEFAULT_TILE_SIZE = 4; // inches
const DEFAULT_GRID_NAME = 'Untitled Map';

const createInitialGrid = (rows: number, cols: number): GridState =>
  Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ tileId: DEFAULT_TILE, rotation: 0, height: 0 }))
  );

/** Coerces untrusted cell data (imported file or localStorage) into valid cells. */
const normalizeCell = (cell: any): CellData => {
  const isSupported = cell && typeof cell.tileId === 'string' && !!TILE_MAP[cell.tileId];
  const rotation = typeof cell?.rotation === 'number' && Number.isFinite(cell.rotation)
    ? ((Math.round(cell.rotation / 90) * 90) % 360 + 360) % 360
    : 0;
  const height = typeof cell?.height === 'number' && Number.isFinite(cell.height)
    ? Math.min(3, Math.max(0, Math.round(cell.height)))
    : 0;
  return { tileId: isSupported ? cell.tileId : 'none', rotation, height };
};

/** Returns a valid rectangular grid, or null if the data is not a usable grid. */
const normalizeGrid = (data: unknown): GridState | null => {
  if (!Array.isArray(data) || data.length === 0) return null;
  if (!data.every(row => Array.isArray(row))) return null;
  const cols = Math.max(...data.map((row: unknown[]) => row.length));
  if (cols === 0) return null;
  // Pad short rows so the grid stays rectangular
  return data.map((row: unknown[]) =>
    Array.from({ length: cols }, (_, c) => normalizeCell(row[c]))
  );
};

/** Keeps only known tile ids with non-negative integer counts. */
const normalizeInventory = (data: unknown): Record<string, number> | null => {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return null;
  const result: Record<string, number> = {};
  for (const [id, value] of Object.entries(data as Record<string, unknown>)) {
    if (!TILE_MAP[id]) continue;
    const count = typeof value === 'number' ? value : Number(value);
    if (Number.isFinite(count) && count > 0) {
      result[id] = Math.floor(count);
    }
  }
  return result;
};

interface SavedMap {
  name: string;
  tileSize: number;
  grid: GridState;
}

const loadSavedMap = (): SavedMap | null => {
  try {
    const raw = localStorage.getItem(MAP_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    const grid = normalizeGrid(data?.grid);
    if (!grid) return null;
    return {
      grid,
      name: typeof data.name === 'string' ? data.name : DEFAULT_GRID_NAME,
      tileSize: typeof data.tileSize === 'number' && data.tileSize > 0 ? data.tileSize : DEFAULT_TILE_SIZE,
    };
  } catch (e) {
    console.error('Failed to load map from local storage', e);
    return null;
  }
};

const loadSavedInventory = (): Record<string, number> => {
  try {
    const raw = localStorage.getItem(INVENTORY_STORAGE_KEY);
    return (raw && normalizeInventory(JSON.parse(raw))) || {};
  } catch (e) {
    console.error('Failed to load inventory from local storage', e);
    return {};
  }
};

// Grid and its undo history live in one reducer so every update is pure
// (safe under React StrictMode, which runs reducers twice in development).
interface MapState {
  grid: GridState;
  history: TileHistoryEntry[];
}

type MapAction =
  | { type: 'click'; row: number; col: number; tileId: string; height: number }
  | { type: 'paint'; row: number; col: number; tileId: string; height: number }
  | { type: 'undo' }
  | { type: 'reset' }
  | { type: 'resize'; rows: number; cols: number }
  | { type: 'load'; grid: GridState };

const mapReducer = (state: MapState, action: MapAction): MapState => {
  switch (action.type) {
    case 'click':
    case 'paint': {
      const { row, col, tileId, height } = action;
      const prevCell = state.grid[row]?.[col];
      if (!prevCell) return state;
      const sameTile = prevCell.tileId === tileId && (prevCell.height || 0) === height;

      let newCell: CellData;
      if (action.type === 'click') {
        // Clicking the same tile at the same height rotates it
        newCell = sameTile
          ? { ...prevCell, rotation: (prevCell.rotation + 90) % 360 }
          : { tileId, rotation: 0, height };
      } else {
        // Dragging only paints cells that differ
        if (sameTile) return state;
        newCell = { tileId, rotation: 0, height };
      }

      const grid = state.grid.map((r, ri) => (ri === row ? r.map((c, ci) => (ci === col ? newCell : c)) : r));
      return {
        grid,
        history: [...state.history, { row, col, previousCell: { ...prevCell }, newCell: { ...newCell } }],
      };
    }
    case 'undo': {
      const last = state.history[state.history.length - 1];
      if (!last) return state;
      const history = state.history.slice(0, -1);
      if (!state.grid[last.row]?.[last.col]) return { ...state, history };
      const grid = state.grid.map((r, ri) =>
        ri === last.row ? r.map((c, ci) => (ci === last.col ? { ...last.previousCell } : c)) : r
      );
      return { grid, history };
    }
    case 'reset': {
      // Recorded as history entries, so clearing the map can be undone
      const history = [...state.history];
      const grid = state.grid.map((r, ri) =>
        r.map((c, ci) => {
          const cleared: CellData = { tileId: DEFAULT_TILE, rotation: 0, height: 0 };
          if (c.tileId !== cleared.tileId || c.rotation !== 0 || (c.height || 0) !== 0) {
            history.push({ row: ri, col: ci, previousCell: { ...c }, newCell: cleared });
          }
          return cleared;
        })
      );
      return { grid, history };
    }
    case 'resize': {
      const grid: GridState = Array.from({ length: action.rows }, (_, r) =>
        Array.from({ length: action.cols }, (_, c) =>
          state.grid[r]?.[c] ? { ...state.grid[r][c] } : { tileId: DEFAULT_TILE, rotation: 0, height: 0 }
        )
      );
      return { grid, history: [] };
    }
    case 'load':
      return { grid: action.grid, history: [] };
  }
};

export default function App() {
  const [savedMap] = useState(loadSavedMap);
  const [{ grid, history }, dispatch] = useReducer(mapReducer, undefined, () => ({
    grid: savedMap?.grid ?? createInitialGrid(DEFAULT_ROWS, DEFAULT_COLS),
    history: [],
  }));
  const [selectedTileId, setSelectedTileId] = useState<string>(DEFAULT_TILE);
  const [currentHeight, setCurrentHeight] = useState<number>(0);
  const [inventory, setInventory] = useState<Record<string, number>>(loadSavedInventory);
  const [tileSize, setTileSize] = useState<number>(savedMap?.tileSize ?? DEFAULT_TILE_SIZE);
  const [gridName, setGridName] = useState<string>(savedMap?.name ?? DEFAULT_GRID_NAME);
  const [isResizeModalOpen, setIsResizeModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);

  // Autosave the current map so a page reload does not lose work
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      try {
        localStorage.setItem(MAP_STORAGE_KEY, JSON.stringify({ name: gridName, tileSize, grid }));
      } catch (e) {
        console.error('Failed to save map to local storage', e);
      }
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [grid, gridName, tileSize]);

  // Persist the inventory whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
    } catch (e) {
      console.error('Failed to save inventory to local storage', e);
    }
  }, [inventory]);

  // Open a map shared through a #map=... link
  const sharedLinkHandled = useRef(false);
  useEffect(() => {
    if (sharedLinkHandled.current) return; // StrictMode runs effects twice in development
    sharedLinkHandled.current = true;
    const { hash } = window.location;
    if (!hash.startsWith(SHARE_HASH_PREFIX)) return;

    // Drop the hash so a reload keeps the (autosaved) map instead of reopening the link
    const clearHash = () =>
      window.history.replaceState(null, '', window.location.pathname + window.location.search);

    decodeMap(hash.slice(SHARE_HASH_PREFIX.length))
      .then(shared => {
        const sharedGrid = normalizeGrid(shared.grid);
        if (!sharedGrid) throw new Error('Shared map has no valid grid');
        // Only ask when the open map has actual work in it (not just the default blank map)
        const hasWork = !!savedMap?.grid.flat().some(c => c.tileId !== DEFAULT_TILE);
        const confirmed = !hasWork || window.confirm(
          `Open the shared map "${shared.name || DEFAULT_GRID_NAME}"? It replaces the map you have open. ` +
          'Export your current map first if you want to keep it.'
        );
        if (!confirmed) return;
        dispatch({ type: 'load', grid: sharedGrid });
        setGridName(shared.name || DEFAULT_GRID_NAME);
        if (shared.tileSize > 0) setTileSize(shared.tileSize);
      })
      .catch(error => {
        console.error('Error opening shared map:', error);
        alert('This share link is invalid or damaged.');
      })
      .finally(clearHash);
  }, [savedMap]);

  const handleShareLink = async () => {
    try {
      const url = buildShareUrl(await encodeMap(gridName, tileSize, grid));
      try {
        await navigator.clipboard.writeText(url);
        alert('Share link copied to the clipboard.');
      } catch {
        // Clipboard access can be blocked: let the user copy it by hand
        window.prompt('Copy this link to share the map:', url);
      }
    } catch (error) {
      console.error('Error creating share link:', error);
      alert('Could not create a share link in this browser.');
    }
  };

  const runExport = async (format: 'png' | 'pdf') => {
    try {
      // Loaded on demand: the export code (and the PDF library) is not needed to start the app
      const { exportMapPng, exportMapPdf } = await import('./utils/exportMap');
      const exporter = format === 'png' ? exportMapPng : exportMapPdf;
      await exporter({ name: gridName, grid, tileSize, inventory });
    } catch (error) {
      console.error('Error exporting map:', error);
      alert('Export failed. Check console for details.');
    }
  };

  const handleUpdateInventory = (id: string, count: number) => {
    setInventory(prev => ({ ...prev, [id]: count }));
  };

  const handleUndo = useCallback(() => dispatch({ type: 'undo' }), []);

  // Keyboard shortcut listener for Ctrl+Z / Cmd+Z
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if user is typing in an input or textarea
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z') && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo]);

  const handleCellClick = (row: number, col: number) => {
    dispatch({ type: 'click', row, col, tileId: selectedTileId, height: currentHeight });
  };

  const handleCellEnter = (row: number, col: number) => {
    // Drag-to-paint
    dispatch({ type: 'paint', row, col, tileId: selectedTileId, height: currentHeight });
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      'Clear the whole map? Every tile will be set to Sidewalk. You can still undo this with Ctrl+Z.'
    );
    if (confirmed) dispatch({ type: 'reset' });
  };

  const handleResize = (newRows: number, newCols: number, newTileSize: number) => {
    setTileSize(newTileSize);
    dispatch({ type: 'resize', rows: newRows, cols: newCols });
    setIsResizeModalOpen(false);
  };

  const handleExportGrid = () => {
      const exportData = {
          name: gridName,
          rows: grid.length,
          cols: grid[0]?.length || 0,
          tileSize: tileSize,
          grid: grid
      };
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      downloadBlob(blob, `${safeFileName(gridName)}.json`);
  };

  const handleImportGrid = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/json';
      input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (!file) return;

          const reader = new FileReader();
          reader.onload = (event) => {
              try {
                  const content = event.target?.result as string;
                  const data = JSON.parse(content);

                  // Support both the wrapped format and the legacy raw array
                  const isWrapped = data && !Array.isArray(data) && typeof data === 'object';
                  const loadedGrid = normalizeGrid(isWrapped ? data.grid : data);
                  if (!loadedGrid) {
                      alert('Invalid grid file format');
                      return;
                  }

                  dispatch({ type: 'load', grid: loadedGrid });
                  if (isWrapped && typeof data.tileSize === 'number' && data.tileSize > 0) {
                      setTileSize(data.tileSize);
                  }
                  // Prefer the name stored in the file, then the file name
                  const fileName = file.name.replace(/\.[^/.]+$/, '');
                  const storedName = isWrapped && typeof data.name === 'string' ? data.name.trim() : '';
                  setGridName(storedName || fileName || DEFAULT_GRID_NAME);
              } catch (error) {
                  console.error('Error importing grid:', error);
                  alert('Failed to import grid file. Check console for details.');
              }
          };
          reader.readAsText(file);
      };
      input.click();
  };

  const handleExportCollection = () => {
      const blob = new Blob([JSON.stringify(inventory, null, 2)], { type: 'application/json' });
      downloadBlob(blob, 'tilemap_inventory.json');
  };

  const handleImportCollection = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/json';
      input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (!file) return;

          const reader = new FileReader();
          reader.onload = (event) => {
              try {
                  const content = event.target?.result as string;
                  const data = normalizeInventory(JSON.parse(content));
                  if (data) {
                      setInventory(data);
                  } else {
                      alert('Invalid collection file format');
                  }
              } catch (error) {
                  console.error('Error importing collection:', error);
                  alert('Failed to import collection file. Check console for details.');
              }
          };
          reader.readAsText(file);
      };
      input.click();
  };

  const totalWidthInches = (grid[0]?.length || 0) * tileSize;
  const totalHeightInches = grid.length * tileSize;
  const totalWidthCm = Math.round(totalWidthInches * 2.54);
  const totalHeightCm = Math.round(totalHeightInches * 2.54);

  return (
    <div className="flex flex-row h-screen w-full bg-slate-950 text-slate-200">
        
        <ResizeModal 
          isOpen={isResizeModalOpen}
          onClose={() => setIsResizeModalOpen(false)}
          onConfirm={handleResize}
          currentRows={grid.length}
          currentCols={grid[0]?.length || 0}
          currentTileSize={tileSize}
        />

        <HelpModal 
          isOpen={isHelpModalOpen}
          onClose={() => setIsHelpModalOpen(false)}
        />

        {/* Left Side: Palette (Toolbox) - Fixed width */}
        <div className="w-64 h-full flex-shrink-0 z-20 shadow-xl">
            <TilePalette 
                selectedTileId={selectedTileId} 
                onSelectTile={setSelectedTileId} 
            />
        </div>

        {/* Center: Map Area - Flexible grow */}
        <div className="flex-1 h-full relative flex flex-col min-w-0">
            {/* Header / Top Bar */}
            <div className="h-16 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between px-6 backdrop-blur-sm z-10">
                <div className="flex items-center gap-4">
                    <h1 className="text-xl font-bold text-white flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-brand-500 animate-pulse"></span>
                        TileMap Architect
                    </h1>
                    
                    <div className="h-6 w-px bg-slate-800 hidden sm:block"></div>
                    
                    <div className="flex items-center gap-2 group">
                        <input 
                            type="text" 
                            value={gridName}
                            onChange={(e) => setGridName(e.target.value)}
                            className="bg-transparent border-b border-transparent group-hover:border-slate-700 focus:border-brand-500 focus:bg-slate-900/50 focus:outline-none px-2 py-1 text-slate-200 placeholder-slate-600 font-medium w-40 sm:w-64 transition-all rounded-t"
                            placeholder="Untitled Map"
                            title="Rename Map"
                        />
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-700 group-hover:text-slate-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    <div className="text-sm text-slate-400 hidden lg:block">
                        {grid[0]?.length}x{grid.length} Grid <span className="text-slate-600 mx-1">|</span> {totalWidthInches}" x {totalHeightInches}" <span className="text-slate-600 mx-1">/</span> {totalWidthCm}cm x {totalHeightCm}cm
                    </div>
                    <div className="h-6 w-px bg-slate-800 mx-2 hidden lg:block"></div>
                    
                    <div className="flex items-center gap-2">
                        <label className="text-xs font-semibold text-slate-400 whitespace-nowrap">Elevation</label>
                        <select 
                            value={currentHeight} 
                            onChange={(e) => setCurrentHeight(Number(e.target.value))}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg px-2 py-1 focus:outline-none focus:border-brand-500 text-xs font-medium cursor-pointer transition-colors"
                        >
                            <option value={0}>0</option>
                            <option value={1}>1</option>
                            <option value={2}>2</option>
                            <option value={3}>3</option>
                        </select>
                    </div>

                    <div className="h-6 w-px bg-slate-800 mx-2 hidden lg:block"></div>

                    <button 
                        onClick={handleUndo}
                        disabled={history.length === 0}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors border text-xs font-medium ${
                            history.length > 0 
                                ? 'bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border-slate-700 cursor-pointer shadow-sm' 
                                : 'bg-slate-850 text-slate-600 border-slate-800/80 cursor-not-allowed opacity-50'
                        }`}
                        title={history.length > 0 ? `Deshacer última colocación (Ctrl+Z) - ${history.length} en historial` : 'No hay acciones para deshacer (Ctrl+Z)'}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a5 5 0 015 5v2m0 0l-4-4m4 4l4-4M3 10l4-4m-4 4l4 4" />
                        </svg>
                        <span>Deshacer</span>
                        {history.length > 0 && (
                            <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] bg-amber-400/20 text-amber-300 font-mono">
                                {history.length}
                            </span>
                        )}
                    </button>

                    <button 
                        onClick={() => setIsResizeModalOpen(true)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700 text-xs font-medium"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                        </svg>
                        Resize Map
                    </button>

                    <button 
                        onClick={handleReset}
                        className="flex items-center gap-2 px-3 py-1.5 bg-rose-950/30 hover:bg-rose-900/40 text-rose-400 rounded-lg transition-colors border border-rose-900/30 text-xs font-medium"
                        title="Set all tiles to Sidewalk (asks for confirmation, can be undone)"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Clear Map
                    </button>

                    <button 
                        onClick={() => setIsHelpModalOpen(true)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-indigo-950/30 hover:bg-indigo-900/40 text-indigo-400 rounded-lg transition-colors border border-indigo-900/30 text-xs font-medium"
                        title="How to use"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Help
                    </button>
                </div>
            </div>

            {/* Canvas */}
            <div className="flex-1 bg-slate-950 relative overflow-hidden">
                 {/* Subtle grid background pattern */}
                <div className="absolute inset-0 opacity-10 pointer-events-none" 
                    style={{ 
                        backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)', 
                        backgroundSize: '20px 20px' 
                    }}>
                </div>
                
                <MapGrid 
                    grid={grid} 
                    currentHeight={currentHeight}
                    onCellClick={handleCellClick} 
                    onCellEnter={handleCellEnter}
                />
            </div>
        </div>

        {/* Right Side: Report - 1/3 width essentially, but responsive */}
        <div className="w-80 lg:w-96 h-full flex-shrink-0 z-20 shadow-xl">
            <ReportPanel 
                grid={grid} 
                inventory={inventory}
                onUpdateInventory={handleUpdateInventory}
                onExportGrid={handleExportGrid}
                onImportGrid={handleImportGrid}
                onExportCollection={handleExportCollection}
                onImportCollection={handleImportCollection}
                onExportPng={() => runExport('png')}
                onExportPdf={() => runExport('pdf')}
                onShareLink={handleShareLink}
            />
        </div>

    </div>
  );
}