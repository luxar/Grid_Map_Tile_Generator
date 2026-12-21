import React from 'react';
import { TileDefinition } from '../types';
import { BOTTOM, COPPER, Copper, eight, FAR, Handrail, LEFT, Point, RIGHT, TOP } from './CopperParts';
import { LiquidSurface } from './LiquidSurface';
import { Inside, Rect } from '../utils/liquidPattern';

/**
 * Artwork of the Fabricator's Lair channels and lava channels, on a 100×100 viewBox for rotation 0. From
 * the outside in: copper edging, concrete banks with a reinforcing rib in front of each copper square and
 * the wall in shadow, and 40 of water or lava (from 30 to 70), drawn with the tile's fgColor.
 */
interface Channel {
  squares: Point[];
  /** Concrete bed, up to the copper. */
  bed: string;
  ribs: string;
  /** Joints between two banks that meet at a corner. */
  joints?: string;
  /** Shadow of the walls, 2.5 inside the bed. */
  walls: string;
  liquid: string;
  /** Where the pattern of the liquid can go. */
  surface: Rect[] | Inside;
}

// Ribs across a bank, in front of the middle of the copper squares from..to (0 to 7)
const middles = (from = 0, to = 7) => eight.slice(from, to + 1).map(p => p + COPPER / 2);
const leftRibs = (from?: number, to?: number) => middles(from, to).map(y => `M12.5 ${y} H30`).join(' ');
const rightRibs = (from?: number, to?: number) => middles(from, to).map(y => `M70 ${y} H87.5`).join(' ');
const topRibs = (from?: number, to?: number) => middles(from, to).map(x => `M${x} 12.5 V30`).join(' ');
const bottomRibs = (from?: number, to?: number) => middles(from, to).map(x => `M${x} 70 V87.5`).join(' ');

// Channel Long L: the L with a wide round bend, centred on the corner of the inner copper square
const BEND: Point = [FAR, COPPER];
const onBend = (radius: number, angle: number): string =>
  `${(BEND[0] + radius * Math.cos(angle)).toFixed(2)} ${(BEND[1] + radius * Math.sin(angle)).toFixed(2)}`;
const bendRibs = eight
  .map((_, i) => Math.PI / 2 + ((i + 0.5) * Math.PI) / 16)
  .map(angle => `M${onBend(57.5, angle)} L${onBend(75, angle)}`)
  .join(' ');
const inBend: Inside = (x, y) => {
  if (x >= FAR) return x <= 100 && y >= 30 && y <= 70;
  if (y <= COPPER) return y >= 0 && x >= 30 && x <= 70;
  const radius = Math.hypot(x - FAR, y - COPPER);
  return radius >= 17.5 && radius <= 57.5;
};
// Copper behind the outside of the bend; the bed covers the rest of these squares
const BEND_SQUARES = [1, 2, 3, 4].flatMap(col => [3, 4, 5, 6].map((row): Point => [col * COPPER, row * COPPER]));

const CHANNELS: Record<string, Channel> = {
  copper_channel_i: {
    squares: [...LEFT, ...RIGHT],
    bed: 'M12.5 0 H87.5 V100 H12.5 Z',
    ribs: `${leftRibs()} ${rightRibs()}`,
    walls: 'M15 0 V100 M85 0 V100',
    liquid: 'M30 0 H70 V100 H30 Z',
    surface: [[30, 0, 70, 100]],
  },
  // From the top edge to the right edge, with a square corner
  copper_channel_l: {
    squares: [...LEFT, ...BOTTOM.slice(1), [FAR, 0]],
    bed: 'M12.5 0 H87.5 V12.5 H100 V87.5 H12.5 Z',
    ribs: `${leftRibs(0, 5)} ${bottomRibs(2)} ${rightRibs(0, 0)} ${topRibs(7)}`,
    joints: 'M12.5 87.5 L30 70 M87.5 12.5 L70 30',
    walls: 'M15 0 V85 H100 M85 0 V15 H100',
    liquid: 'M30 0 H70 V30 H100 V70 H30 Z',
    surface: [[30, 0, 70, 70], [30, 30, 100, 70]],
  },
  copper_channel_t: {
    squares: [...LEFT, [FAR, 0], [FAR, FAR]],
    bed: 'M12.5 0 H87.5 V12.5 H100 V87.5 H87.5 V100 H12.5 Z',
    ribs: `${leftRibs()} ${rightRibs(0, 0)} ${rightRibs(7)} ${topRibs(7)} ${bottomRibs(7)}`,
    joints: 'M87.5 12.5 L70 30 M87.5 87.5 L70 70',
    walls: 'M15 0 V100 M85 0 V15 H100 M85 100 V85 H100',
    liquid: 'M30 0 H70 V30 H100 V70 H70 V100 H30 Z',
    surface: [[30, 0, 70, 100], [30, 30, 100, 70]],
  },
  copper_channel_x: {
    squares: [[0, 0], [FAR, 0], [0, FAR], [FAR, FAR]],
    bed: 'M12.5 0 H87.5 V12.5 H100 V87.5 H87.5 V100 H12.5 V87.5 H0 V12.5 H12.5 Z',
    ribs: [leftRibs, rightRibs, topRibs, bottomRibs].map(ribs => `${ribs(0, 0)} ${ribs(7)}`).join(' '),
    joints: 'M12.5 12.5 L30 30 M87.5 12.5 L70 30 M12.5 87.5 L30 70 M87.5 87.5 L70 70',
    walls: 'M15 0 V15 H0 M85 0 V15 H100 M15 100 V85 H0 M85 100 V85 H100',
    liquid: 'M30 0 H70 V30 H100 V70 H70 V100 H30 V70 H0 V30 H30 Z',
    surface: [[30, 0, 70, 100], [0, 30, 100, 70]],
  },
  // Open at the bottom, with a square end
  copper_channel_end: {
    squares: [...TOP, ...LEFT.slice(1), ...RIGHT.slice(1)],
    bed: 'M12.5 100 V12.5 H87.5 V100 Z',
    ribs: `${leftRibs(2)} ${rightRibs(2)} ${topRibs(2, 5)}`,
    joints: 'M12.5 12.5 L30 30 M87.5 12.5 L70 30',
    walls: 'M15 100 V15 H85 V100',
    liquid: 'M30 100 V30 H70 V100 Z',
    surface: [[30, 30, 70, 100]],
  },
  // The channel runs from left to right, under the footbridge
  copper_channel_foot: {
    squares: [...TOP, ...BOTTOM],
    bed: 'M0 12.5 H100 V87.5 H0 Z',
    ribs: `${topRibs()} ${bottomRibs()}`,
    walls: 'M0 15 H100 M0 85 H100',
    liquid: 'M0 30 H100 V70 H0 Z',
    surface: [[0, 30, 34, 70], [66, 30, 100, 70]],
  },
  copper_channel_long_l: {
    squares: [...LEFT, ...BOTTOM.slice(1), [FAR, 0]],
    bed: 'M12.5 0 H87.5 V12.5 H100 V87.5 H87.5 A75 75 0 0 1 12.5 12.5 Z',
    ribs: `${leftRibs(0, 0)} ${bendRibs} ${bottomRibs(7)} ${rightRibs(0, 0)} ${topRibs(7)}`,
    walls: 'M15 0 V12.5 A72.5 72.5 0 0 0 87.5 85 H100 M85 0 V12.5 A2.5 2.5 0 0 0 87.5 15 H100',
    liquid: 'M30 0 H70 V12.5 A17.5 17.5 0 0 0 87.5 30 H100 V70 H87.5 A57.5 57.5 0 0 1 30 12.5 Z',
    surface: inBend,
  },
};

// Footbridge: two rows of copper plates across the channel, with a handrail on each side
const Footbridge: React.FC<{ copper: string }> = ({ copper }) => (
  <>
    <rect x="37.5" width="25" height="100" fill={copper} />
    <Copper squares={eight.flatMap((y): Point[] => [[37.5, y], [50, y]])} />
    <Handrail x={36} />
    <Handrail x={64} />
  </>
);

export const renderCopperChannelGraphic = (tile: TileDefinition, rotation: number): React.ReactNode => {
  const { iconType, bgColor, fgColor } = tile;
  // Filler cell of the Long L pieces: pavement inside the bend, with copper along the top and left edges
  if (iconType === 'copper_channel_inner_corner') {
    return (
      <svg viewBox="0 0 100 100">
        <path d="M0 0 H100 V12.5 H12.5 V100 H0 Z" fill="#9c5f2b" />
        <Copper squares={[...TOP, ...LEFT.slice(1)]} />
      </svg>
    );
  }
  const art = CHANNELS[iconType];
  if (!art) return null;
  const round = iconType === 'copper_channel_long_l';
  return (
    <svg viewBox="0 0 100 100">
      {round && <Copper squares={BEND_SQUARES} />}
      <path d={art.bed} fill="#a3a6a1" stroke={round ? '#54300f' : undefined} strokeWidth="1.4" />
      <path d={art.ribs} stroke="#6f736e" strokeWidth="4" />
      <path d={art.ribs} stroke="#c3c6c0" strokeWidth="2.2" />
      {art.joints && <path d={art.joints} stroke="#6f736e" strokeWidth="1.2" />}
      <path d={art.walls} fill="none" stroke="black" strokeOpacity="0.28" strokeWidth="5" />
      <path d={art.liquid} fill="none" stroke="#6f736e" strokeWidth="3" />
      <path d={art.liquid} fill={fgColor} />
      <LiquidSurface tile={tile} shape={art.surface} rotation={rotation} />
      <Copper squares={art.squares} />
      {iconType === 'copper_channel_foot' && <Footbridge copper={bgColor} />}
    </svg>
  );
};
