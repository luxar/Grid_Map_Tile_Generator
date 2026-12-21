import React from 'react';

/** Paving details shared by The Dragon's Rest and Civitas artwork (100×100 viewBox). */
export const PAVER = '#b59a8c';

export type Point = [number, number];

export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

/** Pavers along a vertical (v) or horizontal (h) kerb: 11 wide and 9 long, 1 after the point. */
export const Pavers: React.FC<{ v?: Point[]; h?: Point[] }> = ({ v = [], h = [] }) => (
  <g fill={PAVER}>
    {v.map(([x, y]) => <rect key={`v${x},${y}`} x={x} y={y + 1} width="11" height="9" rx="2" />)}
    {h.map(([x, y]) => <rect key={`h${x},${y}`} x={x + 1} y={y} width="9" height="11" rx="2" />)}
  </g>
);
export const Kerb: React.FC<{ d: string }> = ({ d }) => <path d={d} fill="none" stroke="#1f2937" strokeWidth="2.4" />;
export const Joints: React.FC<{ d: string; color?: string }> = ({ d, color = '#a58c7f' }) => (
  <path d={d} fill="none" stroke={color} strokeWidth="1.2" />
);
export const CornerPlates: React.FC<{ d: string }> = ({ d }) => (
  <path d={d} fill="#d08a2a" stroke="#7c4a12" strokeWidth="0.8" />
);
