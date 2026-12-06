import React, { memo, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { TILE_MAP } from '../constants';
import { CellData, EditorTool, GridState } from '../types';
import { CellPos, lineCells } from '../utils/mapTools';
import { isActivatableTarget, isTypingTarget } from '../utils/keyboard';
import { TileIcon } from './TileIcon';

interface MapGridProps {
  grid: GridState;
  currentHeight: number;
  tool: EditorTool;
  /** The tile the paint, fill and rectangle tools place. */
  brush: CellData;
  /** Mouse pressed on a cell. `altKey` means "pick" whatever the tool. */
  onCellDown: (row: number, col: number, altKey: boolean) => void;
  /** Mouse dragged onto a cell during a paint or erase stroke. */
  onCellDrag: (row: number, col: number) => void;
  /** Mouse released after a paint or erase stroke. */
  onStrokeEnd: () => void;
  /** A rectangle was dragged with the rectangle tool. */
  onRect: (a: CellPos, b: CellPos) => void;
}

/** What a screen reader announces for the keyboard cursor. */
const describeCell = (grid: GridState, pos: CellPos) => {
  const cell = grid[pos.row]?.[pos.col];
  if (!cell) return '';
  const tile = TILE_MAP[cell.tileId] || TILE_MAP['none'];
  return `Row ${pos.row + 1}, column ${pos.col + 1}: ${tile.label}, ${cell.rotation}°, level ${cell.height || 0}`;
};

const MIN_CELL_PX = 12;
const MAX_CELL_PX = 256;
const MAX_FIT_CELL_PX = 128;
const ZOOM_STEP = 1.25;
const PADDING_PX = 32; // p-8 around the map
const BORDER_PX = 4; // border-4 of the map

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// One memoised cell: a paint only re-renders the cells whose data changed
const Cell = memo(({ cell, faded, row, col }: { cell: CellData; faded: boolean; row: number; col: number }) => {
  const tile = TILE_MAP[cell.tileId] || TILE_MAP['none'];
  return (
    <div
      className={`border border-slate-800/30 ${faded ? 'opacity-30' : ''}`}
      title={`Row ${row + 1}, Col ${col + 1} · ${tile.label} · ${cell.rotation}° · Level ${cell.height || 0}`}
    >
      <div className="w-full h-full" style={{ transform: `rotate(${cell.rotation}deg)` }}>
        <TileIcon tile={tile} className="w-full h-full" />
      </div>
    </div>
  );
});

const Cells = memo(({ grid, currentHeight }: { grid: GridState; currentHeight: number }) => (
  <>
    {grid.map((row, r) =>
      row.map((cell, c) => (
        <Cell key={`${r}-${c}`} cell={cell} row={r} col={c} faded={(cell.height || 0) !== currentHeight} />
      ))
    )}
  </>
));

interface ZoomAnchor {
  /** Anchor point in cell units from the map's top-left corner. */
  cellX: number;
  cellY: number;
  /** Where that point must stay, relative to the scroll viewport. */
  viewX: number;
  viewY: number;
}

export const MapGrid: React.FC<MapGridProps> = props => {
  const { grid, currentHeight, tool, brush } = props;
  const rows = grid.length;
  const cols = grid[0]?.length || 0;

  const scrollRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef(props);

  // --- Zoom ---------------------------------------------------------------
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const [zoomPx, setZoomPx] = useState<number | null>(null); // null = fit to screen
  const fitPx = viewport.w > 0 && cols > 0 && rows > 0
    ? clamp(
        Math.floor(Math.min(
          (viewport.w - 2 * (PADDING_PX + BORDER_PX)) / cols,
          (viewport.h - 2 * (PADDING_PX + BORDER_PX)) / rows
        )),
        MIN_CELL_PX,
        MAX_FIT_CELL_PX
      )
    : 48;
  const cellPx = zoomPx ?? fitPx;
  const cellPxRef = useRef(cellPx);
  const anchorRef = useRef<ZoomAnchor | null>(null);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const measure = () => setViewport({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const zoomTo = useCallback((target: number | null, at?: { clientX: number; clientY: number }) => {
    const el = scrollRef.current;
    const g = gridRef.current;
    if (el && g) {
      const er = el.getBoundingClientRect();
      const gr = g.getBoundingClientRect();
      const viewX = at ? at.clientX - er.left : el.clientWidth / 2;
      const viewY = at ? at.clientY - er.top : el.clientHeight / 2;
      anchorRef.current = {
        cellX: (er.left + viewX - gr.left - g.clientLeft) / cellPxRef.current,
        cellY: (er.top + viewY - gr.top - g.clientTop) / cellPxRef.current,
        viewX,
        viewY,
      };
    }
    setZoomPx(target === null ? null : clamp(Math.round(target), MIN_CELL_PX, MAX_CELL_PX));
  }, []);

  // Keep the anchor point (cursor or view centre) still while zooming
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    anchorRef.current = null;
    const el = scrollRef.current;
    const g = gridRef.current;
    if (!anchor || !el || !g) return;
    const er = el.getBoundingClientRect();
    const gr = g.getBoundingClientRect();
    el.scrollLeft += gr.left + g.clientLeft + anchor.cellX * cellPx - er.left - anchor.viewX;
    el.scrollTop += gr.top + g.clientTop + anchor.cellY * cellPx - er.top - anchor.viewY;
  }, [cellPx]);

  // Ctrl/Cmd + wheel zooms around the cursor; a plain wheel scrolls
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomTo(cellPxRef.current * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomTo]);

  // --- Panning (Space + drag or middle-button drag) ------------------------
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const panRef = useRef<{ x: number; y: number; left: number; top: number } | null>(null);

  const startPan = (e: React.MouseEvent) => {
    const el = scrollRef.current;
    if (!el) return;
    if (e.button !== 1 && !(e.button === 0 && spaceHeld)) return;
    e.preventDefault();
    e.stopPropagation(); // do not paint
    panRef.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop };
    setIsPanning(true);
  };

  // --- Drawing ------------------------------------------------------------
  // The hovered cell; the keyboard cursor moves it too
  const [hover, setHover] = useState<CellPos | null>(null);
  const [focused, setFocused] = useState(false);
  const lastCursorRef = useRef<CellPos>({ row: 0, col: 0 });
  useEffect(() => {
    if (hover) lastCursorRef.current = hover;
  }, [hover]);
  const hintId = useId();
  const [rect, setRectState] = useState<{ a: CellPos; b: CellPos } | null>(null);
  // The ref changes with the state, so a mouseup that arrives before the next render sees the latest corner
  const rectRef = useRef(rect);
  const setRect = useCallback((next: { a: CellPos; b: CellPos } | null) => {
    rectRef.current = next;
    setRectState(next);
  }, []);
  const strokeRef = useRef<CellPos | null>(null); // last cell of the active paint/erase stroke

  // Latest values for window listeners and event handlers (updated after each render)
  useLayoutEffect(() => {
    propsRef.current = props;
    cellPxRef.current = cellPx;
  });

  const cellAt = (clientX: number, clientY: number): CellPos | null => {
    const g = gridRef.current;
    if (!g) return null;
    const r = g.getBoundingClientRect();
    const col = Math.floor((clientX - r.left - g.clientLeft) / cellPx);
    const row = Math.floor((clientY - r.top - g.clientTop) / cellPx);
    return row >= 0 && col >= 0 && row < rows && col < cols ? { row, col } : null;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    const pos = cellAt(e.clientX, e.clientY);
    if (!pos) return;
    e.preventDefault();
    if (tool === 'rect' && !e.altKey) {
      setRect({ a: pos, b: pos });
      return;
    }
    if ((tool === 'paint' || tool === 'erase') && !e.altKey) strokeRef.current = pos;
    props.onCellDown(pos.row, pos.col, e.altKey);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (panRef.current) return;
    const pos = cellAt(e.clientX, e.clientY);
    setHover(prev => (prev?.row === pos?.row && prev?.col === pos?.col ? prev : pos));
    if (!pos) return;
    const last = strokeRef.current;
    if (last && (last.row !== pos.row || last.col !== pos.col)) {
      lineCells(last, pos).forEach(p => props.onCellDrag(p.row, p.col));
      strokeRef.current = pos;
    }
    if (rectRef.current) {
      const { a, b } = rectRef.current;
      if (b.row !== pos.row || b.col !== pos.col) setRect({ a, b: pos });
    }
  };

  // Scrolls the viewport so a cell is fully visible
  const revealCell = (pos: CellPos) => {
    const el = scrollRef.current;
    const g = gridRef.current;
    if (!el || !g) return;
    const er = el.getBoundingClientRect();
    const gr = g.getBoundingClientRect();
    const left = gr.left + g.clientLeft + pos.col * cellPx - er.left;
    const top = gr.top + g.clientTop + pos.row * cellPx - er.top;
    if (left < 0) el.scrollLeft += left;
    else if (left + cellPx > el.clientWidth) el.scrollLeft += left + cellPx - el.clientWidth;
    if (top < 0) el.scrollTop += top;
    else if (top + cellPx > el.clientHeight) el.scrollTop += top + cellPx - el.clientHeight;
  };

  // Keyboard editing: arrows move the cursor, Enter uses the tool (Alt+Enter picks)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) return;
    const cur = hover ?? lastCursorRef.current;
    const step = e.shiftKey ? 5 : 1;
    let next: CellPos;
    switch (e.key) {
      case 'ArrowUp': next = { row: cur.row - step, col: cur.col }; break;
      case 'ArrowDown': next = { row: cur.row + step, col: cur.col }; break;
      case 'ArrowLeft': next = { row: cur.row, col: cur.col - step }; break;
      case 'ArrowRight': next = { row: cur.row, col: cur.col + step }; break;
      case 'Home': next = { row: cur.row, col: 0 }; break;
      case 'End': next = { row: cur.row, col: cols - 1 }; break;
      case 'Enter': {
        e.preventDefault();
        if (e.repeat || rows === 0 || cols === 0) return;
        const pos = { row: clamp(cur.row, 0, rows - 1), col: clamp(cur.col, 0, cols - 1) };
        setHover(pos);
        if (tool === 'rect' && !e.altKey) {
          // First Enter sets one corner, the second fills the rectangle
          if (rectRef.current) {
            props.onRect(rectRef.current.a, pos);
            setRect(null);
          } else {
            setRect({ a: pos, b: pos });
          }
          return;
        }
        props.onCellDown(pos.row, pos.col, e.altKey);
        if ((tool === 'paint' || tool === 'erase') && !e.altKey) props.onStrokeEnd();
        return;
      }
      default:
        return;
    }
    e.preventDefault(); // no page scroll
    const pos = { row: clamp(next.row, 0, rows - 1), col: clamp(next.col, 0, cols - 1) };
    setHover(pos);
    if (rectRef.current) setRect({ a: rectRef.current.a, b: pos });
    revealCell(pos);
  };

  // Mouse up and pan moves are tracked on the window so they also end outside the map
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const pan = panRef.current;
      const el = scrollRef.current;
      if (!pan || !el) return;
      el.scrollLeft = pan.left - (e.clientX - pan.x);
      el.scrollTop = pan.top - (e.clientY - pan.y);
    };
    const onUp = () => {
      if (panRef.current) {
        panRef.current = null;
        setIsPanning(false);
      }
      if (strokeRef.current) {
        strokeRef.current = null;
        propsRef.current.onStrokeEnd();
      }
      const r = rectRef.current;
      if (r) {
        setRect(null);
        propsRef.current.onRect(r.a, r.b);
      }
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [setRect]);

  // Keyboard: zoom (+ - 0), Space to pan, Escape cancels a rectangle
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      // Space pans, unless it is pressing a focused button or link
      if (e.key === ' ' && !isActivatableTarget(e.target)) {
        e.preventDefault(); // no page scroll, no button press
        setSpaceHeld(true);
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '+' || e.key === '=') zoomTo(cellPxRef.current * ZOOM_STEP);
      else if (e.key === '-' || e.key === '_') zoomTo(cellPxRef.current / ZOOM_STEP);
      else if (e.key === '0') zoomTo(null);
      else if (e.key === 'Escape') setRect(null);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        if (!isTypingTarget(e.target) && !isActivatableTarget(e.target)) e.preventDefault();
        setSpaceHeld(false);
      }
    };
    const onBlur = () => setSpaceHeld(false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [zoomTo, setRect]);

  // --- Overlays -----------------------------------------------------------
  const box = (r0: number, c0: number, r1: number, c1: number): React.CSSProperties => ({
    left: Math.min(c0, c1) * cellPx,
    top: Math.min(r0, r1) * cellPx,
    width: (Math.abs(c1 - c0) + 1) * cellPx,
    height: (Math.abs(r1 - r0) + 1) * cellPx,
  });

  let overlay: React.ReactNode = null;
  if (rect) {
    const brushTile = TILE_MAP[brush.tileId] || TILE_MAP['none'];
    overlay = (
      <div
        className="absolute pointer-events-none border-2 border-brand-400 bg-brand-500/20 flex items-center justify-center"
        style={box(rect.a.row, rect.a.col, rect.b.row, rect.b.col)}
      >
        <span className="px-1.5 py-0.5 rounded-sm bg-slate-950/80 text-[11px] font-mono text-brand-200 whitespace-nowrap">
          {Math.abs(rect.b.col - rect.a.col) + 1}×{Math.abs(rect.b.row - rect.a.row) + 1} {brushTile.label}
        </span>
      </div>
    );
  } else if (hover && !spaceHeld && !isPanning) {
    const style = box(hover.row, hover.col, hover.row, hover.col);
    if (tool === 'erase') {
      overlay = <div className="absolute pointer-events-none bg-rose-500/40 ring-2 ring-inset ring-rose-400" style={style} />;
    } else if (tool === 'pick') {
      overlay = <div className="absolute pointer-events-none ring-2 ring-inset ring-amber-300" style={style} />;
    } else {
      const brushTile = TILE_MAP[brush.tileId] || TILE_MAP['none'];
      overlay = (
        <div className="absolute pointer-events-none ring-2 ring-inset ring-white/80 z-10" style={style}>
          <div className="w-full h-full opacity-70" style={{ transform: `rotate(${brush.rotation}deg)` }}>
            <TileIcon tile={brushTile} className="w-full h-full" />
          </div>
        </div>
      );
    }
  }

  const cursor = isPanning ? 'grabbing' : spaceHeld ? 'grab' : 'crosshair';
  const zoomPercent = Math.round((cellPx / fitPx) * 100);
  const zoomButton =
    'w-7 h-7 flex items-center justify-center rounded-md text-slate-300 hover:text-white hover:bg-slate-700 transition-colors';

  return (
    <div className="relative w-full h-full">
      <div ref={scrollRef} className="absolute inset-0 overflow-auto" onMouseDownCapture={startPan} style={{ cursor }}>
        <div className="flex min-w-full min-h-full w-max p-8">
          <div
            ref={gridRef}
            tabIndex={0}
            role="application"
            aria-roledescription="map editor"
            aria-label={`Map, ${cols} by ${rows} cells`}
            aria-describedby={hintId}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              setFocused(true);
              setHover(prev => prev ?? lastCursorRef.current);
            }}
            onBlur={() => setFocused(false)}
            className="m-auto grid relative bg-slate-900 border-4 border-slate-800 shadow-2xl shadow-black rounded-lg overflow-hidden select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-400"
            style={{
              boxSizing: 'content-box',
              width: cols * cellPx,
              height: rows * cellPx,
              gridTemplateColumns: `repeat(${cols}, ${cellPx}px)`,
              gridTemplateRows: `repeat(${rows}, ${cellPx}px)`,
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHover(null)}
          >
            <Cells grid={grid} currentHeight={currentHeight} />
            {overlay}
          </div>
        </div>
      </div>

      {/* Screen reader help and the cell under the keyboard cursor */}
      <p id={hintId} className="sr-only">
        Arrow keys move the cursor (Shift moves 5 cells), Home and End go to the row ends. Enter uses the selected
        tool; with the rectangle tool, press Enter on two corners. Alt+Enter copies the cell. Escape cancels.
      </p>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {focused && hover
          ? describeCell(grid, hover) +
            (rect ? `. Rectangle ${Math.abs(rect.b.col - rect.a.col) + 1} by ${Math.abs(rect.b.row - rect.a.row) + 1}` : '')
          : ''}
      </div>

      {/* Zoom controls */}
      <div className="absolute bottom-4 right-4 z-20 flex items-center gap-1 p-1 rounded-lg bg-slate-900/90 border border-slate-700 shadow-lg backdrop-blur-xs">
        <button className={zoomButton} onClick={() => zoomTo(cellPx / ZOOM_STEP)} title="Zoom out (-)" aria-label="Zoom out">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" d="M5 12h14" />
          </svg>
        </button>
        <span className="w-12 text-center text-xs font-mono text-slate-300">{zoomPercent}%</span>
        <button className={zoomButton} onClick={() => zoomTo(cellPx * ZOOM_STEP)} title="Zoom in (+)" aria-label="Zoom in">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" d="M12 5v14M5 12h14" />
          </svg>
        </button>
        <button
          className={`${zoomButton} w-auto px-2 text-xs font-medium ${zoomPx === null ? 'text-brand-300' : ''}`}
          onClick={() => zoomTo(null)}
          title="Fit the map to the screen (0)"
          aria-label="Fit the map to the screen"
          aria-pressed={zoomPx === null}
        >
          Fit
        </button>
      </div>
    </div>
  );
};
