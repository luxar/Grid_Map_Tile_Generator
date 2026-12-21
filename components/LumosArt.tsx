import React from 'react';
import { TileDefinition } from '../types';
import { LUMOS_PLATES, PlateDetail, PlateShape } from '../utils/lumosPlates';
import { range } from './PavementParts';

/** Artwork of Lumos' Concretium Fields plates, on a 100×100 viewBox for rotation 0 (see utils/lumosPlates.ts). */
const SQUARE = 100 / 6;
const JOINT = '#b9ada0';
const ROAD_JOINT = '#d3cabf';
const KERB = '#837b72';
const KERB_RIB = '#a29a90';
const BLOCK = '#f0e9e1';
const DARK = '#59534c';
const GREEN = '#8fbda6', DARK_GREEN = '#3f6f5a';
const GREY = '#a39b91';
/** Depth of the kerb slabs, and of the light blocks at the corners. */
const DEPTH = 7, BLOCK_DEPTH = 8.4;
/** Where the kerb slabs stop to leave room for the light block of a corner. */
const CORNER_GAP = 9;

const round = (n: number) => Math.round(n * 100) / 100;
const FIVE = range(5).map(i => round((i + 1) * SQUARE));

// Pavement: 6 × 6 slabs with their corners cut, so a small diamond is left where four of them meet
const PAVING = FIVE.map(p => `M${p} 0 V100 M0 ${p} H100`).join(' ');
const DIAMONDS = FIVE.flatMap(x => FIVE.map(y => `M${x} ${round(y - 2)} l2 2 l-2 2 l-2 -2 Z`)).join(' ');
const Pavement = () => (
  <>
    <path d={PAVING} fill="none" stroke={JOINT} strokeWidth="0.8" />
    <path d={DIAMONDS} fill="#cfc4b8" stroke={JOINT} strokeWidth="0.6" />
  </>
);

type Rect = [x: number, y: number, width: number, height: number];

// Road slabs, two squares wide, with a fainter joint in the middle
const Road: React.FC<{ areas: Rect[]; color: string }> = ({ areas, color }) => {
  const joints = (every: number) => areas.flatMap(([x, y, width, height]) => [
    ...FIVE.filter((p, i) => i % 2 === every && p > x + 0.1 && p < x + width - 0.1).map(p => `M${p} ${round(y)} v${round(height)}`),
    ...FIVE.filter((p, i) => i % 2 === every && p > y + 0.1 && p < y + height - 0.1).map(p => `M${round(x)} ${p} h${round(width)}`),
  ]).join(' ');
  return (
    <>
      {areas.map(([x, y, width, height]) => <rect key={`${x},${y}`} x={x} y={y} width={width} height={height} fill={color} />)}
      <path d={joints(1)} fill="none" stroke={ROAD_JOINT} strokeWidth="0.6" strokeOpacity="0.45" />
      <path d={joints(0)} fill="none" stroke={ROAD_JOINT} strokeWidth="1" />
    </>
  );
};

/**
 * Row of dark ribbed kerb slabs, about one for each square, between two points of a line. `at` is the middle of the
 * row. Vertical when `v`.
 */
const KerbSlabs: React.FC<{ from: number; to: number; at: number; v?: boolean }> = ({ from, to, at, v }) => {
  // A cut too close to an end is left out: the last slab is longer instead
  const cuts = [from, ...FIVE.filter(p => p > from + 10 && p < to - 10), to];
  const slabs = cuts.slice(1).map((end, i) => [cuts[i] + 0.8, end - 0.8]);
  const path = (inset: number) => slabs
    .map(([start, end]) => v
      ? `M${round(at)} ${round(start + inset)} V${round(end - inset)}`
      : `M${round(start + inset)} ${round(at)} H${round(end - inset)}`)
    .join(' ');
  return (
    <>
      <path d={path(0)} fill="none" stroke={KERB} strokeWidth={DEPTH} />
      <path d={path(1.2)} fill="none" stroke={KERB_RIB} strokeWidth="4.2" strokeDasharray="0.8 1.4" />
    </>
  );
};

const Block: React.FC<{ d: string }> = ({ d }) => <path d={d} fill={BLOCK} stroke={JOINT} strokeWidth="0.6" />;
const Edge: React.FC<{ d: string }> = ({ d }) => <path d={d} fill="none" stroke={BLOCK} strokeWidth="1.4" />;

const square = (x: number, y: number) => `M${round(x)} ${round(y)} h${BLOCK_DEPTH} v${BLOCK_DEPTH} h-${BLOCK_DEPTH} Z`;
/** Middle of a kerb row, from the line between the road and the pavement. */
const HALF = 0.7 + DEPTH / 2;

const Shape: React.FC<{ shape: PlateShape; road: string }> = ({ shape, road }) => {
  switch (shape.kind) {
    case 'paved':
      return <Pavement />;
    case 'road':
      return <Road areas={[[0, 0, 100, 100]]} color={road} />;
    case 'corner': {
      const x = shape.w * SQUARE, y = shape.h * SQUARE;
      return (
        <g transform={shape.rev ? 'matrix(1 0 0 -1 0 100)' : undefined}>
          <Pavement />
          <Road areas={([[x, 0, 100 - x, 100], [0, y, x, 100 - y]] satisfies Rect[]).filter(r => r[2] > 1 && r[3] > 1)} color={road} />
          <KerbSlabs from={0} to={x - CORNER_GAP} at={y - HALF} />
          <KerbSlabs from={0} to={y - CORNER_GAP} at={x - HALF} v />
          <Block d={square(x - BLOCK_DEPTH, y - BLOCK_DEPTH)} />
          <Edge d={`M0 ${round(y)} H${round(x)} V0`} />
        </g>
      );
    }
    case 'strip': {
      const y = shape.road * SQUARE;
      return (
        <>
          <Pavement />
          {shape.road > 0 && <Road areas={[[0, 0, 100, y]]} color={road} />}
          <KerbSlabs from={0} to={41} at={y + HALF} />
          <KerbSlabs from={59} to={100} at={y + HALF} />
          <Block d={`M41 ${round(y)} h18 v${BLOCK_DEPTH} h-18 Z`} />
          <Edge d={`M0 ${round(y)} H100`} />
        </>
      );
    }
    case 'inner': {
      const p = round(shape.road * SQUARE), near = round(p - CORNER_GAP), far = round(p + BLOCK_DEPTH);
      return (
        <>
          <Pavement />
          <Road areas={[[0, 0, p, p]]} color={road} />
          <KerbSlabs from={0} to={near} at={p + HALF} />
          <KerbSlabs from={0} to={near} at={p + HALF} v />
          <Block d={`M${near} ${p} H${p} V${near} H${far} V${far} H${near} Z`} />
          <path d={`M${far} ${far} l9 9`} stroke={JOINT} strokeWidth="1" />
          <Edge d={`M0 ${p} H${p} V0`} />
        </>
      );
    }
    case 'ring':
      return (
        <>
          <Pavement />
          {[HALF, 100 - HALF].map(at => (
            <React.Fragment key={at}>
              <KerbSlabs from={CORNER_GAP} to={100 - CORNER_GAP} at={at} />
              <KerbSlabs from={CORNER_GAP} to={100 - CORNER_GAP} at={at} v />
            </React.Fragment>
          ))}
          <Block d={[0, 100 - BLOCK_DEPTH].flatMap(x => [0, 100 - BLOCK_DEPTH].map(y => square(x, y))).join(' ')} />
        </>
      );
    // Twelve squares to a side, with some stronger joints
    case 'floor': {
      const joints = (strong: boolean) => range(11).map(i => i + 1).flatMap(i => {
        const p = round(i * SQUARE / 2);
        return [
          ...([1, 4, 8, 11].includes(i) === strong ? [`M${p} 0 V100`] : []),
          ...([2, 5, 8, 11].includes(i) === strong ? [`M0 ${p} H100`] : []),
        ];
      }).join(' ');
      return (
        <>
          <rect width="100" height="100" fill="#ddd1cd" />
          <path d={joints(false)} fill="none" stroke="#b5a7a3" strokeWidth="0.6" />
          <path d={joints(true)} fill="none" stroke="#7f7370" strokeWidth="1" />
        </>
      );
    }
  }
};

const Slab: React.FC<{ width: number; height: number; ribs: number; fill: string; line: string }> = ({ width, height, ribs, fill, line }) => (
  <>
    <rect x={-width / 2} y={-height / 2} width={width} height={height} fill={fill} stroke={line} strokeWidth="0.9" />
    <path
      d={range(ribs).map(i => `M${round(-width / 2 + (i + 1) * width / (ribs + 1))} ${-height / 2 + 1.4} V${height / 2 - 1.4}`).join(' ')}
      stroke={line}
      strokeWidth="1"
    />
  </>
);

const Detail: React.FC<{ detail: PlateDetail }> = ({ detail: { type, green, turn = 0, length = 0, slab = [0, 0] } }) => {
  const fill = green ? GREEN : GREY, line = green ? DARK_GREEN : DARK;
  switch (type) {
    case 'bolt':
      return (
        <>
          <circle r="4.8" fill="#8f877d" stroke={BLOCK} strokeWidth="1.2" />
          <circle r="2" fill={KERB_RIB} stroke={DARK} strokeWidth="0.7" />
        </>
      );
    case 'manhole':
      return (
        <>
          <path d="M-5 -6.5 H5 L6.5 -5 V5 L5 6.5 H-5 L-6.5 5 V-5 Z" fill={fill} stroke={line} strokeWidth="1" />
          <circle r="4.2" fill={green ? '#6fa088' : '#7d756c'} stroke={line} strokeWidth="1.2" />
        </>
      );
    case 'vent':
      return <g transform={`rotate(${90 + turn})`}><Slab width={13} height={9} ribs={4} fill={fill} line={line} /></g>;
    case 'grate':
      return <Slab width={length} height={DEPTH} ribs={9} fill={GREEN} line={DARK_GREEN} />;
    // The kerb slab has slipped off and leaves a green pipe in sight
    case 'broken': {
      const upright = Math.abs(turn) > 45;
      return (
        <>
          <g transform={upright ? 'rotate(90)' : undefined}>
            <rect x={-length / 2} y={-DEPTH / 2} width={length} height={DEPTH} fill={BLOCK} />
            <path d={`M${-length / 2} -1.6 H${length / 2}`} stroke={DARK_GREEN} strokeWidth="2.6" />
            <path d={`M${-length / 2 + 1} -1.6 H${length / 2 - 1}`} stroke={GREEN} strokeWidth="1.2" strokeDasharray="2.4 1" />
          </g>
          <g transform={`translate(${slab[0]} ${slab[1]}) rotate(${turn})`}>
            <Slab width={14} height={DEPTH} ribs={5} fill={KERB_RIB} line={DARK} />
          </g>
        </>
      );
    }
    case 'bracket':
      return green
        ? <path d="M-7 -3 H7 L5 1 H3 V4 H-2 V2 H-6 Z" fill={GREEN} stroke={DARK_GREEN} strokeWidth="0.8" />
        : <path d="M-4 -3 V3 H4 V0" fill="none" stroke={DARK} strokeWidth="1.8" />;
    case 'plinth':
      return (
        <>
          <path d="M-6 -14.5 H6 L14.5 -6 V6 L6 14.5 H-6 L-14.5 6 V-6 Z" fill={GREY} stroke={DARK} strokeWidth="1" />
          <path d="M-4 -9.6 H4 L9.6 -4 V4 L4 9.6 H-4 L-9.6 4 V-4 Z M-2 -4.8 H2 L4.8 -2 V2 L2 4.8 H-2 L-4.8 2 V-2 Z" fill="none" stroke="#7d756c" strokeWidth="1" />
          <path d="M-6 -14.5 L-2 -4.8 M6 -14.5 L2 -4.8 M14.5 -6 L4.8 -2 M14.5 6 L4.8 2 M6 14.5 L2 4.8 M-6 14.5 L-2 4.8 M-14.5 6 L-4.8 2 M-14.5 -6 L-4.8 -2" stroke="#7d756c" strokeWidth="0.7" />
        </>
      );
    // Sunken pit with a grille at the bottom
    case 'pit':
      return (
        <>
          <rect x="-19.5" y="-19.5" width="39" height="39" fill="none" stroke="#a89a96" strokeWidth="0.7" />
          <rect x={-SQUARE} y={-SQUARE} width={2 * SQUARE} height={2 * SQUARE} fill="#6f6760" stroke={BLOCK} strokeWidth="1.6" />
          <rect x="-7.8" y="-11.2" width="15.6" height="22.4" fill="#8a8178" />
          <path
            d={range(4).flatMap(i => range(6).map(j => `M${round(-6.9 + i * 3.7)} ${round(-10.4 + j * 3.65)} h2.7 v2.5 h-2.7 Z`)).join(' ')}
            fill="#26221f"
          />
          <path d="M-2.5 -16.7 H2.5 L0 -13.5 Z M-2.5 16.7 H2.5 L0 13.5 Z M-16.7 -2.5 V2.5 L-13.5 0 Z M16.7 -2.5 V2.5 L13.5 0 Z" fill={BLOCK} />
        </>
      );
  }
};

export const renderLumosGraphic = (tile: TileDefinition): React.ReactNode => {
  const plate = LUMOS_PLATES[tile.iconType.replace('lumos_', '')];
  if (!plate) return null;
  return (
    <svg viewBox="0 0 100 100">
      <Shape shape={plate.shape} road={tile.fgColor} />
      {plate.details?.map(detail => (
        <g key={`${detail.x},${detail.y}`} transform={`translate(${detail.x} ${detail.y})`}><Detail detail={detail} /></g>
      ))}
    </svg>
  );
};
