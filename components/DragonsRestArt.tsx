import React from 'react';
import { TileDefinition } from '../types';

/**
 * Artwork of The Dragon's Rest tiles (Terraforma Epicminium), on a 100×100 viewBox for rotation 0.
 * Roads are 1/6 of the tile wide, so two neighbouring roads make a street of 1/3. The pavement is the
 * tile's bgColor and the road its fgColor. The 45° tiles are the square ones cut along a diagonal.
 */
const ROAD = 100 / 6;
const PAVER = '#b59a8c';
const KERB = '#1f2937';
const ROAD_LINE = '#e0a020';
const JOINT = '#a58c7f';
const WATER = '#4f6650';
const WAVE = '#9db38a';
const PIPE = '#8d6f62';
const PIPE_DARK = '#5b443b';
const EMPTY = '#000000'; // same colour as the None tile

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

type Point = [number, number];

// Pavers along a vertical (v) or horizontal (h) kerb
const Pavers: React.FC<{ v?: Point[]; h?: Point[] }> = ({ v = [], h = [] }) => (
  <g fill={PAVER}>
    {v.map(([x, y]) => <rect key={`v${x},${y}`} x={x} y={y + 1} width="11" height="9" rx="2" />)}
    {h.map(([x, y]) => <rect key={`h${x},${y}`} x={x + 1} y={y} width="9" height="11" rx="2" />)}
  </g>
);
const RoadLine: React.FC<{ d: string; dash?: string }> = ({ d, dash = '14 4' }) => (
  <path d={d} fill="none" stroke={ROAD_LINE} strokeWidth="1.6" strokeDasharray={dash} />
);
const Kerb: React.FC<{ d: string }> = ({ d }) => <path d={d} fill="none" stroke={KERB} strokeWidth="2.4" />;
const Joints: React.FC<{ d: string }> = ({ d }) => <path d={d} fill="none" stroke={JOINT} strokeWidth="1.2" />;
const CornerPlates: React.FC<{ d: string }> = ({ d }) => (
  <path d={d} fill="#d08a2a" stroke="#7c4a12" strokeWidth="0.8" />
);

// Two water lanes between three pipes, from y = top to the bottom edge
const Channel: React.FC<{ top: number }> = ({ top }) => {
  const height = 100 - top;
  const waves = range(top ? 6 : 8)
    .map(i => `M29.2 ${94 - i * 12.5} q2.5 -4 5 0 t5 0 t5 0 M56 ${88 - i * 12.5} q2.5 -4 5 0 t5 0 t5 0`)
    .join(' ');
  const rings = range(Math.ceil(height / 12.5))
    .map(i => 93.75 - i * 12.5)
    .map(y => `M19 ${y} h8 M46.5 ${y} h7 M73 ${y} h8`)
    .join(' ');
  return (
    <>
      <rect x="19" y={top} width="62" height={height} fill={WATER} />
      <path d={waves} fill="none" stroke={WAVE} strokeWidth="1.4" />
      <path d={`M19 ${top} h8 V100 h-8 Z M46.5 ${top} h7 V100 h-7 Z M73 ${top} h8 V100 h-8 Z`} fill={PIPE} />
      <path d={rings} stroke={PIPE_DARK} strokeWidth="1.4" />
    </>
  );
};

const squareArt = (shape: string, road: string, pavement: string): React.ReactNode => {
  switch (shape) {
    case 'corner':
      return (
        <>
          <path d={`M0 0 H${ROAD} V${100 - ROAD} H100 V100 H0 Z`} fill={road} />
          <RoadLine d="M13.2 0 V86.8 H100" />
          <Kerb d="M17.87 0 V82.13 H100" />
          <Pavers v={range(6).map(i => [22.5, i * 11])} h={range(6).map(i => [34 + i * 11, 66.5])} />
          <CornerPlates d="M23.5 67.5 V76.5 H32.5 Z" />
        </>
      );
    case 'corner_rev':
      return (
        <>
          <Joints d="M39 0 V61 H100" />
          <path d={`M0 ${100 - ROAD} H${ROAD} V100 H0 Z`} fill={road} />
          <RoadLine d="M0 86.8 H13.2 V100" dash="5 3" />
          <Kerb d="M0 82.13 H17.87 V100" />
          <Pavers v={[[22.5, 78], [22.5, 89]]} h={[[0, 66.5], [11, 66.5]]} />
          <CornerPlates d="M23.5 67.5 H32.5 V76.5 Z" />
        </>
      );
    case 'corner_square':
      return (
        <>
          <path d={`M0 0 H100 V100 H0 Z M${ROAD} ${ROAD} V${100 - ROAD} H${100 - ROAD} V${ROAD} Z`} fill={road} fillRule="evenodd" />
          <RoadLine d="M13.2 13.2 H86.8 V86.8 H13.2 Z" />
          <Kerb d="M17.87 17.87 H82.13 V82.13 H17.87 Z" />
          <Pavers
            v={range(3).flatMap((i): Point[] => [[22.5, 33.5 + i * 11], [66.5, 33.5 + i * 11]])}
            h={range(3).flatMap((i): Point[] => [[33.5 + i * 11, 22.5], [33.5 + i * 11, 66.5]])}
          />
          <CornerPlates d="M23.5 23.5 H32.5 L23.5 32.5 Z M76.5 23.5 H67.5 L76.5 32.5 Z M23.5 76.5 H32.5 L23.5 67.5 Z M76.5 76.5 H67.5 L76.5 67.5 Z" />
        </>
      );
    case 'foundation':
      return <Joints d="M39 0 V100 M0 39 H39 M39 55 H100" />;
    case 'straight':
      return (
        <>
          <rect width={ROAD} height="100" fill={road} />
          <RoadLine d="M13.2 0 V100" />
          <Kerb d="M17.87 0 V100" />
          <Pavers v={range(9).map(i => [22.5, i * 11.11])} />
          <Joints d="M36.5 50 H100" />
        </>
      );
    case 'water_end':
      return (
        <>
          <rect width="100" height="100" fill={road} />
          <Channel top={19} />
          <rect x="19" y="19" width="62" height="8" fill={PIPE} />
          <path d="M31 19 v8 M43.5 19 v8 M56 19 v8 M68.5 19 v8" stroke={PIPE_DARK} strokeWidth="1.4" />
          <RoadLine d="M13.2 100 V13.2 H86.8 V100" />
          <Kerb d="M17.87 100 V17.87 H82.13 V100" />
        </>
      );
    case 'water_middle':
    case 'water_bridge':
      return (
        <>
          <rect width="100" height="100" fill={road} />
          <Channel top={0} />
          <RoadLine d="M13.2 0 V100 M86.8 0 V100" />
          <Kerb d="M17.87 0 V100 M82.13 0 V100" />
          {shape === 'water_bridge' && (
            <>
              <rect x="17" y="24" width="66" height="26" fill={pavement} stroke={PIPE_DARK} strokeWidth="1.6" />
              {range(4).map(i => <rect key={i} x={21 + i * 15} y="32" width="13" height="10" rx="1.5" fill={PAVER} />)}
              {range(6).map(i => (
                <path key={i} d={`M${20 + i * 11.2} 21.5 h4 v6 h-4 Z M${20 + i * 11.2} 46.5 h4 v6 h-4 Z`} fill={PIPE_DARK} />
              ))}
            </>
          )}
        </>
      );
    default:
      return null;
  }
};

// The half of the cell each 45° cut leaves empty. A and B are the halves of one diagonal, C and D of
// the other (the maker's letters).
const EMPTY_HALF: Record<string, string> = {
  a: '0,0 0,100 100,100',
  b: '0,0 100,0 100,100',
  c: '100,0 100,100 0,100',
  d: '0,0 100,0 0,100',
};

/** Draws `dragons_<shape>` and, cut along a diagonal, `dragons_45<a|b|c|d>_<shape>` icons. */
export const renderDragonsRestGraphic = ({ iconType, fgColor, bgColor }: TileDefinition): React.ReactNode => {
  const match = /^dragons_(?:45([abcd])_)?(\w+)$/.exec(iconType);
  if (!match) return null;
  const [, cut, shape] = match;
  return (
    <svg viewBox="0 0 100 100">
      {squareArt(shape, fgColor, bgColor)}
      {cut && <polygon points={EMPTY_HALF[cut]} fill={EMPTY} />}
    </svg>
  );
};
