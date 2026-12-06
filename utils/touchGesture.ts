/** Touch gesture maths for the map: one finger uses the tool, two fingers pan and pinch-zoom. */

export interface Point {
  x: number;
  y: number;
}

/** A finger that moves farther than this (px) starts the stroke at once. */
export const TAP_SLOP_PX = 6;
/** A finger that stays down this long (ms) starts the stroke, if no second finger came first. */
export const TOUCH_DELAY_MS = 80;

export const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

export const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/** Cell size after a pinch that went from `startDist` to `dist` between the fingers. */
export const pinchZoom = (startPx: number, startDist: number, dist: number) =>
  startDist > 0 && dist > 0 ? (startPx * dist) / startDist : startPx;

/**
 * Whether a single pending touch is now a stroke rather than the start of a two-finger gesture:
 * it moved past the slop or stayed down long enough.
 */
export const shouldStartStroke = ({ dx, dy, elapsedMs }: { dx: number; dy: number; elapsedMs: number }) =>
  Math.hypot(dx, dy) > TAP_SLOP_PX || elapsedMs >= TOUCH_DELAY_MS;
