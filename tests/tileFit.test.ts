import { describe, expect, it } from 'vitest';
import { TILES } from '../constants';
import { CellData } from '../types';
import { LUMOS_PLATES } from '../utils/lumosPlates';
import { checkFit, FIT_RULES, turnSides } from '../utils/tileFit';

const c = (tileId: string, rotation = 0, height = 0): CellData => ({ tileId: tileId, rotation, height });
const misfits = (...grid: CellData[][]) => checkFit(grid).misfits;

describe('fit rules', () => {
  it('cover every tile but the ones that are never checked, and only existing tiles', () => {
    const unchecked = ['none', 'tile_riser', 'dirt', 'industry'];
    const expected = TILES.map(t => t.id).filter(id => !unchecked.includes(id));
    expect(Object.keys(FIT_RULES).sort()).toEqual(expected.sort());
  });

  it('turn clockwise with the tile', () => {
    // The Dragon's Rest Straight has its road on the left: at 90 degrees it is on top
    expect(turnSides(['RPP', 'PPP', 'RPP', 'RRR'], 90)).toEqual(['RRR', 'RPP', 'PPP', 'RPP']);
    expect(turnSides(['1ab', '2cd', '3ef', '4gh'], 360)).toEqual(['1ab', '2cd', '3ef', '4gh']);
  });
});

describe('checkFit: Civitas', () => {
  it('needs a road to go on in the next tile', () => {
    expect(misfits([c('civitas_tile_x'), c('civitas_tile_i', 90)])).toEqual([]);
    expect(misfits([c('civitas_tile_x'), c('civitas_tile_i')])).toEqual([{ row: 0, col: 0, side: 'right' }]);
    expect(misfits([c('civitas_tile_i')], [c('civitas_sunken_plaza')])).toEqual([{ row: 0, col: 0, side: 'bottom' }]);
  });

  it('accepts two sides without a road', () => {
    expect(misfits([c('civitas_tile_i'), c('civitas_sunken_plaza')])).toEqual([]);
  });
});

describe('checkFit: Lumos', () => {
  const p = (name: string, rotation = 0) => c(`lumos_plate_${name}`, rotation);

  it('knows every plate, by the name of its artwork', () => {
    const plates = TILES.filter(t => t.id.startsWith('lumos_plate_'));
    expect(plates.map(t => t.id).sort()).toEqual(Object.keys(LUMOS_PLATES).map(name => `lumos_plate_${name}`).sort());
    for (const t of plates) expect(t.iconType).toBe(t.id.replace('plate_', ''));
  });

  it('needs roads of the same width, on the same side', () => {
    expect(misfits([p('6_b'), p('6_b')])).toEqual([]);
    expect(misfits([p('6_b'), p('6_c')])).toHaveLength(1);
    expect(misfits([p('6_a'), p('6_a', 180)])).toHaveLength(1);
    expect(misfits([p('6_b', 180), p('2_ba')])).toEqual([]); // pavement 4 squares, road 2
    expect(misfits([p('6_b'), p('2_ba_rev')])).toEqual([]);
    expect(misfits([p('6_c'), p('5_cc')])).toEqual([]);
    expect(misfits([p('5_dd'), p('6')], [p('6'), p('6')])).toEqual([]);
  });

  it('needs a road in front of a kerb at the edge of a plate', () => {
    expect(misfits([p('7')], [p('6x1')])).toEqual([]);
    expect(misfits([p('6')], [p('6x1')])).toHaveLength(1);
    expect(misfits([p('6x4'), p('6x4')])).toHaveLength(1);
    expect(misfits([p('6x2'), p('7')])).toEqual([]);
  });
});

describe('checkFit: The Dragon\'s Rest', () => {
  it('needs the two halves of a street to touch', () => {
    expect(misfits([c('dragons_straight', 180), c('dragons_straight')])).toEqual([]);
    expect(misfits([c('dragons_foundation'), c('dragons_straight')])).toHaveLength(1);
  });

  it('needs the road at the corners to meet', () => {
    expect(misfits([c('dragons_straight')], [c('dragons_corner')])).toEqual([]);
    expect(misfits([c('dragons_straight')], [c('dragons_straight', 180)])).toHaveLength(1);
  });

  it('ignores the missing half of a 45° tile', () => {
    // 45° Corner A keeps its top and right sides
    expect(misfits([c('dragons_corner_square'), c('dragons_45_corner_a')])).toEqual([]);
    expect(misfits([c('dragons_45_corner_a'), c('dragons_corner_square')])).toHaveLength(1);
  });
});

describe('checkFit: Fabricators', () => {
  // [left tile, right tile] pairs, each written as id or id@rotation
  const parse = (text: string) => {
    const [id, rotation = '0'] = text.split('@');
    return c(id, Number(rotation));
  };
  const joins = (pair: string) => {
    const [left, right] = pair.split(' ');
    const report = checkFit([[parse(left), parse(right)]]);
    expect(report.checked, pair).toBe(1);
    return report.misfits.length === 0;
  };

  it.each([
    'road_i@90 road_x', 'road_x industry_road_i@90', 'road_end@270 bridge_start@90', 'road_i ground', 'uphill channel_i',
    'channel_x channel_footbridge', 'channel_i@90 dock_2_channel', 'lava_channel_x lava_dock_2_channel',
    'channel_long_l channel_long_l_aux_1@90',
    'ground channel_long_l', 'channel_long_l@180 ground',
    'sea sea', 'dock_i sea', 'dock_u@90 sea', 'dock_u@90 dock_u@270', 'dock_l_int dock_i@90', 'ground dock_i',
    'dock_i@270 dock_l_ext@90', 'lava_dock_i lava', 'concrete lava_dock_l_int',
    'trench_x trench_i@90', 'trench_i trench_half', 'trench_i high_mud', 'trench_half trench_half_start@180',
    'trench_x trench_half_start', 'trench_quarter trench_half@180',
    'trench_to_mud_hill mud_half@270', 'trench_to_mud_hill trench_to_mud_hill_inv',
    'mud mud_hill_i', 'mud_hill_i high_mud', 'mud_hill_l high_mud', 'mud_hill_l_b mud',
    'ground_45 road_i', 'road_x_45 road_x',
    // Metal counts as sidewalk
    'metal ground', 'metal metal', 'metal concrete', 'metal road_i', 'metal channel_long_l', 'metal dock_i',
    'trench_half metal', 'trench_half ground', 'mud_half ground', 'mud_half metal', 'mud_half road_i', 'trench_half channel_long_l',
  ])('fits: %s', pair => expect(joins(pair)).toBe(true));

  it.each([
    'road_x ground', 'road_x channel_x', 'road_x road_i', 'channel_x lava_channel_x', 'channel_x sea', 'lava_channel_x lava',
    'sea ground', 'sea lava', 'sea dock_i', 'lava lava_dock_i', 'dock_u@90 ground', 'dock_i lava_dock_i@180',
    'dock_l_int dock_i@270', 'trench_x high_mud', 'trench_x road_x', 'trench_half@90 mud_half@90',
    'metal road_x', 'metal channel_x', 'metal sea', 'metal lava', 'metal mud', 'metal high_mud', 'metal trench_x',
    'mud_half road_x', 'trench_quarter sea', 'trench_half mud', 'trench_half@90 trench_half@270', 'trench_half@90 high_mud',
    'trench_half@90 metal', 'ground trench_half', 'trench_half@90 ground', 'trench_half@90 mud', 'trench_half@90 trench_x', 'mud_quarter@180 ground',
    'mud high_mud', 'mud ground', 'high_mud road_i', 'ground mud_half', 'mud mud_hill_l',
    'mud_hill_i@90 mud_hill_i@270', 'road_x_45 ground',
    'concrete channel_long_l', 'road_i channel_long_l', 'ground bridge_start@90',
  ])('does not fit: %s', pair => expect(joins(pair)).toBe(false));
});

describe('checkFit: Bridge Start', () => {
  it('checks its dark end but not its light one', () => {
    expect(checkFit([[c('ground')], [c('bridge_start')]])).toMatchObject({ checked: 0, misfits: [] });
    expect(misfits([c('bridge_start')], [c('ground')])).toHaveLength(1);
    expect(misfits([c('bridge_start')], [c('road_i')])).toEqual([]);
  });
});

describe('checkFit: Channel Long L', () => {
  const L = 'channel_long_l', A = 'channel_long_l_aux_1', B = 'channel_long_l_aux_2';
  const whole = [[c(A), c(B, 270)], [c(L), c(A, 90)]];
  const quarterTurn = (grid: CellData[][]) =>
    grid[0].map((_, col) => grid.map(row => row[col]).reverse().map(cell => ({ ...cell, rotation: (cell.rotation + 90) % 360 })));

  it('accepts its four cells together, at any rotation, also with lava', () => {
    let grid = whole;
    for (let i = 0; i < 4; i++, grid = quarterTurn(grid)) {
      expect(checkFit(grid)).toEqual({ checked: 4, misfits: [], incomplete: [] });
      const lava = grid.map(row => row.map(cell => ({ ...cell, tileId: `lava_${cell.tileId}` })));
      expect(checkFit(lava).incomplete).toEqual([]);
    }
  });

  it('marks its cells when one is missing or turned wrong', () => {
    expect(checkFit([[c(L)]]).incomplete).toEqual([{ row: 0, col: 0 }]);
    expect(checkFit([[c(A), c('ground')], [c(L), c(A, 90)]]).incomplete).toHaveLength(3);
    expect(checkFit([[c(A), c(B)], [c(L), c(A, 90)]]).incomplete).toHaveLength(4);
    expect(checkFit([[c(A), c(B, 270)], [c(L), c(A)]]).incomplete).toHaveLength(4);
  });
});

describe('checkFit: what is not compared', () => {
  it('skips empty cells, other tiles, other systems and other levels', () => {
    for (const other of [c('none'), c('ground'), c('dragons_foundation'), c('civitas_sunken_plaza', 0, 1)]) {
      expect(checkFit([[c('civitas_tile_x'), other]])).toEqual({ checked: 0, misfits: [], incomplete: [] });
    }
  });
});
