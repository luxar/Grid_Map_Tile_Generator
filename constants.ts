import { TileCategory, TileDefinition, TileSet } from './types';

export const DEFAULT_COLS = 15;
export const DEFAULT_ROWS = 12;

export const TILES: TileDefinition[] = [
  // Terrain
  { id: 'none', label: 'None', category: TileCategory.TERRAIN, bgColor: '#000000', fgColor: '#000000', iconType: 'solid' },
  { id: 'ground', label: 'Sidewalk', category: TileCategory.TERRAIN, bgColor: '#FAD6A5', fgColor: '#22c55e', iconType: 'solid' },
  { id: 'dirt', label: 'Dirt', category: TileCategory.TERRAIN, bgColor: '#3f2e27', fgColor: '#9ca3af', iconType: 'dirt' },
  { id: 'greenery', label: 'Greenery', category: TileCategory.TERRAIN, bgColor: '#22c55e', fgColor: '#064e3b', iconType: 'greenery' },
  { id: 'sea', label: 'Sea', category: TileCategory.TERRAIN, bgColor: '#3b82f6', fgColor: '#2563eb', iconType: 'waves' },
  { id: 'metal', label: 'Metal', category: TileCategory.TERRAIN, bgColor: '#94a3b8', fgColor: '#64748b', iconType: 'grid' },
  { id: 'industrial', label: 'Industrial', category: TileCategory.TERRAIN, bgColor: '#b87333', fgColor: '#8c5226', iconType: 'grid' },
  { id: 'tile_riser', label: 'Tile Riser', category: TileCategory.TERRAIN, bgColor: '#cbd5e1', fgColor: '#94a3b8', iconType: 'solid' },

  // Roads
  // Wide dark road band with a white dashed centre line on a dark copper base
  { id: 'road_i', label: 'Road I', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'wide_road_i' },
  { id: 'road_l', label: 'Road L', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'wide_road_l' },
  { id: 'road_t', label: 'Road T', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'wide_road_t' },
  { id: 'road_x', label: 'Road X', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'wide_road_x' },
  { id: 'road_end', label: 'Road End', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'wide_road_end' },
  { id: 'bridge_start', label: 'Bridge Start', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', iconType: 'bridge' },
  { id: 'uphill', label: 'Uphill', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#64748b', iconType: 'uphill' },

  // Channels
  { id: 'channel_i', label: 'Channel I', category: TileCategory.CHANNEL, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'wide_channel_i' },
  { id: 'channel_l', label: 'Channel L', category: TileCategory.CHANNEL, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'wide_channel_l' },
  { id: 'channel_t', label: 'Channel T', category: TileCategory.CHANNEL, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'wide_channel_t' },
  { id: 'channel_x', label: 'Channel X', category: TileCategory.CHANNEL, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'wide_channel_x' },
  { id: 'channel_end', label: 'Channel End', category: TileCategory.CHANNEL, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'wide_channel_end' },
  { id: 'channel_footbridge', label: 'Channel Footbridge', category: TileCategory.CHANNEL, bgColor: '#9c5f2b', fgColor: '#78350f', waveColor: '#2563eb', iconType: 'wide_channel_foot' },
  { id: 'channel_long_l', label: 'Channel Long L', category: TileCategory.CHANNEL, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'wide_channel_long_l' },
  { id: 'channel_long_l_aux_1', label: 'Channel Long L Aux 1', category: TileCategory.CHANNEL, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'wide_channel_i' },
  { id: 'channel_long_l_aux_2', label: 'Channel Long L Aux 2', category: TileCategory.CHANNEL, bgColor: '#FAD6A5', fgColor: '#22c55e', iconType: 'channel_long_l_aux_2' },

  // Lava Channels
  { id: 'lava_channel_i', label: 'Lava Chan. I', category: TileCategory.LAVA_CHANNEL, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'wide_channel_i' },
  { id: 'lava_channel_l', label: 'Lava Chan. L', category: TileCategory.LAVA_CHANNEL, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'wide_channel_l' },
  { id: 'lava_channel_t', label: 'Lava Chan. T', category: TileCategory.LAVA_CHANNEL, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'wide_channel_t' },
  { id: 'lava_channel_x', label: 'Lava Chan. X', category: TileCategory.LAVA_CHANNEL, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'wide_channel_x' },
  { id: 'lava_channel_end', label: 'Lava Chan. End', category: TileCategory.LAVA_CHANNEL, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'wide_channel_end' },
  { id: 'lava_channel_footbridge', label: 'Lava Footbridge', category: TileCategory.LAVA_CHANNEL, bgColor: '#9c5f2b', fgColor: '#78350f', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'wide_lava_channel_foot' },
  { id: 'lava_channel_long_l', label: 'Lava Chan. Long L', category: TileCategory.LAVA_CHANNEL, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'wide_channel_long_l' },
  { id: 'lava_channel_long_l_aux_1', label: 'Lava Chan. L Aux 1', category: TileCategory.LAVA_CHANNEL, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'wide_channel_i' },
  { id: 'lava_channel_long_l_aux_2', label: 'Lava Chan. L Aux 2', category: TileCategory.LAVA_CHANNEL, bgColor: '#FAD6A5', fgColor: '#22c55e', iconType: 'lava_channel_long_l_aux_2' },

  // Trench
  { id: 'trench_i', label: 'Trench I', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'channel_i' },
  { id: 'trench_l', label: 'Trench L', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_l' },
  { id: 'trench_t', label: 'Trench T', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'channel_t' },
  { id: 'trench_x', label: 'Trench X', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'channel_x' },
  { id: 'trench_end', label: 'Trench End', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'channel_end' },
  { id: 'trench_half', label: 'Trench Half', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_half' },
  { id: 'trench_quarter', label: 'Trench Quarter', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_quarter' },
  { id: 'trench_3quarter', label: 'Trench 3 Quarter', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_3quarter' },
  { id: 'trench_half_start', label: 'Trench Half Start', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_half_start' },
  { id: 'trench_3quarter_start', label: 'Trench 3 Q. Start', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_3quarter_start' },
  { id: 'trench_3quarter_start_inv', label: 'Trench 3 Q. Start Inv', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_3quarter_start_inv' },
  { id: 'trench_to_mud_hill', label: 'Trench to Mud Hill', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_to_mud_hill' },
  { id: 'trench_to_mud_hill_inv', label: 'Trench to Mud Hill Inv', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_to_mud_hill_inv' },

  // Mud
  { id: 'mud', label: 'Mud', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#9ca3af', iconType: 'solid' },
  { id: 'high_mud', label: 'High Mud', category: TileCategory.MUD, bgColor: '#7d5b4a', fgColor: '#9ca3af', iconType: 'solid' },
  { id: 'mud_half', label: 'Mud Half', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#94a3b8', iconType: 'mud_half' },
  { id: 'mud_quarter', label: 'Mud Quarter', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#94a3b8', iconType: 'mud_quarter' },
  { id: 'mud_3quarter', label: 'Mud 3 Quarter', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#94a3b8', iconType: 'mud_3quarter' },
  { id: 'mud_hill_i', label: 'Mud Hill I', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#9ca3af', iconType: 'mud_hill_i' },
  { id: 'mud_hill_l', label: 'Mud Hill L A', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#9ca3af', iconType: 'mud_hill_l' },
  { id: 'mud_hill_l_b', label: 'Mud Hill L B', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#9ca3af', iconType: 'mud_hill_l_b' },

  // Docks
  { id: 'dock_l_ext', label: 'Dock L Ext', category: TileCategory.DOCK, bgColor: '#9c5f2b', fgColor: '#0ea5e9', iconType: 'dock_l_ext' },
  { id: 'dock_l_int', label: 'Dock L Int', category: TileCategory.DOCK, bgColor: '#9c5f2b', fgColor: '#0ea5e9', iconType: 'dock_l_int' },
  { id: 'dock_i', label: 'Dock I', category: TileCategory.DOCK, bgColor: '#9c5f2b', fgColor: '#0ea5e9', iconType: 'dock_i' },
  { id: 'dock_u', label: 'Dock U', category: TileCategory.DOCK, bgColor: '#9c5f2b', fgColor: '#0ea5e9', iconType: 'dock_u' },
  { id: 'dock_2_channel', label: 'Dock 2 Channel', category: TileCategory.DOCK, bgColor: '#9c5f2b', fgColor: '#0ea5e9', iconType: 'dock_2_channel' },

  // Industry
  { id: 'industry', label: 'Industry', category: TileCategory.INDUSTRY, bgColor: '#b45309', fgColor: '#fef3c7', iconType: 'factory' },
  { id: 'industry_road_i', label: 'Ind. Road I', category: TileCategory.INDUSTRY, bgColor: '#b45309', fgColor: '#334155', iconType: 'wide_ind_road_i' },
  // Shown as "L"; the id keeps its old "c" because saved maps and share links reference it
  { id: 'industry_road_c', label: 'Ind. Road L', category: TileCategory.INDUSTRY, bgColor: '#b45309', fgColor: '#334155', iconType: 'wide_ind_road_l' },
  { id: 'industry_road_t', label: 'Ind. Road T', category: TileCategory.INDUSTRY, bgColor: '#b45309', fgColor: '#334155', iconType: 'wide_ind_road_t' },
  { id: 'industry_road_x', label: 'Ind. Road X', category: TileCategory.INDUSTRY, bgColor: '#b45309', fgColor: '#334155', iconType: 'wide_ind_road_x' },
  { id: 'industry_road_end', label: 'Ind. Road End', category: TileCategory.INDUSTRY, bgColor: '#b45309', fgColor: '#334155', iconType: 'wide_ind_road_end' },

  // Civitas: Tiles (a central road with solid edge lines, on the pavement colour of The Dragon's Rest)
  { id: 'civitas_tile_i', label: 'Tile I', category: TileCategory.CIVITAS_TILES, bgColor: '#e7dcd3', fgColor: '#334155', lineColor: '#e0a020', iconType: 'civitas_road_i' },
  { id: 'civitas_tile_t', label: 'Tile T', category: TileCategory.CIVITAS_TILES, bgColor: '#e7dcd3', fgColor: '#334155', lineColor: '#e0a020', iconType: 'civitas_road_t' },
  { id: 'civitas_tile_x', label: 'Tile X', category: TileCategory.CIVITAS_TILES, bgColor: '#e7dcd3', fgColor: '#334155', lineColor: '#e0a020', iconType: 'civitas_road_x' },
  { id: 'civitas_sunken_plaza', label: 'Sunken Plaza', category: TileCategory.CIVITAS_TILES, bgColor: '#e7dcd3', fgColor: '#334155', iconType: 'civitas_plaza' },

  // The Dragon's Rest (Terraforma Epicminium): roads 1/6 of the tile wide. One tile per shape: the
  // maker's numbered variants (Corner 01-06...) only differ in details
  { id: 'dragons_corner', label: 'Corner', category: TileCategory.DRAGONS_STREETS, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_corner' },
  { id: 'dragons_corner_rev', label: 'Corner Rev', category: TileCategory.DRAGONS_STREETS, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_corner_rev' },
  { id: 'dragons_corner_square', label: 'Corner Square', category: TileCategory.DRAGONS_STREETS, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_corner_square' },
  { id: 'dragons_foundation', label: 'Foundation', category: TileCategory.DRAGONS_STREETS, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_foundation' },
  { id: 'dragons_straight', label: 'Straight', category: TileCategory.DRAGONS_STREETS, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_straight' },
  { id: 'dragons_water_end', label: 'Water End', category: TileCategory.DRAGONS_WATER, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_water_end' },
  { id: 'dragons_water_middle', label: 'Water Middle', category: TileCategory.DRAGONS_WATER, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_water_middle' },
  { id: 'dragons_water_bridge', label: 'Water Bridge', category: TileCategory.DRAGONS_WATER, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_water_bridge' },
  // 45° tiles fill half a cell. Cuts that are the same shape once rotated are listed once: Corner C and
  // D are Straight C and B, Corner Rev A is Foundation, Corner Rev C and D are Straight D and A, Water
  // Middle B and D are A and C
  { id: 'dragons_45_foundation', label: '45° Foundation', category: TileCategory.DRAGONS_45, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_45a_foundation' },
  { id: 'dragons_45_corner_a', label: '45° Corner A', category: TileCategory.DRAGONS_45, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_45a_corner' },
  { id: 'dragons_45_corner_b', label: '45° Corner B', category: TileCategory.DRAGONS_45, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_45b_corner' },
  { id: 'dragons_45_corner_rev_b', label: '45° Corner Rev B', category: TileCategory.DRAGONS_45, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_45b_corner_rev' },
  { id: 'dragons_45_straight_a', label: '45° Straight A', category: TileCategory.DRAGONS_45, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_45a_straight' },
  { id: 'dragons_45_straight_b', label: '45° Straight B', category: TileCategory.DRAGONS_45, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_45b_straight' },
  { id: 'dragons_45_straight_c', label: '45° Straight C', category: TileCategory.DRAGONS_45, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_45c_straight' },
  { id: 'dragons_45_straight_d', label: '45° Straight D', category: TileCategory.DRAGONS_45, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_45d_straight' },
  { id: 'dragons_45_water_middle_a', label: '45° Water Middle A', category: TileCategory.DRAGONS_45, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_45a_water_middle' },
  { id: 'dragons_45_water_middle_c', label: '45° Water Middle C', category: TileCategory.DRAGONS_45, bgColor: '#e7dcd3', fgColor: '#566b75', iconType: 'dragons_45c_water_middle' },
];

/** Set each category belongs to. A new category must be added here (TypeScript enforces it). */
export const CATEGORY_SET: Record<TileCategory, TileSet> = {
  [TileCategory.TERRAIN]: TileSet.FABRICATORS,
  [TileCategory.ROAD]: TileSet.FABRICATORS,
  [TileCategory.CHANNEL]: TileSet.FABRICATORS,
  [TileCategory.LAVA_CHANNEL]: TileSet.FABRICATORS,
  [TileCategory.DOCK]: TileSet.FABRICATORS,
  [TileCategory.INDUSTRY]: TileSet.FABRICATORS,
  [TileCategory.TRENCH]: TileSet.FABRICATORS,
  [TileCategory.MUD]: TileSet.FABRICATORS,
  [TileCategory.CIVITAS_TILES]: TileSet.CIVITAS,
  [TileCategory.DRAGONS_STREETS]: TileSet.DRAGONS_REST,
  [TileCategory.DRAGONS_WATER]: TileSet.DRAGONS_REST,
  [TileCategory.DRAGONS_45]: TileSet.DRAGONS_REST,
};

export const TILE_MAP = TILES.reduce((acc, tile) => {
  acc[tile.id] = tile;
  return acc;
}, {} as Record<string, TileDefinition>);

export const DEFAULT_TILE = 'ground';