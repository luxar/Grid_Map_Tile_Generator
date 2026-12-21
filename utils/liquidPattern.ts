/**
 * Patterns drawn on water and lava. They always look upright: a turned tile gets the pattern worked out
 * for the shape its liquid has on the map, so the waves stay level and go on across tile borders.
 */

/** A rectangle x0, y0, x1, y1 on the 100×100 tile. */
export type Rect = [number, number, number, number];
/** Whether a point of the tile is liquid. */
export type Inside = (x: number, y: number) => boolean;

export const inRects = (rects: Rect[]): Inside => (x, y) =>
  rects.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);

/** The same liquid as seen on the map when the tile is turned clockwise by a multiple of 90°. */
export const uprightInside = (inside: Inside, rotation: number): Inside => {
  switch (((rotation % 360) + 360) % 360) {
    case 90: return (x, y) => inside(y, 100 - x);
    case 180: return (x, y) => inside(100 - x, 100 - y);
    case 270: return (x, y) => inside(100 - y, x);
    default: return inside;
  }
};

/**
 * Stretches of a pattern row at height y, with room above and below (`margin`) and at the sides
 * (`inset`). A stretch that touches the tile edge reaches it, so the pattern goes on in the next tile.
 */
export const spansAt = (inside: Inside, y: number, margin: number, inset: number): [number, number][] => {
  const spans: [number, number][] = [];
  let start: number | null = null;
  for (let x = 0; x <= 101; x++) {
    const free = x <= 100 && inside(x, y - margin) && inside(x, y) && inside(x, y + margin);
    if (free && start === null) start = x;
    if (!free && start !== null) {
      const end = x - 1;
      const from = start === 0 ? 0 : start + inset;
      const to = end === 100 ? 100 : end - inset;
      if (to > from) spans.push([from, to]);
      start = null;
    }
  }
  return spans;
};

interface WaveStyle {
  rows: number[];
  margin: number;
  inset: number;
  /** Width and height of half a wave. */
  step: number;
  height: number;
}
const rowsEvery = (gap: number) => Array.from({ length: Math.round(100 / gap) }, (_, i) => (i + 0.5) * gap);
const WAVES: WaveStyle = { rows: rowsEvery(100 / 6), margin: 5, inset: 4, step: 10, height: 4 };
export const SMALL_WAVES: WaveStyle = { rows: rowsEvery(12.5), margin: 2.5, inset: 2, step: 5, height: 4 };

const round = (n: number) => Math.round(n * 100) / 100;

/** Rows of waves. Rows that reach a tile edge follow a common beat, so they join across tiles. */
export const waveLines = (inside: Inside, { rows, margin, inset, step, height }: WaveStyle = WAVES): string => {
  let d = '';
  for (const y of rows) {
    for (const [from, to] of spansAt(inside, y, margin, inset)) {
      const joins = from === 0 || to === 100;
      const first = joins ? Math.ceil(from / step) : 0;
      const count = joins ? Math.floor(to / step) - first : Math.floor((to - from) / step);
      if (count < 1) continue;
      const start = joins ? first * step : from + (to - from - count * step) / 2;
      d += `M${round(start)} ${round(y)}`;
      for (let i = 0; i < count; i++) d += ` q${step / 2} ${(first + i) % 2 ? height : -height} ${step} 0`;
    }
  }
  return d;
};

// Peaks: 10 wide and 6 high, 25 apart, every other row shifted by half
const PEAK_GAP = 25;
const PEAK_ROWS = rowsEvery(PEAK_GAP);
/** Open water of the sea and the docks: rows of waves shaped like an upside-down V with curved sides. */
export const peakLines = (inside: Inside): string => {
  // A peak on the tile edge is shared with the next tile, so only its part on this tile has to be water
  const onTile = (x: number) => Math.min(100, Math.max(0, x));
  const peaks: string[] = [];
  PEAK_ROWS.forEach((y, row) => {
    for (let x = row % 2 ? 0 : PEAK_GAP / 2; x <= 100; x += PEAK_GAP) {
      const free = [x - 7, x, x + 7].every(px => inside(onTile(px), y - 5) && inside(onTile(px), y + 5));
      if (free) peaks.push(`M${x - 5} ${round(y + 3)} Q${x - 1} ${round(y + 2)} ${x} ${round(y - 3)} Q${x + 1} ${round(y + 2)} ${x + 5} ${round(y + 3)}`);
    }
  });
  return peaks.join(' ');
};

// Lava: broken, jagged glowing cracks, with a few dark crust patches between them
const CRACK_ROWS = [10, 35, 65, 90];
const CRACK_JAG = [0, -3, 2, -1, 3, -2];
export const crackLines = (inside: Inside): string => {
  let d = '';
  for (const y of CRACK_ROWS) {
    for (const [start, end] of spansAt(inside, y, 5, 4)) {
      // A point every 6 units, offset up or down; every fifth step is a gap, so the crack is broken
      for (let x = start, i = 0; x <= end; x += 6, i++) {
        const py = y + CRACK_JAG[(i + y) % CRACK_JAG.length];
        d += `${i === 0 || i % 5 === 0 ? 'M' : 'L'}${x} ${py} `;
      }
    }
  }
  return d.trim();
};

const CRUST_SPOTS: [number, number][] = [[38, 50], [60, 22], [62, 78], [10, 50], [90, 50]];
const CRUST_SHAPE = 'm-6 -2 l4 -4 l6 1 l3 5 l-3 4 l-7 1 z';
export const crustPatches = (inside: Inside): string =>
  CRUST_SPOTS.filter(([cx, cy]) => [[-7, -7], [7, -7], [-7, 7], [7, 7]].every(([dx, dy]) => inside(cx + dx, cy + dy)))
    .map(([cx, cy]) => `M${cx} ${cy} ${CRUST_SHAPE}`)
    .join(' ');
