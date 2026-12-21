import React from 'react';
import { TileDefinition } from '../types';
import { MudPoint, outlines, smoothLine, Stone, stonePaths } from '../utils/mudStones';
import { MetalFloor } from './MetalArt';
import { MudStones } from './MudStones';

/**
 * Artwork of the mud tiles with a metal floor, on a 100×100 viewBox for rotation 0: the mud ends in a wavy
 * edge, with splashes on the metal. The edge always meets the sides of the tile in the middle, so that the
 * tiles join.
 */
const mudEdge = (edge: MudPoint[], corners: MudPoint[], splashes: Stone[]) => {
  const { path, points } = smoothLine(edge);
  return {
    edge: path,
    mud: `${path} L${corners.map(p => p.join(' ')).join(' L')} Z`,
    stones: stonePaths([...points, ...corners]),
    splashes: outlines(splashes),
  };
};

const MUD_EDGES: Record<string, ReturnType<typeof mudEdge>> = {
  // Mud on the left half
  mud_half: mudEdge(
    [[50, 0], [55, 12], [68, 27], [38, 43], [35, 60], [64, 77], [47, 90], [50, 100]],
    [[0, 100], [0, 0]],
    [[74, 15, 3.6, 0], [86, 27, 2, 90], [66, 42, 2.6, 200], [76, 62, 4.8, 40], [90, 55, 1.8, 120], [70, 85, 3, 260], [84, 82, 1.8, 10]],
  ),
  // Mud on the top left quarter
  mud_quarter: mudEdge(
    [[50, 0], [45, 12], [64, 25], [42, 39], [52, 60], [28, 62], [21, 40], [9, 48], [0, 50]],
    [[0, 0]],
    [[72, 14, 3.6, 0], [86, 28, 2, 90], [66, 41, 2.6, 200], [74, 68, 4.8, 40], [55, 74, 2, 120], [29, 77, 3.4, 260], [13, 63, 2.2, 10], [42, 90, 1.8, 60], [90, 86, 2.4, 150]],
  ),
  // Metal on the bottom right quarter
  mud_3quarter: mudEdge(
    [[50, 100], [55, 88], [36, 75], [58, 61], [48, 40], [72, 38], [79, 60], [91, 52], [100, 50]],
    [[100, 0], [0, 0], [0, 100]],
    [[68, 63, 2.8, 0], [83, 73, 4.4, 200], [64, 80, 3, 90], [76, 90, 2, 40], [94, 63, 1.7, 120], [92, 91, 2.2, 10]],
  ),
};

/** Null when the tile is not a mud tile with metal. */
export const renderMudEdgeGraphic = ({ iconType, bgColor, fgColor }: TileDefinition): React.ReactNode => {
  const art = MUD_EDGES[iconType];
  if (!art) return null;
  return (
    <svg viewBox="0 0 100 100">
      <MetalFloor areas={[[0, 0, 100, 100]]} metal={fgColor} />
      <path d={art.edge} fill="none" stroke="#1e293b" strokeOpacity="0.35" strokeWidth="5" />
      <path d={art.splashes} fill={bgColor} stroke="#291c17" strokeWidth="0.8" />
      <path d={art.mud} fill={bgColor} />
      <MudStones stones={art.stones} />
      <path d={art.edge} fill="none" stroke="#291c17" strokeWidth="1.8" />
    </svg>
  );
};
