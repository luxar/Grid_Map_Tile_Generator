import React from 'react';
import { TileDefinition } from '../types';
import { Joints, Kerb, PAVER } from './PavementParts';

/**
 * Artwork of the Civitas tiles, on a 100×100 viewBox for rotation 0: a road 30 wide through the centre
 * (from 35 to 65) with a solid line along each edge. The slab joints are at 1/3 and 2/3 of the tile.
 */
const THIRD = 100 / 3;
const SLABS = `M${THIRD} 0 V100 M${2 * THIRD} 0 V100 M0 ${THIRD} H100 M0 ${2 * THIRD} H100`;
const JOINT = '#c4b0a5';
const TERRACE = '#d0c6be';
const PLAZA_FLOOR = '#b9ada4';

// Road surface, kerbs on the pavement side and edge lines inside the road, clear of the pavement
const Road: React.FC<{ tile: TileDefinition; surface: string; kerb: string; edge: string }> = ({ tile, surface, kerb, edge }) => (
  <svg viewBox="0 0 100 100">
    <Joints d={SLABS} color={JOINT} />
    <path d={surface} fill={tile.fgColor} />
    <Kerb d={kerb} />
    <path d={edge} fill="none" stroke={tile.lineColor} strokeWidth="1.6" />
  </svg>
);

export const renderCivitasGraphic = (tile: TileDefinition): React.ReactNode => {
  const { iconType, fgColor } = tile;
  switch (iconType) {
    case 'civitas_road_i':
      return <Road tile={tile} surface="M35 0 H65 V100 H35 Z" kerb="M33.8 0 V100 M66.2 0 V100" edge="M38.5 0 V100 M61.5 0 V100" />;
    case 'civitas_road_t':
      return (
        <Road
          tile={tile}
          surface="M35 0 H65 V35 H100 V65 H65 V100 H35 Z"
          kerb="M33.8 0 V100 M66.2 0 V33.8 H100 M66.2 100 V66.2 H100"
          edge="M38.5 0 V100 M61.5 0 V38.5 H100 M61.5 100 V61.5 H100"
        />
      );
    case 'civitas_road_x':
      return (
        <Road
          tile={tile}
          surface="M35 0 H65 V35 H100 V65 H65 V100 H35 V65 H0 V35 H35 Z"
          kerb="M33.8 0 V33.8 H0 M66.2 0 V33.8 H100 M33.8 100 V66.2 H0 M66.2 100 V66.2 H100"
          edge="M38.5 0 V38.5 H0 M61.5 0 V38.5 H100 M38.5 100 V61.5 H0 M61.5 100 V61.5 H100"
        />
      );
    // Sunken Plaza: an octagonal walled plaza, set towards the top left. A terrace one level up wraps
    // around its right and bottom sides out to the tile edges, with the bottom-right corner cut off, where
    // the exit ramp leaves. Stairs on the top and left walls of the plaza and at both ends of the terrace.
    case 'civitas_plaza':
      return (
        <svg viewBox="0 0 100 100">
          <Joints d={SLABS} color={JOINT} />
          {/* Terrace and its outer wall, inside the tile edges. Opaque, so it hides the joints */}
          <path d="M70 35 H91 L100 46 V78 L78 100 H46 L35 91 V70 Z" fill={TERRACE} />
          <path d="M76 35 H91 L98.75 45 V77.5 L77.5 98.75 H45 L35 91 V76" fill="none" stroke={fgColor} strokeWidth="2.5" />
          {/* Plaza floor and exit ramp */}
          <path d="M34 18 H60 L76 34 V66 L97 87 L87 97 L66 76 H34 L18 60 V34 Z" fill={PLAZA_FLOOR} />
          <path d="M66 76 L76 66 M73 83 L83 73 M80 90 L90 80 M87 97 L97 87" stroke={fgColor} strokeOpacity="0.45" strokeWidth="1.2" />
          {/* Plaza stairs, outside the wall: the top one splits left and right from its landing, the left
              one turns down. Then the straight stairs at the ends of the terrace */}
          <path d="M30 5 H64 V16 H30 Z M5 41 H16 V67 H5 Z M79 24 H91 V35 H79 Z M24 79 H35 V91 H24 Z" fill={PAVER} stroke={fgColor} strokeWidth="1" />
          <path d="M33.5 5 V16 M37 5 V16 M57 5 V16 M60.5 5 V16 M5 56.5 H16 M5 60 H16 M5 63.5 H16 M79 27.5 H91 M79 31 H91 M27.5 79 V91 M31 79 V91" stroke={fgColor} strokeWidth="1" />
          <path d="M40.5 5 H53.5 V16 H40.5 Z M5 41 H16 V53 H5 Z" fill={TERRACE} stroke={fgColor} strokeWidth="1" />
          {/* Wall around the plaza, continued along both sides of the ramp */}
          <path d="M87 97 L66 76 H34 L18 60 V34 L34 18 H60 L76 34 V66 L97 87"
            fill="none" stroke={fgColor} strokeWidth="4" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
};
