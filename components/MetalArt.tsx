import React from 'react';
import { Rect } from '../utils/liquidPattern';

/** Artwork of the Fabricator's Lair Metal and Industrial floors (100×100 viewBox, rotation 0). */

// Fine grid, eight squares per tile side. The tile edges have no line: the cell border is there
const GRID = Array.from({ length: 7 }, (_, i) => (i + 1) * 12.5);
const gridLines = ([x0, y0, x1, y1]: Rect): string => [
  ...GRID.filter(x => x >= x0 && x <= x1).map(x => `M${x} ${y0} V${y1}`),
  ...GRID.filter(y => y >= y0 && y <= y1).map(y => `M${x0} ${y} H${x1}`),
].join(' ');

/** Metal floor with its grid over some areas of a tile. */
export const MetalFloor: React.FC<{ areas: Rect[]; metal: string; line?: string }> = ({ areas, metal, line = '#64748b' }) => (
  <>
    {areas.map(area => {
      const [x0, y0, x1, y1] = area;
      return <rect key={area.join()} x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={metal} />;
    })}
    <path d={areas.map(gridLines).join(' ')} fill="none" stroke={line} strokeWidth="2" />
  </>
);

const RIVETS = [6, 44, 56, 94].flatMap(x => [6, 44, 56, 94].map((y): [number, number] => [x, y]));
const FAN_BLADE = 'M-1.5 -2 C-3 -8 -1 -13 4 -17.6 C8 -16.5 11.5 -14 13.5 -11 C8 -10.5 4 -7 2 -2 Z';

// Copper fan in a round housing, behind a square grille
const Fan: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="20.5" fill="#54300f" />
    <circle r="18.5" fill="#1f1410" />
    {[0, 60, 120, 180, 240, 300].map(angle => (
      <path key={angle} d={FAN_BLADE} transform={`rotate(${angle})`} fill="#d98a4a" stroke="#54300f" strokeWidth="0.8" />
    ))}
    <circle r="4" fill="#f0b27a" stroke="#54300f" strokeWidth="1" />
    <path d="M-9.5 -15.9 V15.9 M0 -18.5 V18.5 M9.5 -15.9 V15.9 M-15.9 -9.5 H15.9 M-18.5 0 H18.5 M-15.9 9.5 H15.9" stroke="#8c5226" strokeWidth="1.3" />
    <circle r="19.5" fill="none" stroke="#8c5226" strokeWidth="2.6" />
  </g>
);

/** Four large riveted copper plates, one of them with a fan. */
export const IndustrialPlates: React.FC<{ line: string }> = ({ line }) => (
  <svg viewBox="0 0 100 100">
    <path d="M50 0 V100 M0 50 H100 M0 0 H100 V100 H0 Z" fill="none" stroke={line} strokeWidth="3" />
    {RIVETS.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="1.7" fill={line} />)}
    <Fan x={75} y={75} />
  </svg>
);
