import React from 'react';
import { Rect } from '../utils/liquidPattern';
import { TileDefinition } from '../types';
import { mix } from '../utils/mixColor';
import { ConcreteSpeckles } from './ConcreteSpeckles';
import { BOTTOM, Copper, TOP } from './CopperParts';
import { LiquidSurface, PeakWaves } from './LiquidSurface';

/**
 * Artwork of the Fabricator's Lair docks and lava docks, on a 100×100 viewBox for rotation 0. The
 * ground takes 75 and the water or lava 25, with a quay 8 wide along it. The ground is the bgColor, the quay a
 * darker concrete and the water or lava the fgColor.
 */
const QUAY = 8;
const QUAY_COLOR = '#8b8f89';
const QUAY_LINE = '#6c706a';
const WATER_LINE = '#5f635e';

// Peaked waves on water, crust and cracks on lava
const Surface: React.FC<{ tile: TileDefinition; shape: Rect[]; rotation: number }> = ({ tile, shape, rotation }) =>
  tile.waveColor
    ? <PeakWaves color={tile.waveColor} water={shape} rotation={rotation} />
    : <LiquidSurface tile={tile} shape={shape} rotation={rotation} />;

interface Dock {
  water: Rect[];
  /** Line between the water and the quay. It runs past the tile edges so that its ends do not show. */
  edge: string;
}

const DOCKS: Record<string, Dock> = {
  dock_i: { water: [[75, 0, 100, 100]], edge: 'M75 -10 V110' },
  // The ground sticks out into the water, which goes around its corner
  dock_l_ext: {
    water: [[0, 0, 25, 100], [25, 0, 100, 25]],
    edge: 'M25 110 V25 H110',
  },
  // The ground goes around a corner of water
  dock_l_int: {
    water: [[75, 75, 100, 100]],
    edge: 'M75 110 V75 H110',
  },
  // An inlet, three quarters of the tile deep
  dock_u: {
    water: [[25, 0, 75, 75]],
    edge: 'M25 -10 V75 H75 V-10',
  },
};

// Dock to Channel: a Dock I with a channel through its ground, from the left edge to the quay. The water
// (or lava) goes from the light colour of the channel to the dark one of the dock along that stretch, so
// both match the tiles next to them. It is made of slices because an SVG gradient needs an id.
const CHANNEL_WATER = '#0ea5e9'; // fgColor and waveColor of the channels
const CHANNEL_WAVES = '#2563eb';
const CHANNEL_LAVA = '#dc2626'; // fgColor of the lava channels
const MOUTH = 75; // from the edge of the tile to the open water
const SHADES = 38;
const MOUTH_RIBS = [0, 1, 2, 3, 4].map(i => `M${6.25 + i * 12.5} 12.5 V87.5`).join(' ');
const DockToChannel: React.FC<{ tile: TileDefinition; rotation: number }> = ({ tile, rotation }) => (
  <svg viewBox="0 0 100 100" fill="none">
    {/* Five copper squares, 62.5 long, stretched over the 67 up to the quay */}
    <g transform="scale(1.072 1)">
      <path d="M0 0 H62.5 V100 H0 Z" fill="#9c5f2b" />
      <path d="M0 12.5 H62.5 V87.5 H0 Z" fill="#a3a6a1" />
      <path d={MOUTH_RIBS} stroke="#6f736e" strokeWidth="4" />
      <path d={MOUTH_RIBS} stroke="#c3c6c0" strokeWidth="2.2" />
      <path d="M0 15 H62.5 M0 85 H62.5" stroke="black" strokeOpacity="0.28" strokeWidth="5" />
      <Copper squares={[...TOP.slice(0, 5), ...BOTTOM.slice(0, 5)]} />
    </g>
    <path d="M67 -10 H75 V110 H67 Z" fill={QUAY_COLOR} stroke={QUAY_LINE} />
    <rect x={MOUTH} width={100 - MOUTH} height="100" fill={tile.fgColor} />
    {Array.from({ length: SHADES }, (_, i) => {
      const x = (i * MOUTH) / SHADES;
      return <rect key={i} x={x} y="30" width={MOUTH - x} height="40" fill={mix(tile.waveColor ? CHANNEL_WATER : CHANNEL_LAVA, tile.fgColor, i / (SHADES - 1))} />;
    })}
    <path d="M75 -10 V30 H-10 M75 110 V70 H-10" stroke={WATER_LINE} strokeWidth="2.4" />
    {tile.waveColor ? (
      <>
        <LiquidSurface tile={{ ...tile, waveColor: CHANNEL_WAVES }} shape={[[0, 30, 40, 70]]} rotation={rotation} />
        <Surface tile={tile} shape={[[MOUTH, 0, 100, 100]]} rotation={rotation} />
      </>
    ) : (
      <Surface tile={tile} shape={[[0, 30, MOUTH, 70], [MOUTH, 0, 100, 100]]} rotation={rotation} />
    )}
  </svg>
);

export const renderDockGraphic = (tile: TileDefinition, rotation: number): React.ReactNode => {
  const { iconType, fgColor } = tile;
  if (iconType === 'dock_2_channel') return <DockToChannel tile={tile} rotation={rotation} />;
  const dock = DOCKS[iconType];
  if (!dock) return null;
  return (
    <svg viewBox="0 0 100 100" fill="none">
      <ConcreteSpeckles />
      <path d={dock.edge} stroke={QUAY_LINE} strokeWidth={2 * QUAY + 2} />
      <path d={dock.edge} stroke={QUAY_COLOR} strokeWidth={2 * QUAY} />
      {dock.water.map(([x0, y0, x1, y1]) => (
        <rect key={`${x0},${y0}`} x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={fgColor} />
      ))}
      <path d={dock.edge} stroke={WATER_LINE} strokeWidth="2.4" />
      <Surface tile={tile} shape={dock.water} rotation={rotation} />
    </svg>
  );
};
