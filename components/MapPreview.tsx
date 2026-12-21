import React from 'react';
import { TILE_MAP } from '../constants';
import { GridState } from '../types';
import { TileIcon } from './TileIcon';

/** Bigger maps show plain colours: the artwork could not be made out, and it would be slow to draw. */
const MAX_DETAILED_CELLS = 900;

/** Small picture of a whole map, scaled to fit a box of maxWidth × maxHeight pixels. */
export const MapPreview: React.FC<{ grid: GridState; maxWidth: number; maxHeight: number }> = ({ grid, maxWidth, maxHeight }) => {
  const rows = grid.length, cols = grid[0]?.length ?? 0;
  if (rows === 0 || cols === 0) return null;
  const cell = Math.min(maxWidth / cols, maxHeight / rows);
  const detailed = rows * cols <= MAX_DETAILED_CELLS;

  return (
    <div
      aria-hidden="true"
      className="grid shrink-0 overflow-hidden rounded-md bg-black ring-1 ring-slate-600"
      style={{ gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gridAutoRows: cell, width: cell * cols }}
    >
      {grid.flatMap((line, row) => line.map(({ tileId, rotation }, col) => {
        const tile = TILE_MAP[tileId];
        return (
          <div key={`${row}-${col}`} style={{ transform: `rotate(${rotation}deg)`, backgroundColor: tile?.bgColor }}>
            {detailed && tile && <TileIcon tile={tile} rotation={rotation} className="w-full h-full" />}
          </div>
        );
      }))}
    </div>
  );
};
