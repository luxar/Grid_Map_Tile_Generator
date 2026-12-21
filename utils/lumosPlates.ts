/**
 * The basic plates of Lumos' Concretium Fields (6xSP is left out: it is plate 6 with manholes). A plate is divided into 6 × 6 squares, and the letters of its
 * name are the width of its road: A one square, B two, C three, D four. The artwork and the fit rules of the
 * checker both come from this table. Everything is at rotation 0.
 */
export type PlateShape =
  /** Pavement in the top left corner, w × h squares (bottom left when rev), with road on the other two sides. */
  | { kind: 'corner'; w: number; h: number; rev?: boolean }
  /** Road along the top, this many squares deep. With 0 the kerb is at the edge of the plate. */
  | { kind: 'strip'; road: number }
  /** Road in the top left corner, this many squares wide and deep, with pavement around it. */
  | { kind: 'inner'; road: number }
  /** Pavement with a kerb on its four edges. */
  | { kind: 'ring' }
  | { kind: 'paved' }
  | { kind: 'road' }
  /** Smooth floor with a finer grid (plates 8 and 9). */
  | { kind: 'floor' };

/** Something on top of a plate, at x, y (its centre, in hundredths of the plate). */
export interface PlateDetail {
  type: 'bolt' | 'manhole' | 'vent' | 'plinth' | 'grate' | 'broken' | 'bracket' | 'pit';
  x: number;
  y: number;
  green?: boolean;
  /** Turn in degrees; for broken kerbs, of the loose slab. */
  turn?: number;
  /** Length along the kerb of a grate or of the gap of a broken kerb. */
  length?: number;
  /** Where the loose slab of a broken kerb lies, from the gap. */
  slab?: [dx: number, dy: number];
}

export interface Plate {
  shape: PlateShape;
  details?: PlateDetail[];
}

const corner = (w: number, h: number, rev = false): PlateShape => ({ kind: 'corner', w, h, rev });
const bolt = (x: number, y: number): PlateDetail => ({ type: 'bolt', x, y });
const manhole = (x: number, y: number, green = false): PlateDetail => ({ type: 'manhole', x, y, green });

/** By tile id without its "lumos_plate_" prefix. */
export const LUMOS_PLATES: Record<string, Plate> = {
  '1_aa': { shape: corner(5, 5), details: [manhole(41, 42)] },
  '1_bb': { shape: corner(4, 4), details: [{ type: 'vent', x: 25, y: 44, green: true }] },
  '1_cc': { shape: corner(3, 3), details: [bolt(83.3, 83.3)] },
  '2_ba': { shape: corner(5, 4), details: [{ type: 'vent', x: 41, y: 46, green: true }] },
  '2_ba_rev': { shape: corner(5, 4, true), details: [{ type: 'broken', x: 25, y: 37.6, length: 16, turn: -24, slab: [0, 5.5] }] },
  '3_ba': { shape: corner(4, 3) },
  '3_ba_rev': { shape: corner(4, 3, true) },
  '3_ca': { shape: corner(5, 3), details: [bolt(16.7, 83.3)] },
  '3_ca_rev': {
    shape: corner(5, 3, true),
    details: [
      bolt(83.3, 16.7),
      { type: 'broken', x: 25, y: 54.2, length: 16, turn: 16, slab: [-3, 4] },
      { type: 'broken', x: 42, y: 54.2, length: 16, turn: -24, slab: [4, 6] },
    ],
  },
  '4_da': { shape: corner(5, 2), details: [bolt(16.7, 66.7)] },
  '4_da_rev': { shape: corner(5, 2, true), details: [bolt(83.3, 33.3), { type: 'grate', x: 61.5, y: 70.9, length: 22, green: true }] },
  '4_db': { shape: corner(4, 2) },
  '4_db_rev': { shape: corner(4, 2, true), details: [bolt(66.7, 33.3)] },
  '4_dc': { shape: corner(3, 2) },
  '4_dc_rev': { shape: corner(3, 2, true), details: [bolt(16.7, 33.3)] },
  '5_aa': { shape: { kind: 'inner', road: 1 }, details: [manhole(41, 42, true)] },
  '5_bb': { shape: { kind: 'inner', road: 2 }, details: [manhole(58, 58, true)] },
  '5_cc': { shape: { kind: 'inner', road: 3 }, details: [bolt(16.7, 16.7), manhole(75, 75, true)] },
  '5_dd': {
    shape: { kind: 'inner', road: 4 },
    details: [bolt(33.3, 33.3), { type: 'broken', x: 25, y: 70.9, length: 16, turn: 22, slab: [-5, 6.5] }],
  },
  '6': { shape: { kind: 'paved' } },
  '6_a': { shape: { kind: 'strip', road: 1 } },
  '6_b': { shape: { kind: 'strip', road: 2 } },
  '6_c': { shape: { kind: 'strip', road: 3 }, details: [bolt(16.7, 16.7)] },
  '6_d': { shape: { kind: 'strip', road: 4 }, details: [bolt(83.3, 33.3)] },
  '6x1': { shape: { kind: 'strip', road: 0 } },
  '6x2': { shape: corner(6, 6), details: [{ type: 'vent', x: 78, y: 41, turn: 90 }, { type: 'vent', x: 41, y: 78 }] },
  '6x4': {
    shape: { kind: 'ring' },
    details: [{ type: 'plinth', x: 50, y: 50 }, { type: 'broken', x: 4.2, y: 58, length: 16, turn: 105, slab: [5, 2] }],
  },
  '7': { shape: { kind: 'road' }, details: [bolt(16.7, 16.7), bolt(83.3, 16.7), bolt(16.7, 83.3), bolt(83.3, 83.3)] },
  '8': { shape: { kind: 'floor' }, details: [{ type: 'bracket', x: 75.5, y: 35.5, green: true }, { type: 'bracket', x: 46, y: 80 }] },
  '9': { shape: { kind: 'floor' }, details: [{ type: 'pit', x: 50, y: 50 }] },
};

const line = (letters: [letter: string, count: number][]) => letters.map(([letter, count]) => letter.repeat(count)).join('');

/**
 * What each side shows, one letter for each of its six squares (see tileFit.ts): P pavement, R road, and K a
 * kerb along the edge of the plate, which needs a road in front.
 */
export const plateSides = (shape: PlateShape): [top: string, right: string, bottom: string, left: string] => {
  const paved = 'PPPPPP', road = 'RRRRRR', kerb = 'KKKKKK';
  switch (shape.kind) {
    case 'corner': {
      const { w, h, rev } = shape;
      const across = line([['P', w], ['R', 6 - w]]);
      const right = w === 6 ? kerb : road, far = h === 6 ? kerb : road;
      return rev
        ? [far, right, across, line([['R', 6 - h], ['P', h]])]
        : [across, right, far, line([['P', h], ['R', 6 - h]])];
    }
    case 'strip': {
      const side = line([['R', shape.road], ['P', 6 - shape.road]]);
      return [shape.road === 0 ? kerb : road, side, paved, side];
    }
    case 'inner': {
      const side = line([['R', shape.road], ['P', 6 - shape.road]]);
      return [side, paved, paved, side];
    }
    case 'ring':
      return [kerb, kerb, kerb, kerb];
    case 'road':
      return [road, road, road, road];
    case 'paved':
    case 'floor':
      return [paved, paved, paved, paved];
  }
};
