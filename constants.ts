import { TileCategory, TileDefinition, TileSet } from './types';

export const DEFAULT_COLS = 15;
export const DEFAULT_ROWS = 12;

export const TILES: TileDefinition[] = [
  // Terrain. Dirt is retired and Tile Riser is only a piece of High Mud, so the palette hides both
  { id: 'none', label: 'None', category: TileCategory.TERRAIN, bgColor: '#000000', fgColor: '#000000', iconType: 'solid' },
  { id: 'ground', label: 'Sidewalk', category: TileCategory.TERRAIN, bgColor: '#FAD6A5', fgColor: '#cda06a', iconType: 'sidewalk' },
  { id: 'dirt', label: 'Dirt', category: TileCategory.TERRAIN, bgColor: '#3f2e27', fgColor: '#9ca3af', iconType: 'dirt', hidden: 'retired' },
  { id: 'greenery', label: 'Greenery', category: TileCategory.TERRAIN, bgColor: '#22c55e', fgColor: '#064e3b', iconType: 'greenery' },
  { id: 'metal', label: 'Metal', category: TileCategory.TERRAIN, bgColor: '#94a3b8', fgColor: '#64748b', iconType: 'metal_grid' },
  { id: 'industrial', label: 'Industrial', category: TileCategory.TERRAIN, bgColor: '#b87333', fgColor: '#8c5226', iconType: 'industrial_plates' },
  { id: 'tile_riser', label: 'Tile Riser', category: TileCategory.TERRAIN, bgColor: '#cbd5e1', fgColor: '#94a3b8', iconType: 'solid', hidden: 'palette' },
  { id: 'ground_45', label: '45° Sidewalk', category: TileCategory.TERRAIN, bgColor: '#FAD6A5', fgColor: '#cda06a', iconType: 'sidewalk', cut: 'a' },

  // Roads
  // Dark road with a white dashed centre line, a drain and a crossed-square copper edging
  { id: 'road_i', label: 'Road I', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'copper_road_i' },
  { id: 'road_l', label: 'Road L', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'copper_road_l' },
  { id: 'road_t', label: 'Road T', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'copper_road_t' },
  { id: 'road_x', label: 'Road X', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'copper_road_x' },
  { id: 'road_end', label: 'Road End', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'copper_road_end' },
  { id: 'bridge_start', label: 'Bridge Start', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'copper_road_bridge' },
  { id: 'uphill', label: 'Uphill', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'copper_road_uphill' },
  // 45° tiles fill half a cell. Every half of a Road T or End, and the other halves of L, is one of these
  // four once rotated
  { id: 'road_i_45_a', label: '45° Road I A', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'copper_road_i', cut: 'a' },
  { id: 'road_i_45_b', label: '45° Road I B', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'copper_road_i', cut: 'c' },
  { id: 'road_l_45', label: '45° Road L', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', iconType: 'copper_road_l', cut: 'b' },
  { id: 'road_x_45', label: '45° Road X', category: TileCategory.ROAD, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#f8fafc', iconType: 'copper_road_x', cut: 'a' },

  // Water: sea, channels and docks
  { id: 'sea', label: 'Sea', category: TileCategory.WATER, bgColor: '#0369a1', fgColor: '#f8fafc', iconType: 'waves' },
  { id: 'channel_i', label: 'Channel I', category: TileCategory.WATER, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'copper_channel_i' },
  { id: 'channel_l', label: 'Channel L', category: TileCategory.WATER, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'copper_channel_l' },
  { id: 'channel_t', label: 'Channel T', category: TileCategory.WATER, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'copper_channel_t' },
  { id: 'channel_x', label: 'Channel X', category: TileCategory.WATER, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'copper_channel_x' },
  { id: 'channel_end', label: 'Channel End', category: TileCategory.WATER, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'copper_channel_end' },
  { id: 'channel_footbridge', label: 'Channel Footbridge', category: TileCategory.WATER, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'copper_channel_foot' },
  { id: 'channel_long_l', label: 'Channel Long L', category: TileCategory.WATER, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'copper_channel_long_l' },
  { id: 'channel_long_l_aux_1', label: 'Channel Long L Aux 1', category: TileCategory.WATER, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'copper_channel_i' },
  { id: 'channel_long_l_aux_2', label: 'Channel Long L Aux 2', category: TileCategory.WATER, bgColor: '#FAD6A5', fgColor: '#22c55e', iconType: 'copper_channel_inner_corner' },
  { id: 'channel_i_45_a', label: '45° Channel I A', category: TileCategory.WATER, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'copper_channel_i', cut: 'a' },
  { id: 'channel_i_45_b', label: '45° Channel I B', category: TileCategory.WATER, bgColor: '#9c5f2b', fgColor: '#0ea5e9', waveColor: '#2563eb', iconType: 'copper_channel_i', cut: 'c' },
  { id: 'dock_l_ext', label: 'Dock L Ext', category: TileCategory.WATER, bgColor: '#aaada8', fgColor: '#0369a1', waveColor: '#f8fafc', iconType: 'dock_l_ext' },
  { id: 'dock_l_int', label: 'Dock L Int', category: TileCategory.WATER, bgColor: '#aaada8', fgColor: '#0369a1', waveColor: '#f8fafc', iconType: 'dock_l_int' },
  { id: 'dock_i', label: 'Dock I', category: TileCategory.WATER, bgColor: '#aaada8', fgColor: '#0369a1', waveColor: '#f8fafc', iconType: 'dock_i' },
  { id: 'dock_u', label: 'Dock U', category: TileCategory.WATER, bgColor: '#aaada8', fgColor: '#0369a1', waveColor: '#f8fafc', iconType: 'dock_u' },
  { id: 'dock_2_channel', label: 'Dock to Channel', category: TileCategory.WATER, bgColor: '#aaada8', fgColor: '#0369a1', waveColor: '#f8fafc', iconType: 'dock_2_channel' },

  // Lava: open lava (the colour of the docks), and the channels and docks with lava
  { id: 'lava', label: 'Lava', category: TileCategory.LAVA, bgColor: '#b91c1c', fgColor: '#fbbf24', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'lava' },
  { id: 'lava_channel_i', label: 'Lava Chan. I', category: TileCategory.LAVA, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'copper_channel_i' },
  { id: 'lava_channel_l', label: 'Lava Chan. L', category: TileCategory.LAVA, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'copper_channel_l' },
  { id: 'lava_channel_t', label: 'Lava Chan. T', category: TileCategory.LAVA, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'copper_channel_t' },
  { id: 'lava_channel_x', label: 'Lava Chan. X', category: TileCategory.LAVA, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'copper_channel_x' },
  { id: 'lava_channel_end', label: 'Lava Chan. End', category: TileCategory.LAVA, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'copper_channel_end' },
  { id: 'lava_channel_footbridge', label: 'Lava Footbridge', category: TileCategory.LAVA, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'copper_channel_foot' },
  { id: 'lava_channel_long_l', label: 'Lava Chan. Long L', category: TileCategory.LAVA, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'copper_channel_long_l' },
  { id: 'lava_channel_long_l_aux_1', label: 'Lava Chan. L Aux 1', category: TileCategory.LAVA, bgColor: '#9c5f2b', fgColor: '#dc2626', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'copper_channel_i' },
  { id: 'lava_channel_long_l_aux_2', label: 'Lava Chan. L Aux 2', category: TileCategory.LAVA, bgColor: '#FAD6A5', fgColor: '#22c55e', iconType: 'copper_channel_inner_corner' },
  { id: 'lava_dock_l_ext', label: 'Lava Dock L Ext', category: TileCategory.LAVA, bgColor: '#aaada8', fgColor: '#b91c1c', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'dock_l_ext' },
  { id: 'lava_dock_l_int', label: 'Lava Dock L Int', category: TileCategory.LAVA, bgColor: '#aaada8', fgColor: '#b91c1c', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'dock_l_int' },
  { id: 'lava_dock_i', label: 'Lava Dock I', category: TileCategory.LAVA, bgColor: '#aaada8', fgColor: '#b91c1c', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'dock_i' },
  { id: 'lava_dock_u', label: 'Lava Dock U', category: TileCategory.LAVA, bgColor: '#aaada8', fgColor: '#b91c1c', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'dock_u' },
  { id: 'lava_dock_2_channel', label: 'Lava Dock to Channel', category: TileCategory.LAVA, bgColor: '#aaada8', fgColor: '#b91c1c', crackColor: '#fbbf24', crustColor: '#7f1d1d', iconType: 'dock_2_channel' },

  // Trench
  { id: 'trench_i', label: 'Trench I', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_i' },
  { id: 'trench_l', label: 'Trench L', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_l' },
  { id: 'trench_t', label: 'Trench T', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_t' },
  { id: 'trench_x', label: 'Trench X', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_x' },
  { id: 'trench_end', label: 'Trench End', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_end' },
  { id: 'trench_half', label: 'Trench Half', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_half' },
  { id: 'trench_quarter', label: 'Trench Quarter', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_quarter' },
  { id: 'trench_3quarter', label: 'Trench 3 Quarter', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_3quarter' },
  { id: 'trench_half_start', label: 'Trench Half Start', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_half_start' },
  { id: 'trench_3quarter_start', label: 'Trench 3 Q. Start', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_3quarter_start' },
  { id: 'trench_3quarter_start_inv', label: 'Trench 3 Q. Start Inv', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_3quarter_start_inv' },
  { id: 'trench_to_mud_hill', label: 'Trench to Mud Hill', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_to_mud_hill' },
  { id: 'trench_to_mud_hill_inv', label: 'Trench to Mud Hill Inv', category: TileCategory.TRENCH, bgColor: '#7d5b4a', fgColor: '#94a3b8', iconType: 'trench_to_mud_hill_inv' },

  // Mud
  { id: 'mud', label: 'Mud', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#9ca3af', iconType: 'mud' },
  { id: 'high_mud', label: 'High Mud', category: TileCategory.MUD, bgColor: '#7d5b4a', fgColor: '#9ca3af', iconType: 'mud' },
  { id: 'mud_half', label: 'Mud Half', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#94a3b8', iconType: 'mud_half' },
  { id: 'mud_quarter', label: 'Mud Quarter', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#94a3b8', iconType: 'mud_quarter' },
  { id: 'mud_3quarter', label: 'Mud 3 Quarter', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#94a3b8', iconType: 'mud_3quarter' },
  { id: 'mud_hill_i', label: 'Mud Hill I', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#9ca3af', iconType: 'mud_hill_i' },
  { id: 'mud_hill_l', label: 'Mud Hill L A', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#9ca3af', iconType: 'mud_hill_l' },
  { id: 'mud_hill_l_b', label: 'Mud Hill L B', category: TileCategory.MUD, bgColor: '#3f2e27', fgColor: '#9ca3af', iconType: 'mud_hill_l_b' },

  // Industry. The Industry tile is retired
  { id: 'industry', label: 'Industry', category: TileCategory.INDUSTRY, bgColor: '#b45309', fgColor: '#fef3c7', iconType: 'factory', hidden: 'retired' },
  { id: 'concrete', label: 'Concrete', category: TileCategory.INDUSTRY, bgColor: '#aaada8', fgColor: '#d3d6d0', iconType: 'concrete' },
  { id: 'industry_road_i', label: 'Ind. Road I', category: TileCategory.INDUSTRY, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#facc15', iconType: 'copper_ind_road_i' },
  // Shown as "L"; the id keeps its old "c" because saved maps and share links reference it
  { id: 'industry_road_c', label: 'Ind. Road L', category: TileCategory.INDUSTRY, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#facc15', iconType: 'copper_ind_road_l' },
  { id: 'industry_road_t', label: 'Ind. Road T', category: TileCategory.INDUSTRY, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#facc15', iconType: 'copper_ind_road_t' },
  { id: 'industry_road_x', label: 'Ind. Road X', category: TileCategory.INDUSTRY, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#facc15', iconType: 'copper_ind_road_x' },
  { id: 'industry_road_end', label: 'Ind. Road End', category: TileCategory.INDUSTRY, bgColor: '#9c5f2b', fgColor: '#334155', lineColor: '#facc15', iconType: 'copper_ind_road_end' },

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

  // Lumos, Concretium Fields basic tiles. The names are those of the maker's files (B_plate_1_AA...); their
  // shapes are in utils/lumosPlates.ts
  { id: 'lumos_plate_1_aa', label: 'Plate 1 AA', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_1_aa' },
  { id: 'lumos_plate_1_bb', label: 'Plate 1 BB', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_1_bb' },
  { id: 'lumos_plate_1_cc', label: 'Plate 1 CC', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_1_cc' },
  { id: 'lumos_plate_2_ba', label: 'Plate 2 BA', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_2_ba' },
  { id: 'lumos_plate_2_ba_rev', label: 'Plate 2 BA Rev', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_2_ba_rev' },
  { id: 'lumos_plate_3_ba', label: 'Plate 3 BA', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_3_ba' },
  { id: 'lumos_plate_3_ba_rev', label: 'Plate 3 BA Rev', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_3_ba_rev' },
  { id: 'lumos_plate_3_ca', label: 'Plate 3 CA', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_3_ca' },
  { id: 'lumos_plate_3_ca_rev', label: 'Plate 3 CA Rev', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_3_ca_rev' },
  { id: 'lumos_plate_4_da', label: 'Plate 4 DA', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_4_da' },
  { id: 'lumos_plate_4_da_rev', label: 'Plate 4 DA Rev', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_4_da_rev' },
  { id: 'lumos_plate_4_db', label: 'Plate 4 DB', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_4_db' },
  { id: 'lumos_plate_4_db_rev', label: 'Plate 4 DB Rev', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_4_db_rev' },
  { id: 'lumos_plate_4_dc', label: 'Plate 4 DC', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_4_dc' },
  { id: 'lumos_plate_4_dc_rev', label: 'Plate 4 DC Rev', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_4_dc_rev' },
  { id: 'lumos_plate_5_aa', label: 'Plate 5 AA', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_5_aa' },
  { id: 'lumos_plate_5_bb', label: 'Plate 5 BB', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_5_bb' },
  { id: 'lumos_plate_5_cc', label: 'Plate 5 CC', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_5_cc' },
  { id: 'lumos_plate_5_dd', label: 'Plate 5 DD', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_5_dd' },
  { id: 'lumos_plate_6', label: 'Plate 6', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_6' },
  { id: 'lumos_plate_6_a', label: 'Plate 6 A', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_6_a' },
  { id: 'lumos_plate_6_b', label: 'Plate 6 B', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_6_b' },
  { id: 'lumos_plate_6_c', label: 'Plate 6 C', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_6_c' },
  { id: 'lumos_plate_6_d', label: 'Plate 6 D', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_6_d' },
  { id: 'lumos_plate_6x1', label: 'Plate 6x1', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_6x1' },
  { id: 'lumos_plate_6x2', label: 'Plate 6x2', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_6x2' },
  { id: 'lumos_plate_6x4', label: 'Plate 6x4', category: TileCategory.LUMOS_BASIC, bgColor: '#e2d9cf', fgColor: '#978e84', iconType: 'lumos_6x4' },
  { id: 'lumos_plate_7', label: 'Plate 7', category: TileCategory.LUMOS_BASIC, bgColor: '#978e84', fgColor: '#978e84', iconType: 'lumos_7' },
  { id: 'lumos_plate_8', label: 'Plate 8', category: TileCategory.LUMOS_BASIC, bgColor: '#ddd1cd', fgColor: '#6f6760', iconType: 'lumos_8' },
  { id: 'lumos_plate_9', label: 'Plate 9', category: TileCategory.LUMOS_BASIC, bgColor: '#ddd1cd', fgColor: '#6f6760', iconType: 'lumos_9' },
];

/** Set each category belongs to. A new category must be added here (TypeScript enforces it). */
export const CATEGORY_SET: Record<TileCategory, TileSet> = {
  [TileCategory.TERRAIN]: TileSet.FABRICATORS,
  [TileCategory.ROAD]: TileSet.FABRICATORS,
  [TileCategory.WATER]: TileSet.FABRICATORS,
  [TileCategory.LAVA]: TileSet.FABRICATORS,
  [TileCategory.INDUSTRY]: TileSet.FABRICATORS,
  [TileCategory.TRENCH]: TileSet.FABRICATORS,
  [TileCategory.MUD]: TileSet.FABRICATORS,
  [TileCategory.CIVITAS_TILES]: TileSet.CIVITAS,
  [TileCategory.DRAGONS_STREETS]: TileSet.DRAGONS_REST,
  [TileCategory.DRAGONS_WATER]: TileSet.DRAGONS_REST,
  [TileCategory.DRAGONS_45]: TileSet.DRAGONS_REST,
  [TileCategory.LUMOS_BASIC]: TileSet.LUMOS,
};

export const TILE_MAP = TILES.reduce((acc, tile) => {
  acc[tile.id] = tile;
  return acc;
}, {} as Record<string, TileDefinition>);

export const DEFAULT_TILE = 'ground';