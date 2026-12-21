import React from 'react';
import { Rect } from '../utils/liquidPattern';
import { mix } from '../utils/mixColor';
import { MudPoint, outlines, stonePaths } from '../utils/mudStones';
import { TileDefinition } from '../types';
import { COPPER, Copper, eight, MetalHandrail, Point } from './CopperParts';
import { MetalFloor } from './MetalArt';
import { MudStones } from './MudStones';

/**
 * Artwork of the Fabricator's Lair trenches, on a 100×100 viewBox for rotation 0. The mud is the tile's
 * bgColor. A metal handrail separates it from the floor: crossed metal plates, like the footbridges, on the
 * narrow walkways, and a metal grid on the wide areas.
 */
interface Trench {
  metal?: Rect[];
  /** Walkway of crossed metal squares. */
  walkway?: Rect[];
  /** Handrails, corner by corner. Ends on a tile edge run past it so that they join the next tile. */
  rails?: Point[][];
}

// The walkways are 30 wide, from 35 to 65: two squares and the handrails.
// The metal is drawn over them, so that its grid is always whole
const TRENCHES: Record<string, Trench> = {
  trench_i: { walkway: [[35, 0, 65, 100]], rails: [[[35, -10], [35, 110]], [[65, -10], [65, 110]]] },
  trench_l: {
    walkway: [[35, 0, 65, 65], [35, 35, 100, 65]],
    rails: [[[35, -10], [35, 65], [110, 65]], [[65, -10], [65, 35], [110, 35]]],
  },
  trench_t: {
    walkway: [[35, 0, 65, 100], [35, 35, 100, 65]],
    rails: [[[35, -10], [35, 110]], [[65, -10], [65, 35], [110, 35]], [[65, 110], [65, 65], [110, 65]]],
  },
  trench_x: {
    walkway: [[35, 0, 65, 100], [0, 35, 100, 65]],
    rails: [35, 65].flatMap(x => [35, 65].map((y): Point[] => [[x, y === 35 ? -10 : 110], [x, y], [x === 35 ? -10 : 110, y]])),
  },
  trench_end: { walkway: [[35, 35, 65, 100]], rails: [[[35, 110], [35, 35], [65, 35], [65, 110]]] },
  trench_half: { metal: [[50, 0, 100, 100]], rails: [[[50, -10], [50, 110]]] },
  trench_quarter: { metal: [[50, 0, 100, 50], [0, 50, 100, 100]], rails: [[[50, -10], [50, 50], [-10, 50]]] },
  trench_3quarter: { metal: [[50, 50, 100, 100]], rails: [[[50, 110], [50, 50], [110, 50]]] },
  trench_half_start: {
    metal: [[50, 0, 100, 100]],
    walkway: [[0, 35, 50, 65]],
    rails: [[[50, -10], [50, 35], [-10, 35]], [[50, 110], [50, 65], [-10, 65]]],
  },
  trench_3quarter_start: {
    metal: [[50, 50, 100, 100]],
    walkway: [[35, 0, 65, 75]],
    rails: [[[35, -10], [35, 75], [50, 75], [50, 110]], [[65, -10], [65, 50], [110, 50]]],
  },
  trench_3quarter_start_inv: {
    metal: [[0, 50, 50, 100]],
    walkway: [[35, 0, 65, 75]],
    rails: [[[65, -10], [65, 75], [50, 75], [50, 110]], [[35, -10], [35, 50], [-10, 50]]],
  },
};

// Crossed squares that fit whole in a walkway, on the same 12.5 grid as the metal floor
const Walkway: React.FC<{ areas: Rect[]; metal: string }> = ({ areas, metal }) => {
  const fits = (x: number, y: number) =>
    areas.some(([x0, y0, x1, y1]) => x >= x0 && y >= y0 && x + COPPER <= x1 && y + COPPER <= y1);
  return (
    <>
      {areas.map(area => {
        const [x0, y0, x1, y1] = area;
        return <rect key={area.join()} x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={metal} />;
      })}
      <Copper squares={eight.flatMap(x => eight.map((y): Point => [x, y])).filter(([x, y]) => fits(x, y))} line="#475569" />
    </>
  );
};

// Trench to Mud Hill: trench with metal on the top half, and on the bottom half a hill down to the lower,
// darker mud. The hill has no handrail: it ends in a wavy edge with splashes on the metal, like the mud tiles.
// The edge goes from the end of the handrail to the middle of the right side of the tile.
const LOW_MUD = '#3f2e27';
const SHADES = 50;
const hillTop = (x: number): number => {
  if (x <= 50) return 50;
  const t = (Math.PI * (x - 50)) / 50;
  return Math.round((50 - 7 * Math.sin(3 * t) - 3 * Math.sin(4 * t)) * 10) / 10;
};
// Top of the hill from x to the right side, with a point every unit
const topFrom = (x: number): MudPoint[] =>
  Array.from({ length: 101 - x }, (_, i): MudPoint => [x + i, hillTop(x + i)]);
const asLine = (points: MudPoint[]) => points.map(p => p.join(' ')).join(' L');
const HILL_EDGE = `M${asLine(topFrom(50))}`;
// The gradient is made of slices because an SVG gradient needs an id. Each slice reaches the right side, so
// no seams show.
const HILL_SLICES = Array.from({ length: SHADES }, (_, i) => {
  const x = (i * 100) / SHADES;
  return `M${x} 100 L${asLine(topFrom(x))} V100 Z`;
});
const HILL_STONES = stonePaths([[0, 0], [46, 0], [46, 50], ...topFrom(50), [100, 100], [0, 100]]);
const HILL_SPLASHES = outlines([[62, 31, 3.4, 0], [73, 20, 2, 90], [74, 41, 2.6, 200], [86, 32, 3.6, 40], [95, 38, 1.7, 120], [92, 17, 1.8, 10]]);

const TrenchToMudHill: React.FC<{ mud: string; metal: string }> = ({ mud, metal }) => (
  <>
    <MetalFloor areas={[[50, 0, 100, 62]]} metal={metal} />
    <path d={HILL_EDGE} fill="none" stroke="#1e293b" strokeOpacity="0.35" strokeWidth="5" />
    <path d={HILL_SPLASHES} fill={mix(mud, LOW_MUD, 0.75)} stroke="#291c17" strokeWidth="0.8" />
    {HILL_SLICES.map((d, i) => <path key={d} d={d} fill={mix(mud, LOW_MUD, i / (SHADES - 1))} />)}
    <MudStones stones={HILL_STONES} />
    <path d={HILL_EDGE} fill="none" stroke="#291c17" strokeWidth="1.8" />
    <MetalHandrail points={[[50, -10], [50, 50]]} />
  </>
);

/** Null when the tile is not a trench. */
export const renderTrenchGraphic = ({ iconType, bgColor, fgColor }: TileDefinition): React.ReactNode => {
  if (iconType === 'trench_to_mud_hill' || iconType === 'trench_to_mud_hill_inv') {
    // The Inv tile is the mirror image
    return (
      <svg viewBox="0 0 100 100">
        <g transform={iconType.endsWith('_inv') ? 'translate(100 0) scale(-1 1)' : undefined}>
          <TrenchToMudHill mud={bgColor} metal={fgColor} />
        </g>
      </svg>
    );
  }
  const trench = TRENCHES[iconType];
  if (!trench) return null;
  return (
    <svg viewBox="0 0 100 100">
      <MudStones />
      {trench.walkway && <Walkway areas={trench.walkway} metal={fgColor} />}
      {trench.metal && <MetalFloor areas={trench.metal} metal={fgColor} />}
      {trench.rails?.map(points => <MetalHandrail key={points.join(' ')} points={points} />)}
    </svg>
  );
};
