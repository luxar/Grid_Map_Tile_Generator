import React from 'react';
import { TileDefinition } from '../types';
import { mix } from '../utils/mixColor';
import { BOTTOM, COPPER, Copper, eight, FAR, Handrail, LEFT, Point, RIGHT, TOP } from './CopperParts';

/**
 * Artwork of the Fabricator's Lair roads, on a 100×100 viewBox for rotation 0: a road 75 wide with a
 * copper edging (the tile's bgColor) of squares crossed corner to corner, and a metal drain between them.
 */
const DRAIN = 6;
const SLOT = 3.4; // length of a drain slot, so metal shows at both ends

interface CopperRoad {
  squares: Point[];
  road: string;
  /** Centre line of the drains, 3 inside the road. */
  drain: string;
  /** The straight stretches of the drains that have slots, each starting at a tile edge if it can. */
  slots: string;
  /** Centre line of the road, dashed. */
  line: string;
}

const ROADS: Record<string, CopperRoad> = {
  copper_road_i: {
    squares: [...LEFT, ...RIGHT],
    road: 'M12.5 0 H87.5 V100 H12.5 Z',
    drain: 'M15.5 0 V100 M84.5 0 V100',
    slots: 'M15.5 0 V100 M84.5 0 V100',
    line: 'M50 0 V100',
  },
  // From the top edge to the right edge, with a square corner
  copper_road_l: {
    squares: [...LEFT, ...BOTTOM.slice(1), [FAR, 0]],
    road: 'M12.5 0 H87.5 V12.5 H100 V87.5 H12.5 Z',
    drain: 'M15.5 0 V84.5 H100 M84.5 0 V15.5 H100',
    slots: 'M15.5 0 V80 M100 84.5 H20 M84.5 0 V12.5 M100 15.5 H87.5',
    line: 'M50 0 V50 H100',
  },
  copper_road_t: {
    squares: [...LEFT, [FAR, 0], [FAR, FAR]],
    road: 'M12.5 0 H87.5 V12.5 H100 V87.5 H87.5 V100 H12.5 Z',
    drain: 'M15.5 0 V100 M84.5 0 V15.5 H100 M84.5 100 V84.5 H100',
    slots: 'M15.5 0 V100 M84.5 0 V12.5 M100 15.5 H87.5 M84.5 100 V87.5 M100 84.5 H87.5',
    line: 'M50 0 V100 M100 50 H75',
  },
  copper_road_x: {
    squares: [[0, 0], [FAR, 0], [0, FAR], [FAR, FAR]],
    road: 'M12.5 0 H87.5 V12.5 H100 V87.5 H87.5 V100 H12.5 V87.5 H0 V12.5 H12.5 Z',
    drain: 'M15.5 0 V15.5 H0 M84.5 0 V15.5 H100 M15.5 100 V84.5 H0 M84.5 100 V84.5 H100',
    slots:
      'M15.5 0 V12.5 M0 15.5 H12.5 M84.5 0 V12.5 M100 15.5 H87.5 ' +
      'M15.5 100 V87.5 M0 84.5 H12.5 M84.5 100 V87.5 M100 84.5 H87.5',
    line: 'M50 0 V25 M50 100 V75 M0 50 H25 M100 50 H75',
  },
  // Open at the bottom, with a square end
  copper_road_end: {
    squares: [...TOP, ...LEFT.slice(1), ...RIGHT.slice(1)],
    road: 'M12.5 100 V12.5 H87.5 V100 Z',
    drain: 'M15.5 100 V15.5 H84.5 V100',
    slots: 'M15.5 100 V20 M84.5 100 V20 M20 15.5 H80',
    line: 'M50 100 V25',
  },
};

// Metal drains. A slot is a dash across the metal: one every 4 units, 25 per tile side
const Drains: React.FC<{ metal: string; slots: string }> = ({ metal, slots }) => (
  <g fill="none">
    <path d={metal} stroke="#94a3b8" strokeWidth={DRAIN} />
    <path d={slots} stroke="#1e293b" strokeWidth={SLOT} strokeDasharray="1.7 2.3" strokeDashoffset="-1.15" />
  </g>
);

// Road surface that climbs towards the top edge, so it gets lighter. The shading is made of slices
// because an SVG gradient needs an id, and the same icon is repeated in every cell. Each slice reaches
// the bottom, so no seams show.
const SHADES = 25;
const Slope: React.FC<{ road: string; line?: string }> = ({ road, line }) => (
  <>
    {Array.from({ length: SHADES }, (_, i) => {
      const y = (i * 100) / SHADES;
      return <rect key={i} x={COPPER} y={y} width={FAR - COPPER} height={100 - y} fill={mix('#64748b', road, i / (SHADES - 1))} />;
    })}
    <path d="M50 0 V100" stroke={line} strokeWidth="2" strokeDasharray="10 5" />
  </>
);

// Bridge Start: copper edging and drain like the roads, with the handrail inside
const BridgeStart: React.FC<{ road: string; line?: string }> = ({ road, line }) => (
  <svg viewBox="0 0 100 100">
    <Slope road={road} line={line} />
    <Copper squares={[...LEFT, ...RIGHT]} />
    <Drains metal={ROADS.copper_road_i.drain} slots={ROADS.copper_road_i.slots} />
    <Handrail x={21.5} />
    <Handrail x={78.5} />
  </svg>
);

// Uphill: the handrail outside and the copper inside, up to where the drain of the roads ends
const UPHILL_COPPER = DRAIN; // left edge of the left copper strip, so it ends at COPPER + DRAIN
const Uphill: React.FC<{ road: string; copper: string; line?: string }> = ({ road, copper, line }) => (
  <svg viewBox="0 0 100 100">
    <Slope road={road} line={line} />
    <path d={`M0 0 H${COPPER + DRAIN} V100 H0 Z M100 0 H${FAR - DRAIN} V100 H100 Z`} fill={copper} />
    <Copper squares={eight.flatMap((y): Point[] => [[UPHILL_COPPER, y], [FAR - DRAIN, y]])} />
    <Handrail x={3.85} />
    <Handrail x={96.15} />
  </svg>
);

// Industry roads: the roads with a thin riveted copper strip instead of the drains. Each strip runs along the
// copper edging, corner by corner, and starts and ends at the tile edges.
const STRIP = 4;
const NEAR_STRIP = COPPER + STRIP / 2, FAR_STRIP = 100 - NEAR_STRIP;
const STRIPS: Record<string, Point[][]> = {
  i: [[[NEAR_STRIP, 0], [NEAR_STRIP, 100]], [[FAR_STRIP, 0], [FAR_STRIP, 100]]],
  l: [
    [[NEAR_STRIP, 0], [NEAR_STRIP, FAR_STRIP], [100, FAR_STRIP]],
    [[FAR_STRIP, 0], [FAR_STRIP, NEAR_STRIP], [100, NEAR_STRIP]],
  ],
  t: [
    [[NEAR_STRIP, 0], [NEAR_STRIP, 100]],
    [[FAR_STRIP, 0], [FAR_STRIP, NEAR_STRIP], [100, NEAR_STRIP]],
    [[FAR_STRIP, 100], [FAR_STRIP, FAR_STRIP], [100, FAR_STRIP]],
  ],
  x: [0, 100].flatMap(x => [0, 100].map((y): Point[] => {
    const cx = x ? FAR_STRIP : NEAR_STRIP, cy = y ? FAR_STRIP : NEAR_STRIP;
    return [[cx, y], [cx, cy], [x, cy]];
  })),
  end: [[[NEAR_STRIP, 100], [NEAR_STRIP, NEAR_STRIP], [FAR_STRIP, NEAR_STRIP], [FAR_STRIP, 100]]],
};

// Rivets about 5 apart, with one on each corner. The first is half a gap from the tile edge, so the chain
// goes on in the next tile. Each is a zero-length line, drawn as a dot with a round line cap.
const RIVET_GAP = 5;
const rivets = (strip: Point[]): string =>
  strip.slice(1).map(([x1, y1], i) => {
    const [x0, y0] = strip[i];
    const length = Math.abs(x1 - x0) + Math.abs(y1 - y0);
    const from = i === 0 ? RIVET_GAP / 2 : 0;
    const to = i === strip.length - 2 ? length - RIVET_GAP / 2 : length;
    const gaps = Math.round((to - from) / RIVET_GAP);
    return Array.from({ length: gaps + 1 }, (_, n) => {
      const t = (from + (n * (to - from)) / gaps) / length;
      return `M${(x0 + (x1 - x0) * t).toFixed(2)} ${(y0 + (y1 - y0) * t).toFixed(2)} h0`;
    }).join(' ');
  }).join(' ');

const INDUSTRY_STRIPS = Object.fromEntries(Object.entries(STRIPS).map(([shape, strips]) => [shape, {
  metal: strips.map(strip => `M${strip.map(p => p.join(' ')).join(' L')}`).join(' '),
  rivets: strips.map(rivets).join(' '),
}]));

// Rows of rivets across the road: one through the middle and one along each open end, 3 from the tile edge.
// They leave out the centre line, and the middle row stops where a side road has its own. The L has no
// middle row, because its centre line turns there.
const ACROSS = Array.from({ length: 12 }, (_, i) => 22.5 + i * RIVET_GAP);
const rowAt = (y: number, to = 100, from = 0) => ACROSS.filter(x => x > from && x < to).map(x => `M${x} ${y} h0`);
const columnAt = (x: number) => ACROSS.map(y => `M${x} ${y} h0`);
const ROAD_RIVETS: Record<string, string> = {
  i: [...rowAt(3), ...rowAt(50), ...rowAt(97)].join(' '),
  l: [...rowAt(3), ...columnAt(97)].join(' '),
  t: [...rowAt(3), ...rowAt(50, 72), ...rowAt(97), ...columnAt(97)].join(' '),
  x: [...rowAt(3), ...rowAt(50, 72, 28), ...rowAt(97), ...columnAt(3), ...columnAt(97)].join(' '),
  end: [...rowAt(50), ...rowAt(97)].join(' '),
};

export const renderIndustryRoadGraphic = ({ iconType, fgColor, lineColor }: TileDefinition): React.ReactNode => {
  const shape = iconType.slice('copper_ind_road_'.length);
  const art = ROADS[`copper_road_${shape}`], strip = INDUSTRY_STRIPS[shape];
  if (!art || !strip) return null;
  return (
    <svg viewBox="0 0 100 100" fill="none">
      <path d={art.road} fill={fgColor} />
      <Copper squares={art.squares} />
      <path d={ROAD_RIVETS[shape]} stroke="#c98443" strokeWidth="2.4" strokeLinecap="round" />
      <path d={strip.metal} stroke="#c98443" strokeWidth={STRIP} />
      <path d={strip.rivets} stroke="#6b3d14" strokeWidth="2.2" strokeLinecap="round" />
      <path d={art.line} stroke={lineColor} strokeWidth="2" strokeDasharray="10 5" />
    </svg>
  );
};

export const renderCopperRoadGraphic = ({ iconType, bgColor, fgColor, lineColor }: TileDefinition): React.ReactNode => {
  if (iconType === 'copper_road_bridge') return <BridgeStart road={fgColor} line={lineColor} />;
  if (iconType === 'copper_road_uphill') return <Uphill road={fgColor} copper={bgColor} line={lineColor} />;
  const art = ROADS[iconType];
  if (!art) return null;
  return (
    <svg viewBox="0 0 100 100" fill="none">
      <path d={art.road} fill={fgColor} />
      <Copper squares={art.squares} />
      <Drains metal={art.drain} slots={art.slots} />
      <path d={art.line} stroke={lineColor} strokeWidth="2" strokeDasharray="10 5" />
    </svg>
  );
};
