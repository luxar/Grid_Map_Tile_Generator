import React, { memo, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { TILE_MAP } from '../constants';
import { CellData, EditorTool, GridState } from '../types';
import { CellPos, lineCells } from '../utils/mapTools';
import { Incomplete, Misfit } from '../utils/tileFit';
import { isActivatableTarget, isTypingTarget } from '../utils/keyboard';
import { distance, midpoint, pinchZoom, Point, shouldStartStroke, TOUCH_DELAY_MS } from '../utils/touchGesture';
import { TileIcon } from './TileIcon';

interface MapGridProps {
  grid: GridState;
  currentHeight: number;
  tool: EditorTool;
  /** The tile the paint, fill and rectangle tools place. */
  brush: CellData;
  /** Mouse or finger pressed on a cell. `altKey` means "pick" whatever the tool. */
  onCellDown: (row: number, col: number, altKey: boolean) => void;
  /** Mouse or finger dragged onto a cell during a paint or erase stroke. */
  onCellDrag: (row: number, col: number) => void;
  /** Mouse or finger released after a paint or erase stroke. */
  onStrokeEnd: () => void;
  /** A rectangle was dragged with the rectangle tool. */
  onRect: (a: CellPos, b: CellPos) => void;
  /** Joints to mark in red (fit checker). */
  misfits: Misfit[];
  /** Cells to frame in red: Long L channels without their four cells together. */
  incomplete: Incomplete[];
}

/** What a screen reader announces for the keyboard cursor. */
const describeCell = (grid: GridState, pos: CellPos, misfits: Misfit[], incomplete: Incomplete[]) => {
  const cell = grid[pos.row]?.[pos.col];
  if (!cell) return '';
  const tile = TILE_MAP[cell.tileId] || TILE_MAP['none'];
  const wrong = [
    ['above', 'bottom', -1, 0], ['right', 'right', 0, 0], ['below', 'bottom', 0, 0], ['left', 'right', 0, -1],
  ].filter(([, side, dr, dc]) =>
    misfits.some(m => m.side === side && m.row === pos.row + Number(dr) && m.col === pos.col + Number(dc))
  ).map(([where]) => where);
  const loose = incomplete.some(({ row, col }) => row === pos.row && col === pos.col);
  const fit = (wrong.length > 0 ? `. Does not fit: ${wrong.join(', ')}` : '') + (loose ? '. Its 4 cells are not together' : '');
  return `Row ${pos.row + 1}, column ${pos.col + 1}: ${tile.label}, ${cell.rotation}°, level ${cell.height || 0}${fit}`;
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
        <TileIcon tile={tile} rotation={cell.rotation} className="w-full h-full" />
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

// Red bars over the joints that do not fit, and frames on the cells of incomplete pieces
const Misfits = memo(({ misfits, incomplete, cellPx }: { misfits: Misfit[]; incomplete: Incomplete[]; cellPx: number }) => {
  const width = Math.max(4, Math.round(cellPx * 0.09));
  return (
    <>
      {incomplete.map(({ row, col }) => (
        <div
          key={`${row}-${col}`}
          className="absolute pointer-events-none border-dashed border-rose-500 bg-rose-500/25"
          style={{ left: col * cellPx, top: row * cellPx, width: cellPx, height: cellPx, borderWidth: Math.max(2, width / 2) }}
        />
      ))}
      {misfits.map(({ row, col, side }) => (
        <div
          key={`${row}-${col}-${side}`}
          className="absolute pointer-events-none rounded-full bg-rose-500 ring-1 ring-white"
          style={side === 'right'
            ? { left: (col + 1) * cellPx - width / 2, top: row * cellPx + width, width, height: cellPx - 2 * width }
            : { left: col * cellPx + width, top: (row + 1) * cellPx - width / 2, width: cellPx - 2 * width, height: width }}
        />
      ))}
    </>
  );
});

interface ZoomAnchor {
  /** Anchor point in cell units from the map's top-left corner. */
  cellX: number;
  cellY: number;
  /** Where that point must stay, relative to the scroll viewport. */
  viewX: number;
  viewY: number;
}

export const MapGrid: React.FC<MapGridProps> = props => {
  const { grid, currentHeight, tool, brush, misfits, incomplete } = props;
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

  // --- Panning (Space + drag or middle-button drag; two fingers on touch) --
  const [spaceHeld, setSpaceHeld] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const panRef = useRef<{ x: number; y: number; left: number; top: number } | null>(null);

  /** Whether a mouse button press pans instead of using the tool. */
  const isPanButton = (button: number) => button === 1 || (button === 0 && spaceHeld);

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

  /** Starts the active tool on a cell (mouse press, or a touch that became a stroke). */
  const beginAt = (pos: CellPos, altKey: boolean) => {
    const { tool: activeTool, onCellDown } = propsRef.current;
    if (activeTool === 'rect' && !altKey) {
      setRect({ a: pos, b: pos });
      return;
    }
    if ((activeTool === 'paint' || activeTool === 'erase') && !altKey) strokeRef.current = pos;
    onCellDown(pos.row, pos.col, altKey);
  };

  /** Continues a paint/erase stroke or a rectangle onto a cell. */
  const continueTo = (pos: CellPos) => {
    const last = strokeRef.current;
    if (last && (last.row !== pos.row || last.col !== pos.col)) {
      lineCells(last, pos).forEach(p => propsRef.current.onCellDrag(p.row, p.col));
      strokeRef.current = pos;
    }
    if (rectRef.current) {
      const { a, b } = rectRef.current;
      if (b.row !== pos.row || b.col !== pos.col) setRect({ a, b: pos });
    }
  };

  /** Ends the stroke (one undo step) and fills the rectangle, unless `commitRect` is false. */
  const finishStroke = useCallback((commitRect: boolean) => {
    if (strokeRef.current) {
      strokeRef.current = null;
      propsRef.current.onStrokeEnd();
    }
    const r = rectRef.current;
    if (r) {
      setRect(null);
      if (commitRect) propsRef.current.onRect(r.a, r.b);
    }
  }, [setRect]);

  // --- Touch: one finger uses the tool, two fingers pan and pinch-zoom -----
  const touchesRef = useRef(new Map<number, Point>());
  // A single touch waits briefly before it paints, so a second finger can turn it into a gesture
  const pendingRef = useRef<{ id: number; pos: CellPos; start: Point; time: number; timer: number } | null>(null);
  const gestureRef = useRef<{ startDist: number; startPx: number; mid: Point } | null>(null);

  const dropPending = () => {
    if (pendingRef.current) window.clearTimeout(pendingRef.current.timer);
    pendingRef.current = null;
  };

  const commitPending = () => {
    const pending = pendingRef.current;
    if (!pending) return;
    dropPending();
    beginAt(pending.pos, false);
  };

  useEffect(() => () => {
    if (pendingRef.current) window.clearTimeout(pendingRef.current.timer);
  }, []);

  const handleTouchDown = (e: React.PointerEvent) => {
    const touches = touchesRef.current;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (touches.size === 1 && !gestureRef.current) {
      const pos = cellAt(e.clientX, e.clientY);
      setHover(pos);
      if (!pos) return;
      pendingRef.current = {
        id: e.pointerId,
        pos,
        start: { x: e.clientX, y: e.clientY },
        time: e.timeStamp,
        timer: window.setTimeout(commitPending, TOUCH_DELAY_MS),
      };
    } else if (touches.size === 2) {
      // Second finger: stop drawing and start a pan / pinch gesture
      dropPending();
      finishStroke(false);
      setHover(null);
      const [a, b] = Array.from(touches.values());
      gestureRef.current = { startDist: distance(a, b), startPx: cellPxRef.current, mid: midpoint(a, b) };
    }
  };

  const handleTouchMove = (e: React.PointerEvent) => {
    const touches = touchesRef.current;
    if (!touches.has(e.pointerId)) return;
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const gesture = gestureRef.current;
    if (gesture) {
      if (touches.size < 2) return; // a finger lifted: draw again only after all fingers are up
      const el = scrollRef.current;
      const [a, b] = Array.from(touches.values());
      const mid = midpoint(a, b);
      if (el) {
        el.scrollLeft -= mid.x - gesture.mid.x;
        el.scrollTop -= mid.y - gesture.mid.y;
      }
      gesture.mid = mid;
      const target = clamp(Math.round(pinchZoom(gesture.startPx, gesture.startDist, distance(a, b))), MIN_CELL_PX, MAX_CELL_PX);
      if (target !== cellPxRef.current) zoomTo(target, { clientX: mid.x, clientY: mid.y });
      return;
    }

    const pending = pendingRef.current;
    if (pending && pending.id === e.pointerId) {
      const dx = e.clientX - pending.start.x;
      const dy = e.clientY - pending.start.y;
      if (!shouldStartStroke({ dx, dy, elapsedMs: e.timeStamp - pending.time })) return;
      commitPending();
    }
    const pos = cellAt(e.clientX, e.clientY);
    setHover(prev => (prev?.row === pos?.row && prev?.col === pos?.col ? prev : pos));
    if (pos) continueTo(pos);
  };

  const handleTouchUp = (e: React.PointerEvent) => {
    const touches = touchesRef.current;
    if (!touches.delete(e.pointerId)) return;
    const cancelled = e.type === 'pointercancel';
    if (pendingRef.current?.id === e.pointerId) {
      if (cancelled) dropPending();
      else commitPending(); // a quick tap
    }
    if (gestureRef.current) {
      if (touches.size === 0) gestureRef.current = null;
      return;
    }
    if (touches.size === 0) {
      finishStroke(!cancelled);
      setHover(null);
    }
  };

  // --- Pointer input (mouse, pen and touch) --------------------------------
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') {
      handleTouchDown(e);
      return;
    }
    const el = scrollRef.current;
    if (el && isPanButton(e.button)) {
      panRef.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop };
      setIsPanning(true);
      return;
    }
    if (e.button !== 0) return;
    const pos = cellAt(e.clientX, e.clientY);
    if (pos) beginAt(pos, e.altKey);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType === 'touch') {
      handleTouchMove(e);
      return;
    }
    if (panRef.current) return;
    const pos = cellAt(e.clientX, e.clientY);
    setHover(prev => (prev?.row === pos?.row && prev?.col === pos?.col ? prev : pos));
    if (pos) continueTo(pos);
  };

  // No text selection, focus change or middle-click autoscroll when pressing on the map
  const handleMouseDown = (e: React.MouseEvent) => {
    const onGrid = !!gridRef.current?.contains(e.target as Node);
    if (isPanButton(e.button) || (e.button === 0 && onGrid)) e.preventDefault();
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

  // Mouse and pen release and pan moves are tracked on the window so they also end outside the map
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const pan = panRef.current;
      const el = scrollRef.current;
      if (!pan || !el || e.pointerType === 'touch') return;
      el.scrollLeft = pan.left - (e.clientX - pan.x);
      el.scrollTop = pan.top - (e.clientY - pan.y);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return; // touches end in handleTouchUp
      if (panRef.current) {
        panRef.current = null;
        setIsPanning(false);
      }
      finishStroke(e.type === 'pointerup');
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [finishStroke]);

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
            <TileIcon tile={brushTile} rotation={brush.rotation} className="w-full h-full" />
          </div>
        </div>
      );
    }
  }

  const cursor = isPanning ? 'grabbing' : spaceHeld ? 'grab' : 'crosshair';
  const zoomPercent = Math.round((cellPx / fitPx) * 100);
  const zoomButton =
    'w-7 h-7 pointer-coarse:w-10 pointer-coarse:h-10 flex items-center justify-center rounded-md text-slate-300 hover:text-white hover:bg-slate-700 transition-colors';

  return (
    <div className="relative w-full h-full">
      <div
        ref={scrollRef}
        className="absolute inset-0 overflow-auto touch-none"
        style={{ cursor }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handleTouchUp}
        onPointerCancel={handleTouchUp}
        onPointerLeave={e => {
          if (e.pointerType !== 'touch') setHover(null);
        }}
        onMouseDown={handleMouseDown}
      >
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
          >
            <Cells grid={grid} currentHeight={currentHeight} />
            <Misfits misfits={misfits} incomplete={incomplete} cellPx={cellPx} />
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
          ? describeCell(grid, hover, misfits, incomplete) +
            (rect ? `. Rectangle ${Math.abs(rect.b.col - rect.a.col) + 1} by ${Math.abs(rect.b.row - rect.a.row) + 1}` : '')
          : ''}
      </div>

      {/* Zoom controls */}
      <div className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-20 flex items-center gap-1 p-1 rounded-lg bg-slate-900/90 border border-slate-700 shadow-lg backdrop-blur-xs">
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
          className={`${zoomButton} w-auto pointer-coarse:w-auto px-2 text-xs font-medium ${zoomPx === null ? 'text-brand-300' : ''}`}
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
