import React from 'react';
import { TileDefinition } from '../types';
import { crackLines, crustPatches, Inside, inRects, Rect, peakLines, SMALL_WAVES, uprightInside, waveLines } from '../utils/liquidPattern';

/**
 * Keeps its content upright on a tile turned `rotation` degrees: the cell turns the whole artwork, and
 * this turns it back around the centre of the tile.
 */
export const Upright: React.FC<{ rotation: number; children: React.ReactNode }> = ({ rotation, children }) => (
  <g transform={rotation ? `rotate(${-rotation} 50 50)` : undefined}>{children}</g>
);

interface LiquidSurfaceProps {
  tile: TileDefinition;
  /** Where the liquid is on the tile at rotation 0. */
  shape: Rect[] | Inside;
  rotation: number;
}

/** Pattern over water or lava: waves (waveColor), or crust and glowing cracks (crustColor, crackColor). */
export const LiquidSurface: React.FC<LiquidSurfaceProps> = ({ tile, shape, rotation }) => {
  const inside = uprightInside(Array.isArray(shape) ? inRects(shape) : shape, rotation);
  return (
    <Upright rotation={rotation}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {tile.waveColor && <path d={waveLines(inside)} stroke={tile.waveColor} strokeWidth="3" />}
        {tile.crustColor && <path d={crustPatches(inside)} fill={tile.crustColor} />}
        {tile.crackColor && <path d={crackLines(inside)} stroke={tile.crackColor} strokeWidth="2" />}
      </g>
    </Upright>
  );
};

/** Peaked waves for the open water of the sea and the docks. */
export const PeakWaves: React.FC<{ color?: string; water: Rect[]; rotation: number }> = ({ color, water, rotation }) => (
  <Upright rotation={rotation}>
    <path
      d={peakLines(uprightInside(inRects(water), rotation))}
      fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
    />
  </Upright>
);

/** Small waves for the narrow water lanes of The Dragon's Rest. */
export const SmallWaves: React.FC<{ color: string; lanes: Rect[]; rotation: number }> = ({ color, lanes, rotation }) => (
  <Upright rotation={rotation}>
    <path d={waveLines(uprightInside(inRects(lanes), rotation), SMALL_WAVES)} fill="none" stroke={color} strokeWidth="1.4" />
  </Upright>
);
