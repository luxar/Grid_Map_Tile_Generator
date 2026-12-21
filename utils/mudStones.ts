/**
 * Loose stones on the mud tiles (100×100 viewBox). None reaches a tile edge, so none is cut there whatever
 * the rotation of the tiles.
 */
export type Stone = [x: number, y: number, radius: number, angle: number];

const PALE: Stone[] = [
  [13, 15, 5, 20], [31, 27, 4.4, 80], [57, 31, 4.3, 200], [40, 8, 2.8, 140], [78, 44, 3.2, 10],
  [19, 71, 4, 260], [64, 86, 3.4, 50],
];
const DARK: Stone[] = [
  [69, 12, 4, 320], [91, 24, 3, 110], [10, 45, 3.2, 170], [44, 53, 4.6, 40], [87, 70, 5, 290],
  [60, 64, 3, 230], [36, 88, 4.4, 100], [90, 93, 2.6, 0],
];
const GRIT = [
  [24, 6], [52, 18], [82, 9], [7, 30], [43, 38], [70, 26], [94, 40], [26, 46], [62, 48], [30, 62],
  [6, 60], [74, 60], [48, 74], [8, 84], [76, 78], [24, 93], [52, 95], [80, 88],
];

// Outline of a stone: distance to the centre in seven directions
const OUTLINE = [1.1, 0.9, 1.05, 0.95, 1.15, 0.85, 1];
const round = (n: number) => Math.round(n * 10) / 10;

const outline = ([x, y, radius, angle]: Stone): string => {
  const points = OUTLINE.map((k, i) => {
    const a = (angle * Math.PI) / 180 + (i * 2 * Math.PI) / OUTLINE.length;
    return [x + 1.2 * k * radius * Math.cos(a), y + 0.9 * k * radius * Math.sin(a)];
  });
  const middle = (i: number) => {
    const [x0, y0] = points[i], [x1, y1] = points[(i + 1) % points.length];
    return `${round((x0 + x1) / 2)} ${round((y0 + y1) / 2)}`;
  };
  const curves = points.map(([px, py], i) => `Q${round(px)} ${round(py)} ${middle(i)}`);
  return `M${middle(points.length - 1)} ${curves.join(' ')} Z`;
};
/** Rounded, irregular blobs: stones, and splashes of mud. */
export const outlines = (stones: Stone[]) => stones.map(outline).join(' ');

export type MudPoint = [x: number, y: number];

const contains = (area: MudPoint[], x: number, y: number): boolean =>
  area.reduce((inside, [x1, y1], i) => {
    const [x0, y0] = area[(i + area.length - 1) % area.length];
    return (y0 > y) !== (y1 > y) && x < x0 + ((y - y0) * (x1 - x0)) / (y1 - y0) ? !inside : inside;
  }, false);

export interface StonePaths {
  pale: string;
  dark: string;
  /** Shadow under each stone, a little down and to the right. */
  shadows: string;
  /** Zero-length lines, drawn as dots with a round line cap. */
  grit: string;
}

/** Stones of a tile, or only those that fit whole in an area of mud. */
export const stonePaths = (area?: MudPoint[]): StonePaths => {
  const fits = (x: number, y: number, room: number) =>
    !area || [0, 1, 2, 3, 4, 5, 6, 7].every(i =>
      contains(area, x + room * Math.cos((i * Math.PI) / 4), y + room * Math.sin((i * Math.PI) / 4)));
  const whole = ([x, y, radius]: Stone) => fits(x, y, radius * 1.4 + 1);
  const pale = PALE.filter(whole), dark = DARK.filter(whole);
  return {
    pale: outlines(pale),
    dark: outlines(dark),
    shadows: outlines([...pale, ...dark].map(([x, y, r, a]): Stone => [x + 0.9, y + 1.2, r, a])),
    grit: GRIT.filter(([x, y]) => fits(x, y, 2)).map(([x, y]) => `M${x} ${y} h0`).join(' '),
  };
};

export const ALL_STONES = stonePaths();

/** Smooth line through a list of control points, and the same line as points. It starts and ends on the first and last. */
export const smoothLine = (controls: MudPoint[]): { path: string; points: MudPoint[] } => {
  const last = controls.length - 1;
  const middle = ([x0, y0]: MudPoint, [x1, y1]: MudPoint): MudPoint => [(x0 + x1) / 2, (y0 + y1) / 2];
  let from = controls[0], path = `M${from.join(' ')}`;
  const points = [from];
  for (let i = 1; i < last; i++) {
    const control = controls[i];
    const to = i === last - 1 ? controls[last] : middle(control, controls[i + 1]);
    path += ` Q${control.join(' ')} ${to.join(' ')}`;
    points.push(middle(middle(from, control), middle(control, to)), to);
    from = to;
  }
  return { path, points };
};
