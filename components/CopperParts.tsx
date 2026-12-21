import React from 'react';

/** Copper pieces shared by the Fabricator's Lair roads, channels and trenches (100×100 viewBox). */
export const COPPER = 12.5; // side of a copper square: eight fit along a tile side
export const FAR = 100 - COPPER;

export type Point = [number, number];

export const eight = Array.from({ length: 8 }, (_, i) => i * COPPER);
export const LEFT = eight.map((y): Point => [0, y]);
export const RIGHT = eight.map((y): Point => [FAR, y]);
export const TOP = eight.map((x): Point => [x, 0]);
export const BOTTOM = eight.map((x): Point => [x, FAR]);

const crossedSquares = (squares: Point[]): string =>
  squares
    .map(([x, y]) => `M${x} ${y} h${COPPER} v${COPPER} h${-COPPER} Z l${COPPER} ${COPPER} M${x + COPPER} ${y} l${-COPPER} ${COPPER}`)
    .join(' ');

/** Squares crossed corner to corner, at the given top left corners. */
export const Copper: React.FC<{ squares: Point[]; line?: string }> = ({ squares, line = '#54300f' }) => (
  <path d={crossedSquares(squares)} fill="none" stroke={line} strokeWidth="1.4" strokeLinejoin="round" />
);

/** Copper handrail with posts along the whole tile, centred at x. */
export const Handrail: React.FC<{ x: number }> = ({ x }) => (
  <g stroke="#54300f" strokeWidth="1.3" fill="#c27a3a">
    <path d={`M${x - 2.35} -2 h4.7 v104 h-4.7 Z`} />
    {[12.5, 37.5, 62.5, 87.5].map(y => <rect key={y} x={x - 3.2} y={y - 3.2} width="6.4" height="6.4" rx="1" />)}
  </g>
);

// Posts at the corners, and every 25 along the sides like the straight handrail, clear of the corners
const railPosts = (points: Point[]): Point[] => {
  const corners = points.slice(1, -1);
  const clear = ([x, y]: Point) => corners.every(([cx, cy]) => Math.hypot(x - cx, y - cy) >= 10);
  const along = points.slice(1).flatMap(([x1, y1], i): Point[] => {
    const [x0, y0] = points[i];
    const between = (a: number, b: number) => [12.5, 37.5, 62.5, 87.5].filter(p => p > Math.min(a, b) && p < Math.max(a, b));
    return x0 === x1 ? between(y0, y1).map((y): Point => [x0, y]) : between(x0, x1).map((x): Point => [x, y0]);
  });
  return [...corners, ...along.filter(clear)];
};

/** Metal handrail that follows a line with square corners. */
export const MetalHandrail: React.FC<{ points: Point[] }> = ({ points }) => {
  const line = points.map(p => p.join(' ')).join(' L');
  return (
    <>
      <path d={`M${line}`} fill="none" stroke="#334155" strokeWidth="6" />
      <path d={`M${line}`} fill="none" stroke="#cbd5e1" strokeWidth="3.4" />
      {railPosts(points).map(([x, y]) => (
        <rect key={`${x},${y}`} x={x - 3.2} y={y - 3.2} width="6.4" height="6.4" rx="1" fill="#cbd5e1" stroke="#334155" strokeWidth="1.3" />
      ))}
    </>
  );
};
