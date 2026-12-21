import { TILE_MAP } from '../constants';
import { CellData, DiagonalCut, GridState } from '../types';
import { LUMOS_PLATES, plateSides } from './lumosPlates';

/**
 * Fit rules for the checker: what each side of a tile shows, so that the sides that touch can be compared.
 *
 * A side is a few letters, one for each stretch of it, such as PRP: pavement, road, pavement. Sides are read
 * from left to right (top, bottom) or from top to bottom (left, right), at rotation 0. Two touching sides fit
 * when they are the same, so the corners of the roads have to meet too. A side that fits several others lists
 * them all, separated by "|". An empty side (the missing half of a 45° tile) fits anything.
 *
 * P pavement, ground or any closed side; G sidewalk, for sides that need one; R road; W open water; C water channel; F open lava; V lava channel;
 * T trench walkway; M metal floor, which counts as sidewalk; H high mud (High Mud and the trenches); L low mud (Mud); S mud slope;
 * K kerb along the edge of the tile, which needs a road in front.
 */
type Sides = [top: string, right: string, bottom: string, left: string];

interface FitRule {
  /** Only tiles of the same system are compared. */
  system: 'fabricators' | 'civitas' | 'dragons' | 'lumos';
  sides: Sides;
}

// Fabricator's Lair. The roads, channels and narrow trenches have the same shapes, with different openings
const shapes = (open: string, closed: string) => ({
  i: [open, closed, open, closed],
  l: [open, open, closed, closed],
  t: [open, open, open, closed],
  x: [open, open, open, open],
  end: [closed, closed, open, closed],
} satisfies Record<string, Sides>);

const GROUND = 'PPP';
const SIDEWALK = 'GGG';
const all = (side: string): Sides => [side, side, side, side];
const road = shapes('PRP', GROUND);

// Water or lava: the channels, the docks (three quarters of ground, one of liquid) and the open liquid
const liquid = (prefix: '' | 'lava_', open: string, channel: string): Record<string, Sides> => {
  const lane = `P${channel}P`, full = open.repeat(3);
  const after = `PP${open}`, before = `${open}PP`; // side of a dock, with the liquid at its end or start
  const { i, l, t, x, end } = shapes(lane, GROUND);
  return {
    [`${prefix}channel_i`]: i,
    [`${prefix}channel_l`]: l,
    [`${prefix}channel_t`]: t,
    [`${prefix}channel_x`]: x,
    [`${prefix}channel_end`]: end,
    [`${prefix}channel_footbridge`]: [GROUND, lane, GROUND, lane],
    // The outside of the bend is rounded, with sidewalk around it. See also LONG_L
    [`${prefix}channel_long_l`]: [lane, lane, SIDEWALK, SIDEWALK],
    [`${prefix}channel_long_l_aux_1`]: i,
    [`${prefix}channel_long_l_aux_2`]: all(GROUND),
    [`${prefix}dock_i`]: [after, full, after, GROUND],
    [`${prefix}dock_l_int`]: [GROUND, after, after, GROUND],
    [`${prefix}dock_l_ext`]: [full, before, before, full],
    // The mouth of the inlet faces open liquid or another inlet
    [`${prefix}dock_u`]: [`P${open}P|${full}`, GROUND, GROUND, GROUND],
    [`${prefix}dock_2_channel`]: [after, full, after, lane],
  };
};

// Mud with a metal floor, on the high mud of the trenches or on low mud
const mudFloors = (prefix: string, mud: 'H' | 'L'): Record<string, Sides> => ({
  [`${prefix}_half`]: [`${mud}M`, 'MM', `${mud}M`, mud + mud],
  [`${prefix}_quarter`]: [`${mud}M`, 'MM', 'MM', `${mud}M`],
  [`${prefix}_3quarter`]: [mud + mud, `${mud}M`, `${mud}M`, mud + mud],
});
const trench = shapes('HTH', 'HH');

const FABRICATORS: Record<string, Sides> = {
  ground: all(`${GROUND}|${SIDEWALK}`),
  ground_45: all(`${GROUND}|${SIDEWALK}`),
  greenery: all(GROUND),
  metal: all('MM'),
  industrial: all(GROUND),
  concrete: all(GROUND),

  road_i: road.i,
  road_l: road.l,
  road_t: road.t,
  road_x: road.x,
  road_end: road.end,
  bridge_start: ['', GROUND, 'PRP', GROUND], // the light end, up on the bridge, is not checked
  uphill: road.i,
  road_i_45_a: road.i,
  road_i_45_b: road.i,
  road_l_45: road.l,
  road_x_45: road.x,
  industry_road_i: road.i,
  industry_road_c: road.l,
  industry_road_t: road.t,
  industry_road_x: road.x,
  industry_road_end: road.end,

  sea: all('WWW'),
  ...liquid('', 'W', 'C'),
  channel_i_45_a: shapes('PCP', GROUND).i,
  channel_i_45_b: shapes('PCP', GROUND).i,
  lava: all('FFF'),
  ...liquid('lava_', 'F', 'V'),

  trench_i: trench.i,
  trench_l: trench.l,
  trench_t: trench.t,
  trench_x: trench.x,
  trench_end: trench.end,
  ...mudFloors('trench', 'H'),
  trench_half_start: ['HM', 'MM', 'HM', 'HTH'],
  trench_3quarter_start: ['HTH', 'HM', 'HM', 'HH'],
  trench_3quarter_start_inv: ['HTH', 'HH', 'MH', 'HM'],
  trench_to_mud_hill: ['HM', 'ML', 'HSL', 'HH'],
  trench_to_mud_hill_inv: ['MH', 'HH', 'LSH', 'ML'],

  mud: all('LL'),
  high_mud: all('HH'),
  ...mudFloors('mud', 'L'),
  mud_hill_i: ['LSH', 'HH', 'LSH', 'LL'],
  mud_hill_l: ['LSH', 'HH', 'HH', 'LSH'],
  mud_hill_l_b: ['HSL', 'LL', 'LL', 'HSL'],
};

// Civitas: a road through the middle of the side
const ROAD = 'PRP', PLAIN = 'PPP';
const CIVITAS: Record<string, Sides> = {
  civitas_tile_i: [ROAD, PLAIN, ROAD, PLAIN],
  civitas_tile_t: [ROAD, ROAD, ROAD, PLAIN],
  civitas_tile_x: [ROAD, ROAD, ROAD, ROAD],
  civitas_sunken_plaza: [PLAIN, PLAIN, PLAIN, PLAIN],
};

// The Dragon's Rest: half a street along a side, so a whole side, or only one end of it, is road
const DRAGONS: Record<string, Sides> = {
  dragons_corner: ['RPP', 'PPR', 'RRR', 'RRR'],
  dragons_corner_rev: ['PPP', 'PPP', 'RPP', 'PPR'],
  dragons_corner_square: ['RRR', 'RRR', 'RRR', 'RRR'],
  dragons_foundation: ['PPP', 'PPP', 'PPP', 'PPP'],
  dragons_straight: ['RPP', 'PPP', 'RPP', 'RRR'],
  dragons_water_end: ['RRR', 'RRR', 'RWR', 'RRR'],
  dragons_water_middle: ['RWR', 'RRR', 'RWR', 'RRR'],
  dragons_water_bridge: ['RWR', 'RRR', 'RWR', 'RRR'],
};

/** Keeps the two sides next to the right-angle corner of a 45° tile (see DiagonalCut). */
const half = ([top, right, bottom, left]: Sides, cut: DiagonalCut): Sides => ({
  a: [top, right, '', ''],
  b: ['', '', bottom, left],
  c: [top, '', '', left],
  d: ['', right, bottom, ''],
} satisfies Record<string, Sides>)[cut];

const DRAGONS_45: Record<string, Sides> = {
  dragons_45_foundation: half(DRAGONS.dragons_foundation, 'a'),
  dragons_45_corner_a: half(DRAGONS.dragons_corner, 'a'),
  dragons_45_corner_b: half(DRAGONS.dragons_corner, 'b'),
  dragons_45_corner_rev_b: half(DRAGONS.dragons_corner_rev, 'b'),
  dragons_45_straight_a: half(DRAGONS.dragons_straight, 'a'),
  dragons_45_straight_b: half(DRAGONS.dragons_straight, 'b'),
  dragons_45_straight_c: half(DRAGONS.dragons_straight, 'c'),
  dragons_45_straight_d: half(DRAGONS.dragons_straight, 'd'),
  dragons_45_water_middle_a: half(DRAGONS.dragons_water_middle, 'a'),
  dragons_45_water_middle_c: half(DRAGONS.dragons_water_middle, 'c'),
};

const rulesOf = (system: FitRule['system'], tiles: Record<string, Sides>): [string, FitRule][] =>
  Object.entries(tiles).map(([id, sides]) => {
    const cut = TILE_MAP[id]?.cut;
    return [id, { system, sides: cut ? half(sides, cut) : sides }];
  });

/** Tiles the checker knows. The others are never marked. */
export const FIT_RULES: Record<string, FitRule | undefined> = Object.fromEntries([
  ...rulesOf('fabricators', FABRICATORS),
  ...rulesOf('civitas', CIVITAS),
  ...rulesOf('dragons', { ...DRAGONS, ...DRAGONS_45 }),
  ...rulesOf('lumos', Object.fromEntries(
    Object.entries(LUMOS_PLATES).map(([name, { shape }]) => [`lumos_plate_${name}`, plateSides(shape)])
  )),
]);

/** Points compared along a side: they divide evenly into sides of two, three and six letters. */
const POINTS = [0, 1, 2, 3, 4, 5];

/** Metal counts as sidewalk: it fits other metal, sidewalk and any closed side. */
const metalFits = (a: string, b: string) => a === 'M' && (b === 'P' || b === 'G');

/** A kerb at the edge of the tile fits a road, not the kerb or the pavement of the next tile. */
const kerbFits = (a: string, b: string) => a === 'K' && b === 'R';

/** Whether two sides match all along. */
const matches = (a: string, b: string) => POINTS.every(i => {
  const mine = a[Math.floor(i * a.length / 6)], theirs = b[Math.floor(i * b.length / 6)];
  return (mine === theirs && mine !== 'K') || metalFits(mine, theirs) || metalFits(theirs, mine)
    || kerbFits(mine, theirs) || kerbFits(theirs, mine);
});

const fits = (a: string, b: string) => a.split('|').some(side => b.split('|').some(other => matches(side, other)));

/** Quarter turns clockwise, from 0 to 3. */
const turnsOf = (rotation: number) => ((Math.round(rotation / 90) % 4) + 4) % 4;

const reversed = (side: string) => side.split('').reverse().join('');

/** Sides of a tile after turning it clockwise by a multiple of 90 degrees. */
export const turnSides = (sides: Sides, rotation: number): Sides => {
  const turns = turnsOf(rotation);
  let [top, right, bottom, left] = sides;
  for (let i = 0; i < turns; i++) {
    [top, right, bottom, left] = [reversed(left), top, reversed(right), bottom];
  }
  return [top, right, bottom, left];
};

export interface Misfit {
  row: number;
  col: number;
  /** The joint is on this side of the cell; the other cell is the next one to the right or below. */
  side: 'right' | 'bottom';
}

/** Cell of a Long L whose four cells are not together. */
export interface Incomplete {
  row: number;
  col: number;
}

export interface FitReport {
  /** Joints between two tiles with rules. */
  checked: number;
  misfits: Misfit[];
  incomplete: Incomplete[];
}

// The Long L channels fill two by two cells. At rotation 0, from the bend at the bottom left: Aux 1 above it,
// Aux 1 turned to its right, and Aux 2 in the corner that is left. Rotations are relative to the bend; an
// Aux 1 looks the same half a turn round.
const LONG_L = /^(?:lava_)?channel_long_l/;
const STEPS = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // up, right, down, left

const findIncomplete = (grid: GridState): Incomplete[] => {
  const complete = new Set<string>();
  grid.forEach((line, row) => line.forEach((bend, col) => {
    if (!/channel_long_l$/.test(bend.tileId)) return;
    const turns = turnsOf(bend.rotation);
    const [upRow, upCol] = STEPS[turns], [sideRow, sideCol] = STEPS[(turns + 1) % 4];
    const isAux = (r: number, c: number, aux: string, turn: number, every: number) => {
      const cell = grid[r]?.[c];
      return cell?.tileId === `${bend.tileId}_${aux}` && (cell.height || 0) === (bend.height || 0)
        && (turnsOf(cell.rotation) - turns - turn + 8) % every === 0;
    };
    if (
      isAux(row + upRow, col + upCol, 'aux_1', 0, 2) &&
      isAux(row + sideRow, col + sideCol, 'aux_1', 1, 2) &&
      isAux(row + upRow + sideRow, col + upCol + sideCol, 'aux_2', 3, 4)
    ) {
      for (const [r, c] of [[0, 0], [upRow, upCol], [sideRow, sideCol], [upRow + sideRow, upCol + sideCol]]) {
        complete.add(`${row + r},${col + c}`);
      }
    }
  }));
  return grid.flatMap((line, row) => line.flatMap(({ tileId }, col) =>
    LONG_L.test(tileId) && !complete.has(`${row},${col}`) ? [{ row, col }] : []));
};

/**
 * Checks every joint between neighbouring cells. Cells on different levels do not touch, so they are not
 * compared, and neither are empty cells or tiles of different systems.
 */
export const checkFit = (grid: GridState): FitReport => {
  const sidesAt = (cell: CellData | undefined) => {
    const rule = cell && FIT_RULES[cell.tileId];
    return rule ? { system: rule.system, level: cell.height || 0, sides: turnSides(rule.sides, cell.rotation) } : null;
  };
  const cells = grid.map(row => row.map(sidesAt));
  const report: FitReport = { checked: 0, misfits: [], incomplete: findIncomplete(grid) };
  cells.forEach((line, row) => line.forEach((cell, col) => {
    if (!cell) return;
    const compare = (other: typeof cell | null | undefined, mine: number, theirs: number, side: Misfit['side']) => {
      if (!other || other.system !== cell.system || other.level !== cell.level) return;
      if (!cell.sides[mine] || !other.sides[theirs]) return;
      report.checked++;
      if (!fits(cell.sides[mine], other.sides[theirs])) report.misfits.push({ row, col, side });
    };
    compare(line[col + 1], 1, 3, 'right');
    compare(cells[row + 1]?.[col], 2, 0, 'bottom');
  }));
  return report;
};
