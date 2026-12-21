import { useState, useEffect, useCallback, useMemo, useReducer, useRef } from 'react';
import { MapGrid } from './components/MapGrid';
import { TilePalette } from './components/TilePalette';
import { ReportPanel } from './components/ReportPanel';
import { ResizeModal } from './components/ResizeModal';
import { HelpModal } from './components/HelpModal';
import { ModeModal } from './components/ModeModal';
import { ChangelogModal } from './components/ChangelogModal';
import { VendorModal } from './components/VendorModal';
import { OverflowMenu } from './components/OverflowMenu';
import { Toolbar, TOOL_KEYS } from './components/Toolbar';
import { countMissingTiles, countRequiredTiles } from './utils/billOfMaterials';
import { useDialog } from './utils/useDialog';
import { DESKTOP_QUERY, TABLET_QUERY, useMediaQuery } from './utils/useMediaQuery';
import { GridState, CellData, EditorTool, MapMode } from './types';
import { DEFAULT_TILE, DEFAULT_COLS, DEFAULT_ROWS, TILE_MAP } from './constants';
import { DEFAULT_MODE, DEFAULT_TILE_SIZE, isMapMode, MODE_CONFIG } from './utils/mapModes';
import { normalizeGrid, normalizeInventory } from './utils/mapData';
import { downloadBlob, safeFileName } from './utils/download';
import { buildShareUrl, decodeMap, encodeMap, SHARE_HASH_PREFIX } from './utils/shareLink';
import { showInches } from './utils/mapSizes';
import { createInitialGrid, createMapState, mapReducer } from './utils/mapReducer';
import { CellPos, fillRect, floodFill } from './utils/mapTools';
import { checkFit, Incomplete, Misfit } from './utils/tileFit';
import { isTypingTarget } from './utils/keyboard';

const INVENTORY_STORAGE_KEY = 'tilemap_inventory';
const MAP_STORAGE_KEY = 'tilemap_map';
/** Whether the report column is collapsed on desktop (a view preference, not map data). */
const REPORT_COLLAPSED_KEY = 'tilemap_report_collapsed';
/** Whether the fit checker is on (a view preference, not map data). */
const CHECKER_KEY = 'tilemap_checker';
const DEFAULT_GRID_NAME = 'Untitled Map';
/** What the eraser leaves behind: an empty cell, which is not counted in the bill of materials. */
const ERASED_CELL: CellData = { tileId: 'none', rotation: 0, height: 0 };

const NO_MISFITS: Misfit[] = [];
const NO_INCOMPLETE: Incomplete[] = [];

interface SavedMap {
  name: string;
  tileSize: number;
  grid: GridState;
  mode: MapMode;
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
      // Saves from before modes existed open in Custom mode, which shows every tile
      mode: isMapMode(data.mode) ? data.mode : DEFAULT_MODE,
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

export default function App() {
  const [savedMap] = useState(loadSavedMap);
  const [{ grid, past, future }, dispatch] = useReducer(mapReducer, undefined, () =>
    createMapState(savedMap?.grid ?? createInitialGrid(DEFAULT_ROWS, DEFAULT_COLS))
  );
  const [selectedTileId, setSelectedTileId] = useState<string>(DEFAULT_TILE);
  const [currentHeight, setCurrentHeight] = useState<number>(0);
  const [brushRotation, setBrushRotation] = useState<number>(0);
  const [tool, setTool] = useState<EditorTool>('paint');
  const brush: CellData = { tileId: selectedTileId, rotation: brushRotation, height: currentHeight };
  const [inventory, setInventory] = useState<Record<string, number>>(loadSavedInventory);
  const [tileSize, setTileSize] = useState<number>(savedMap?.tileSize ?? DEFAULT_TILE_SIZE);
  const [gridName, setGridName] = useState<string>(savedMap?.name ?? DEFAULT_GRID_NAME);
  const [isResizeModalOpen, setIsResizeModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isChangelogOpen, setIsChangelogOpen] = useState(false);
  const [mode, setMode] = useState<MapMode>(savedMap?.mode ?? DEFAULT_MODE);
  /** Mode picked in the dropdown, waiting for the user to confirm the switch. */
  const [pendingMode, setPendingMode] = useState<MapMode | null>(null);
  /** On page load, ask which vendor to design for (not when opening a shared map link). */
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(
    () => !window.location.hash.startsWith(SHARE_HASH_PREFIX)
  );
  const modeConfig = MODE_CONFIG[mode];
  const clearTileLabel = TILE_MAP[modeConfig.clearTile]?.label ?? modeConfig.clearTile;

  // Small screens: the palette (phones) and the report (phones and tablets) slide in over the map
  const isTablet = useMediaQuery(TABLET_QUERY);
  const isDesktop = useMediaQuery(DESKTOP_QUERY);
  const paletteIsDrawer = !isTablet;
  const reportIsDrawer = !isDesktop;
  const [mobilePanel, setMobilePanel] = useState<'palette' | 'report' | null>(null);
  const paletteOpen = paletteIsDrawer && mobilePanel === 'palette';
  const reportOpen = reportIsDrawer && mobilePanel === 'report';
  const closePanel = useCallback(() => setMobilePanel(null), []);
  const paletteRef = useDialog<HTMLDivElement>(paletteOpen, closePanel);
  const reportRef = useDialog<HTMLDivElement>(reportOpen, closePanel);
  const panelOpen = paletteOpen || reportOpen;
  // Desktop: the report column can be collapsed to a narrow strip to give the map more room
  const [reportCollapsed, setReportCollapsed] = useState(() => {
    try {
      return localStorage.getItem(REPORT_COLLAPSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const reportHidden = isDesktop && reportCollapsed;
  const reportToggled = useRef(false);
  const toggleReport = (collapsed: boolean) => {
    reportToggled.current = true;
    setReportCollapsed(collapsed);
  };
  useEffect(() => {
    try {
      localStorage.setItem(REPORT_COLLAPSED_KEY, reportCollapsed ? '1' : '0');
    } catch {
      // Storage can be blocked: the panel simply opens expanded next time
    }
    // The button that was pressed is gone: move the focus to the one that replaced it
    if (reportToggled.current) {
      reportToggled.current = false;
      document.getElementById(reportCollapsed ? 'report-expand' : 'report-collapse')?.focus();
    }
  }, [reportCollapsed]);
  // Fit checker: marks the joints between tiles that do not match
  const [checkerEnabled, setCheckerEnabled] = useState(() => {
    try {
      return localStorage.getItem(CHECKER_KEY) === '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(CHECKER_KEY, checkerEnabled ? '1' : '0');
    } catch {
      // Storage can be blocked: the checker simply starts off next time
    }
  }, [checkerEnabled]);
  const fitReport = useMemo(() => (checkerEnabled ? checkFit(grid) : null), [checkerEnabled, grid]);
  /** Whether the open map is more than a blank one. */
  const hasWork = useMemo(() => grid.some(row => row.some(cell => cell.tileId !== modeConfig.clearTile)), [grid, modeConfig]);
  const missingCount = useMemo(() => countMissingTiles(countRequiredTiles(grid), inventory), [grid, inventory]);

  // Autosave the current map so a page reload does not lose work
  useEffect(() => {
    const save = () => {
      cancel();
      try {
        localStorage.setItem(MAP_STORAGE_KEY, JSON.stringify({ name: gridName, tileSize, grid, mode }));
      } catch (e) {
        console.error('Failed to save map to local storage', e);
      }
    };
    const timeout = window.setTimeout(save, 300);
    // Leaving the page before the timer ends: save the last change now
    window.addEventListener('pagehide', save);
    const cancel = () => {
      window.clearTimeout(timeout);
      window.removeEventListener('pagehide', save);
    };
    return cancel;
  }, [grid, gridName, tileSize, mode]);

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
        const hasSavedWork = !!savedMap?.grid.flat().some(c => c.tileId !== DEFAULT_TILE);
        const confirmed = !hasSavedWork || window.confirm(
          `Open the shared map "${shared.name || DEFAULT_GRID_NAME}"? It replaces the map you have open. ` +
          'Export your current map first if you want to keep it.'
        );
        if (!confirmed) return;
        dispatch({ type: 'load', grid: sharedGrid });
        setMode(DEFAULT_MODE); // share links do not carry a mode: show every tile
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
      // Phones and tablets: the system share sheet
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: gridName || DEFAULT_GRID_NAME, url });
          return;
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') return; // the user closed it
          // Otherwise fall back to the clipboard
        }
      }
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
  const handleRedo = useCallback(() => dispatch({ type: 'redo' }), []);
  const rotateBrush = useCallback((delta: number) => setBrushRotation(r => (r + delta + 360) % 360), []);

  // Shortcuts: Ctrl+Z undo, Ctrl+Y / Ctrl+Shift+Z redo, R / Shift+R rotate the brush, tool letters
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target) || isResizeModalOpen || isHelpModalOpen || isChangelogOpen || isVendorModalOpen || pendingMode || panelOpen) return;
      const key = e.key.toLowerCase();

      if (e.ctrlKey || e.metaKey) {
        if (key === 'z' && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
        } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
          e.preventDefault();
          handleRedo();
        }
        return;
      }
      if (e.altKey) return;

      if (key === 'r') {
        rotateBrush(e.shiftKey ? -90 : 90);
      } else if (TOOL_KEYS[key] && !e.shiftKey) {
        setTool(TOOL_KEYS[key]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo, rotateBrush, isResizeModalOpen, isHelpModalOpen, isChangelogOpen, isVendorModalOpen, pendingMode, panelOpen]);

  const handleCellDown = (row: number, col: number, altKey: boolean) => {
    const cell = grid[row]?.[col];
    if (!cell) return;
    switch (altKey ? 'pick' : tool) {
      case 'pick':
        setSelectedTileId(cell.tileId);
        setBrushRotation(cell.rotation);
        setCurrentHeight(cell.height || 0);
        if (!altKey) setTool('paint');
        return;
      case 'fill':
        dispatch({ type: 'apply', changes: floodFill(grid, row, col, brush) });
        return;
      case 'erase':
        dispatch({ type: 'strokeStart' });
        dispatch({ type: 'apply', changes: [{ row, col, cell: ERASED_CELL }] });
        return;
      case 'paint': {
        // Clicking a placed tile of the same type and level rotates it
        const sameTile = cell.tileId === brush.tileId && (cell.height || 0) === brush.height;
        const next = sameTile ? { ...cell, rotation: (cell.rotation + 90) % 360 } : brush;
        // The brush follows the rotated tile, so the next tile is placed at the same angle
        if (sameTile) setBrushRotation(next.rotation);
        dispatch({ type: 'strokeStart' });
        dispatch({ type: 'apply', changes: [{ row, col, cell: next }] });
        return;
      }
      case 'rect':
        return; // MapGrid tracks the drag and calls handleRect
    }
  };

  const handleCellDrag = (row: number, col: number) => {
    const cell = tool === 'erase' ? ERASED_CELL : brush;
    dispatch({ type: 'apply', changes: [{ row, col, cell }] });
  };

  const handleStrokeEnd = () => dispatch({ type: 'strokeEnd' });

  const handleRect = (a: CellPos, b: CellPos) => dispatch({ type: 'apply', changes: fillRect(a, b, brush) });

  const handleReset = () => {
    const confirmed = window.confirm(
      `Clear the whole map? Every tile will be set to ${clearTileLabel}. You can still undo this with Ctrl+Z.`
    );
    if (confirmed) dispatch({ type: 'reset', tileId: modeConfig.clearTile });
  };

  const handleResize = (newRows: number, newCols: number, newTileSize: number) => {
    setTileSize(newTileSize);
    dispatch({ type: 'resize', rows: newRows, cols: newCols, fillTileId: modeConfig.clearTile });
    setIsResizeModalOpen(false);
  };

  // Switching mode starts a blank map of the mode's size (one undo step)
  const handleConfirmMode = (newMode: MapMode) => {
    const config = MODE_CONFIG[newMode];
    dispatch({ type: 'replace', grid: createInitialGrid(config.rows, config.cols, config.clearTile) });
    setTileSize(config.tileSize);
    setMode(newMode);
    setSelectedTileId(config.clearTile);
    setBrushRotation(0);
    setPendingMode(null);
  };

  const handleExportGrid = () => {
      const exportData = {
          name: gridName,
          rows: grid.length,
          cols: grid[0]?.length || 0,
          tileSize: tileSize,
          mode,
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
                  // Files from before modes existed may hold any tile: open them in Custom mode
                  setMode(isWrapped && isMapMode(data.mode) ? data.mode : DEFAULT_MODE);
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

  const iconPath = (d: string, className = 'h-3.5 w-3.5') => (
    <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={d} />
    </svg>
  );
  const ICON_RESIZE = 'M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4';
  const ICON_CLEAR = 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16';
  const ICON_HELP = 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z';

  const elevationField = (id: string) => (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-xs font-semibold text-slate-400 whitespace-nowrap">Elevation</label>
      <select
        id={id}
        value={currentHeight}
        onChange={(e) => setCurrentHeight(Number(e.target.value))}
        className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg px-2 py-1 pointer-coarse:py-2 focus:outline-hidden focus:border-brand-500 text-xs pointer-coarse:text-base font-medium cursor-pointer transition-colors"
      >
        <option value={0}>0</option>
        <option value={1}>1</option>
        <option value={2}>2</option>
        <option value={3}>3</option>
      </select>
    </div>
  );

  const menuItem = 'w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors';

  // Panel wrappers: slide-in panels on small screens, fixed columns on wide screens
  const drawerProps = (open: boolean, isDrawer: boolean, labelledBy: string) =>
    isDrawer && open ? { role: 'dialog', 'aria-modal': true, 'aria-labelledby': labelledBy } : {};

  return (
    <div className="flex flex-row h-dvh w-full bg-slate-950 text-slate-200">
        
        <ResizeModal 
          isOpen={isResizeModalOpen}
          onClose={() => setIsResizeModalOpen(false)}
          onConfirm={handleResize}
          currentRows={grid.length}
          currentCols={grid[0]?.length || 0}
          currentTileSize={tileSize}
          legacy={{ ...MODE_CONFIG[mode], vendor: mode }}
        />

        <HelpModal 
          isOpen={isHelpModalOpen}
          onClose={() => setIsHelpModalOpen(false)}
        />

        <VendorModal
          isOpen={isVendorModalOpen}
          currentMode={mode}
          map={{ name: gridName, grid, tileSize }}
          hasWork={hasWork}
          onChoose={(m) => {
            setIsVendorModalOpen(false);
            if (m === mode) return;
            // Custom keeps the map; the other vendors start a blank map of their size
            if (!MODE_CONFIG[m].resetsMap) setMode(m);
            else if (hasWork) setPendingMode(m); // never lose a map without asking
            else handleConfirmMode(m);
          }}
          onClose={() => setIsVendorModalOpen(false)}
        />

        <ChangelogModal
          isOpen={isChangelogOpen}
          onClose={() => setIsChangelogOpen(false)}
        />

        <ModeModal
          targetMode={pendingMode}
          onConfirm={handleConfirmMode}
          onCancel={() => setPendingMode(null)}
        />

        {/* Backdrop behind a slide-in panel */}
        {panelOpen && (
            <div className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden" onClick={closePanel} aria-hidden="true" />
        )}

        {/* Left Side: Palette (Toolbox). A slide-in panel on phones */}
        <div
            ref={paletteRef}
            {...drawerProps(paletteOpen, paletteIsDrawer, 'palette-title')}
            className={`fixed inset-y-0 left-0 z-40 w-[85vw] max-w-72 transition-[translate,visibility] duration-200 ${
                paletteOpen ? 'translate-x-0' : '-translate-x-full invisible'
            } md:visible md:static md:z-20 md:w-56 md:max-w-none md:translate-x-0 md:transition-none lg:w-64 h-full shrink-0 shadow-xl`}
        >
            <TilePalette 
                checkerEnabled={checkerEnabled}
                onToggleChecker={setCheckerEnabled}
                fitReport={fitReport}
                selectedTileId={selectedTileId} 
                onSelectTile={(id) => {
                    setSelectedTileId(id);
                    if (paletteIsDrawer) closePanel();
                }}
                mode={mode}
                onRequestMode={(m) => {
                    if (m === mode) return;
                    // Custom only unlocks every tile: switch at once, keeping the map
                    if (!MODE_CONFIG[m].resetsMap) {
                        setMode(m);
                        return;
                    }
                    // One dialog at a time: the palette panel closes on phones
                    if (paletteIsDrawer) closePanel();
                    setPendingMode(m);
                }}
                onShowChangelog={() => {
                    if (paletteIsDrawer) closePanel();
                    setIsChangelogOpen(true);
                }}
                onClose={paletteIsDrawer ? closePanel : undefined}
            />
        </div>

        {/* Center: Map Area - Flexible grow */}
        <div className="flex-1 h-full relative flex flex-col min-w-0">
            {/* Header / Top Bar. When the actions do not fit next to the map name they wrap onto a second row */}
            <div className="min-h-14 md:min-h-16 border-b border-slate-800 bg-slate-900/50 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 px-2 md:px-3 lg:px-6 py-2 backdrop-blur-xs z-10">
                <div className="flex items-center gap-2 lg:gap-4 min-w-36 flex-1 lg:flex-none">
                    <button
                        onClick={() => setMobilePanel('palette')}
                        className="md:hidden h-10 px-3 flex items-center gap-1.5 shrink-0 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 text-xs font-medium transition-colors"
                        aria-expanded={paletteOpen}
                        title="Choose a tile"
                    >
                        {iconPath('M4 5a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10 0a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z', 'h-4 w-4')}
                        Tiles
                    </button>

                    {/* The visible app name and version are at the top of the tile palette */}
                    <h1 className="sr-only">TileMap Architect</h1>
                    
                    <div className="flex items-center gap-2 group min-w-0 flex-1 lg:flex-none">
                        <input 
                            type="text" 
                            value={gridName}
                            onChange={(e) => setGridName(e.target.value)}
                            className="bg-transparent border-b border-transparent group-hover:border-slate-700 focus:border-brand-500 focus:bg-slate-900/50 focus:outline-hidden px-2 py-1 text-slate-200 placeholder-slate-600 font-medium w-full min-w-0 md:w-32 lg:w-64 pointer-coarse:text-base transition-all rounded-t-sm"
                            placeholder="Untitled Map"
                            title="Rename Map"
                            aria-label="Map name"
                        />
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0 text-slate-700 group-hover:text-slate-500 transition-colors hidden lg:block" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </div>
                </div>
                
                <div className="flex flex-wrap items-center gap-1.5 lg:gap-x-4 lg:gap-y-1.5 min-w-0">
                    <div className="text-sm text-slate-400 whitespace-nowrap hidden lg:block">
                        {grid[0]?.length}x{grid.length} Grid <span className="text-slate-600 mx-1">|</span> {showInches(totalWidthInches)}" x {showInches(totalHeightInches)}" <span className="text-slate-600 mx-1">/</span> {totalWidthCm}cm x {totalHeightCm}cm
                    </div>

                    <div className="hidden md:block">{elevationField('elevation-select')}</div>


                    {/* Kept together so they wrap as one group */}
                    <div className="hidden lg:flex items-center gap-2">
                    <button 
                        onClick={() => setIsResizeModalOpen(true)}
                        className="flex items-center gap-2 px-3 py-1.5 pointer-coarse:min-h-10 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700 text-xs font-medium"
                    >
                        {iconPath(ICON_RESIZE)}
                        Resize Map
                    </button>

                    <button 
                        onClick={handleReset}
                        className="flex items-center gap-2 px-3 py-1.5 pointer-coarse:min-h-10 bg-rose-950/30 hover:bg-rose-900/40 text-rose-400 rounded-lg transition-colors border border-rose-900/30 text-xs font-medium"
                        title={`Set all tiles to ${clearTileLabel} (asks for confirmation, can be undone)`}
                    >
                        {iconPath(ICON_CLEAR)}
                        Clear Map
                    </button>

                    <button 
                        onClick={() => setIsHelpModalOpen(true)}
                        className="flex items-center gap-2 px-3 py-1.5 pointer-coarse:min-h-10 bg-indigo-950/30 hover:bg-indigo-900/40 text-indigo-400 rounded-lg transition-colors border border-indigo-900/30 text-xs font-medium"
                        title="How to use"
                    >
                        {iconPath(ICON_HELP)}
                        Help
                    </button>
                    </div>

                    {/* Phones and tablets: open the report panel, with the number of missing tiles */}
                    <button
                        onClick={() => setMobilePanel('report')}
                        className="lg:hidden relative h-10 px-3 flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 text-xs font-medium transition-colors"
                        aria-expanded={reportOpen}
                        aria-label={`Report, ${missingCount} tile${missingCount === 1 ? '' : 's'} missing`}
                        title="Bill of materials and collection"
                    >
                        {iconPath('M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', 'h-4 w-4')}
                        <span className="hidden sm:inline" aria-hidden="true">Report</span>
                        {missingCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-rose-600 text-white text-[10px] font-bold" aria-hidden="true">
                                {missingCount > 99 ? '99+' : missingCount}
                            </span>
                        )}
                    </button>

                    {/* Phones and tablets: the less used actions go in a menu */}
                    <OverflowMenu label="More actions" className="lg:hidden">
                        <div className="px-3 py-2 md:hidden">{elevationField('elevation-select-menu')}</div>
                        <p className="px-3 py-1 text-[11px] text-slate-500">
                            {grid[0]?.length}x{grid.length} grid · {totalWidthCm}cm x {totalHeightCm}cm
                        </p>
                        <button onClick={() => setIsResizeModalOpen(true)} className={`${menuItem} text-slate-200 hover:bg-slate-800`}>
                            {iconPath(ICON_RESIZE, 'h-4 w-4')} Resize Map
                        </button>
                        <button onClick={handleReset} className={`${menuItem} text-rose-400 hover:bg-rose-950/40`}>
                            {iconPath(ICON_CLEAR, 'h-4 w-4')} Clear Map
                        </button>
                        <button onClick={() => setIsHelpModalOpen(true)} className={`${menuItem} text-indigo-300 hover:bg-indigo-950/40`}>
                            {iconPath(ICON_HELP, 'h-4 w-4')} Help
                        </button>
                        <button onClick={() => setIsChangelogOpen(true)} className="px-3 pt-1 text-left text-[11px] font-mono text-slate-500 hover:text-brand-300">
                            Version {__APP_VERSION__}, what's new
                        </button>
                    </OverflowMenu>
                </div>
            </div>

            {/* Tool strip */}
            <div className="min-h-12 border-b border-slate-800 bg-slate-900/30 flex items-center gap-3 px-2 md:px-4 py-1 overflow-x-auto">
                <Toolbar tool={tool} onSelectTool={setTool} brush={brush} onRotateBrush={rotateBrush} />
                    <div className="flex items-center gap-1 shrink-0">
                        {[
                            { label: 'Undo', onClick: handleUndo, count: past.length, keys: 'Ctrl+Z', icon: 'M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11' },
                            { label: 'Redo', onClick: handleRedo, count: future.length, keys: 'Ctrl+Y', icon: 'M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 000 11H13' },
                        ].map(b => (
                            <button
                                key={b.label}
                                onClick={b.onClick}
                                disabled={b.count === 0}
                                aria-label={b.label}
                                aria-keyshortcuts={b.keys === 'Ctrl+Z' ? 'Control+Z' : 'Control+Y'}
                                className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 pointer-coarse:min-w-10 pointer-coarse:min-h-10 rounded-lg transition-colors border text-xs font-medium ${
                                    b.count > 0
                                        ? 'bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border-slate-700 cursor-pointer shadow-xs'
                                        : 'bg-slate-850 text-slate-600 border-slate-800/80 cursor-not-allowed opacity-50'
                                }`}
                                title={b.count > 0 ? `${b.label} (${b.keys}) - ${b.count} step${b.count === 1 ? '' : 's'} available` : `Nothing to ${b.label.toLowerCase()} (${b.keys})`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 pointer-coarse:h-4 pointer-coarse:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d={b.icon} />
                                </svg>
                                <span className="hidden lg:inline" aria-hidden="true">{b.label}</span>
                            </button>
                        ))}
                    </div>
                <span className="text-[11px] text-slate-500 whitespace-nowrap hidden pointer-fine:xl:block">
                    Alt+click picks a tile · Space+drag or middle mouse pans · Ctrl+wheel zooms
                </span>
                <span className="text-[11px] text-slate-500 whitespace-nowrap hidden pointer-coarse:sm:block">
                    One finger: tool · Two fingers: move and zoom
                </span>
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
                    tool={tool}
                    brush={brush}
                    onCellDown={handleCellDown}
                    onCellDrag={handleCellDrag}
                    onStrokeEnd={handleStrokeEnd}
                    onRect={handleRect}
                    misfits={fitReport?.misfits ?? NO_MISFITS}
                    incomplete={fitReport?.incomplete ?? NO_INCOMPLETE}
                />
            </div>
        </div>

        {/* Right Side: Report. A slide-in panel on phones and tablets */}
        <div
            ref={reportRef}
            {...drawerProps(reportOpen, reportIsDrawer, 'report-panel-title')}
            className={`fixed inset-y-0 right-0 z-40 w-[90vw] max-w-96 transition-[translate,visibility] duration-200 ${
                reportOpen ? 'translate-x-0' : 'translate-x-full invisible'
            } lg:visible lg:static lg:z-20 ${reportHidden ? 'lg:w-12' : 'lg:w-96'} lg:max-w-none lg:translate-x-0 lg:transition-none h-full shrink-0 shadow-xl`}
        >
            {reportHidden ? (
                <button
                    id="report-expand"
                    onClick={() => toggleReport(false)}
                    className="w-full h-full flex flex-col items-center gap-3 py-3 bg-slate-900 border-l border-slate-800 text-slate-400 hover:text-brand-300 hover:bg-slate-850 transition-colors"
                    aria-expanded={false}
                    aria-label={`Show the bill of materials and collection, ${missingCount} tile${missingCount === 1 ? '' : 's'} missing`}
                    title="Show the bill of materials and collection"
                >
                    {iconPath('M11 19l-7-7 7-7m8 14l-7-7 7-7', 'h-4 w-4')}
                    {missingCount > 0 && (
                        <span className="min-w-6 h-6 px-1 flex items-center justify-center rounded-full bg-rose-600 text-white text-[10px] font-bold" aria-hidden="true">
                            {missingCount > 99 ? '99+' : missingCount}
                        </span>
                    )}
                    <span className="[writing-mode:vertical-rl] rotate-180 text-xs font-bold tracking-wide whitespace-nowrap" aria-hidden="true">
                        Bill of Materials · My Collection
                    </span>
                </button>
            ) : (
            <>
            <span id="report-panel-title" className="sr-only">Report</span>
            <ReportPanel 
                grid={grid} 
                inventory={inventory}
                mode={mode}
                onUpdateInventory={handleUpdateInventory}
                onExportGrid={handleExportGrid}
                onImportGrid={handleImportGrid}
                onExportCollection={handleExportCollection}
                onImportCollection={handleImportCollection}
                onExportPng={() => runExport('png')}
                onExportPdf={() => runExport('pdf')}
                onShareLink={handleShareLink}
                onClose={reportIsDrawer ? closePanel : undefined}
                onCollapse={isDesktop ? () => toggleReport(true) : undefined}
            />
            </>
            )}
        </div>

    </div>
  );
}
