import React from 'react';
import { TileDefinition } from '../types';
import { renderDragonsRestGraphic } from './DragonsRestArt';

interface TileIconProps {
  tile: TileDefinition;
  className?: string;
}

/** SVG artwork for a tile, drawn on a 100×100 viewBox for rotation 0. Null for plain colour tiles. */
// Band shapes (I, L, T, X, End) are centred on the tile; h is half the band width. Normal bands are
// 30 wide (h = 15); `wide_*` icons (roads, channels, industry roads) draw them 60 wide (h = 30)
// with a square L corner (the industry road L and the channel Long L stay rounded).
// L-shaped band from the top edge to the right edge. Constant width: the outer corner is a quarter
// circle around the inner corner (b,a), so four L tiles make a clean ring.
const lBand = (h: number) => {
  const a = 50 - h, b = 50 + h;
  return `M${a} 0 H${b} V${a} H100 V${b} H${b} A${2 * h} ${2 * h} 0 0 1 ${a} ${a} Z`;
};
// Centre line of that band, for the road markings
const lCentre = (h: number) => `M50 0 V${50 - h} A${h} ${h} 0 0 0 ${50 + h} 50 H100`;

// Surface of channel water and lava, drawn over the band. A band says which x ranges a pattern row
// at height y can use (with room for the pattern height, 5 above and below) and whether a point is
// inside it. Spans that touch the tile edge reach it, so the pattern continues on the next tile.
type Rect = [number, number, number, number];
interface Band {
  spans: (y: number) => [number, number][];
  contains: (x: number, y: number) => boolean;
}
const insetSpans = (spans: [number, number][]): [number, number][] =>
  spans.map(([x0, x1]) => [x0 === 0 ? 0 : x0 + 4, x1 === 100 ? 100 : x1 - 4]);
// A band made of rectangles [x0, y0, x1, y1]
const rectBand = (rects: Rect[]): Band => ({
  spans: (y) => {
    const spans = rects
      .filter(([, y0, , y1]) => y - 5 >= y0 && y + 5 <= y1)
      .map(([x0, , x1]): [number, number] => [x0, x1])
      .sort((p, q) => p[0] - q[0]);
    const merged: [number, number][] = [];
    for (const [x0, x1] of spans) {
      const last = merged[merged.length - 1];
      if (last && x0 <= last[1]) last[1] = Math.max(last[1], x1);
      else merged.push([x0, x1]);
    }
    return insetSpans(merged);
  },
  contains: (x, y) => rects.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1),
});
// The rounded L band (lBand): top arm, right arm, and a quarter circle of radius 2h around the inner
// corner (b, a) joining them
const roundLBand = (h: number): Band => {
  const a = 50 - h, b = 50 + h, r = 2 * h;
  // Left edge of the band at height y
  const left = (y: number) => (y <= a ? a : b - Math.sqrt(Math.max(0, r * r - (y - a) ** 2)));
  return {
    spans: (y) => (y + 5 > b ? [] : insetSpans([[Math.max(left(y - 5), left(y + 5)), y - 5 < a ? b : 100]])),
    contains: (x, y) =>
      (y >= 0 && y <= a && x >= a && x <= b) ||
      (x >= b && x <= 100 && y >= a && y <= b) ||
      (x <= b && y >= a && (x - b) ** 2 + (y - a) ** 2 <= r * r),
  };
};

// Water: rows of small waves, like the Sea tile
const WAVE_ROWS = [10, 30, 50, 70, 90];
const waveLines = (band: Band): string => {
  let d = '';
  for (const y of WAVE_ROWS) {
    for (const [start, end] of band.spans(y)) {
      const n = Math.floor((end - start) / 10);
      if (n < 1) continue;
      d += `M${start + (end - start - n * 10) / 2} ${y}`;
      for (let i = 0; i < n; i++) d += ` q5 ${i % 2 ? 4 : -4} 10 0`;
    }
  }
  return d;
};

// Lava: broken, jagged glowing cracks, with a few dark crust patches between them
const CRACK_ROWS = [10, 35, 65, 90];
const CRACK_JAG = [0, -3, 2, -1, 3, -2];
const crackLines = (band: Band): string => {
  let d = '';
  for (const y of CRACK_ROWS) {
    for (const [start, end] of band.spans(y)) {
      // A point every 6 units, offset up or down; every fifth step is a gap, so the crack is broken
      for (let x = start, i = 0; x <= end; x += 6, i++) {
        const py = y + CRACK_JAG[(i + y) % CRACK_JAG.length];
        d += `${i === 0 || i % 5 === 0 ? 'M' : 'L'}${x} ${py} `;
      }
    }
  }
  return d.trim();
};
const CRUST_SPOTS: [number, number][] = [[38, 50], [66, 22], [62, 78], [10, 50], [90, 50]];
const CRUST_SHAPE = 'm-6 -2 l4 -4 l6 1 l3 5 l-3 4 l-7 1 z';
const crustPatches = (band: Band): string =>
  CRUST_SPOTS.filter(([cx, cy]) =>
    [[-7, -7], [7, -7], [-7, 7], [7, 7]].every(([dx, dy]) => band.contains(cx + dx, cy + dy)),
  )
    .map(([cx, cy]) => `M${cx} ${cy} ${CRUST_SHAPE}`)
    .join(' ');

export const renderTileGraphic = (tile: TileDefinition): React.ReactNode => {
  if (tile.iconType.startsWith('dragons_')) return renderDragonsRestGraphic(tile);
  const { bgColor, fgColor, lineColor = bgColor } = tile;
  const wide = tile.iconType.startsWith('wide_');
  const iconType = wide ? tile.iconType.slice('wide_'.length) : tile.iconType;
  const h = wide ? 30 : 15;
  const a = 50 - h, b = 50 + h, w = 2 * h;
  // Roads (normal and industry) get a dashed centre line; channels and trenches share their shapes without it
  const isRoad = iconType.startsWith('road_') || iconType.startsWith('ind_road_');
  const roadLine = (d: string) =>
    isRoad && <path d={d} fill="none" stroke={lineColor} strokeWidth="2" strokeDasharray="10 5" />;
  // Pattern on the channel band: waves on water (waveColor), cracks and crust on lava (crackColor)
  const surface = (shape: Rect[] | Band) => {
    const band = Array.isArray(shape) ? rectBand(shape) : shape;
    return (
      <>
        {tile.waveColor && (
          <path d={waveLines(band)} fill="none" stroke={tile.waveColor} strokeWidth="3" strokeLinecap="round" />
        )}
        {tile.crustColor && <path d={crustPatches(band)} fill={tile.crustColor} />}
        {tile.crackColor && (
          <path d={crackLines(band)} fill="none" stroke={tile.crackColor} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        )}
      </>
    );
  };
    switch (iconType) {
      case 'solid':
        return null;
      case 'waves':
        return (
          <svg viewBox="0 0 100 100" fill="none" stroke={fgColor} strokeWidth="8">
             <path d="M0 30 Q 25 10 50 30 T 100 30" />
             <path d="M0 50 Q 25 30 50 50 T 100 50" />
             <path d="M0 70 Q 25 50 50 70 T 100 70" />
          </svg>
        );
      case 'greenery':
        return (
          <svg viewBox="0 0 100 100">
            {/* Tree 1 */}
            <path d="M30 15 L50 50 H10 Z" fill={fgColor} />
            <rect x="25" y="50" width="10" height="10" fill={fgColor} />
            
            {/* Tree 2 */}
            <path d="M75 35 L90 65 H60 Z" fill={fgColor} />
            <rect x="72" y="65" width="6" height="10" fill={fgColor} />

            {/* Tree 3 */}
            <path d="M40 55 L55 85 H25 Z" fill={fgColor} />
            <rect x="37" y="85" width="6" height="10" fill={fgColor} />
          </svg>
        );
      case 'dirt':
        return (
          <svg viewBox="0 0 100 100">
             {/* Random stones */}
            <ellipse cx="30" cy="35" rx="12" ry="10" fill={fgColor} />
            <ellipse cx="75" cy="65" rx="15" ry="12" fill={fgColor} />
            <circle cx="55" cy="25" r="5" fill={fgColor} />
            <circle cx="20" cy="80" r="8" fill={fgColor} />
             <ellipse cx="85" cy="30" rx="6" ry="4" fill={fgColor} />
          </svg>
        );
      case 'grid':
        return (
          <svg viewBox="0 0 100 100" fill="none" stroke={fgColor} strokeWidth="4">
            <path d="M25 0 V100 M50 0 V100 M75 0 V100" />
            <path d="M0 25 H100 M0 50 H100 M0 75 H100" />
          </svg>
        );
      case 'road_i':
      case 'channel_i':
      case 'ind_road_i':
        return (
          <svg viewBox="0 0 100 100">
             <rect x={a} y="0" width={w} height="100" fill={fgColor} />
             {surface([[a, 0, b, 100]])}
             {roadLine('M50 0 V100')}
          </svg>
        );
      case 'dock_i':
        return (
          <svg viewBox="0 0 100 100">
             {/* 1/3 Brown (bgColor is background), 2/3 Blue (fgColor) */}
             <rect x="33" y="0" width="67" height="100" fill={fgColor} />
          </svg>
        );
      case 'road_l':
      case 'channel_l':
      case 'channel_long_l':
      case 'trench_l':
      case 'ind_road_l': {
        // Wide bands turn with a square corner, except the industry road and the channel Long L,
        // which stay rounded like the normal bands. The trench L is normal width with a square corner.
        const square = (wide && iconType !== 'ind_road_l' && iconType !== 'channel_long_l') || iconType === 'trench_l';
        return (
          <svg viewBox="0 0 100 100">
             <path d={square ? `M${a} 0 H${b} V${a} H100 V${b} H${a} Z` : lBand(h)} fill={fgColor} />
             {surface(square ? [[a, 0, b, b], [a, a, 100, b]] : roundLBand(h))}
             {roadLine(square ? 'M50 0 V50 H100' : lCentre(h))}
          </svg>
        );
      }
      case 'channel_long_l_aux_2':
         return (
           <svg viewBox="0 0 100 100">
             {/* Top line (Copper matching channel bank) */}
             <rect x="0" y="0" width="100" height="20" fill="#9c5f2b" />
             {/* Left line (Copper matching channel bank) */}
             <rect x="0" y="0" width="20" height="100" fill="#9c5f2b" />
           </svg>
         );
      case 'lava_channel_long_l_aux_2':
         return (
           <svg viewBox="0 0 100 100">
             {/* Top line (Copper matching lava channel bank) */}
             <rect x="0" y="0" width="100" height="20" fill="#9c5f2b" />
             {/* Left line (Copper matching lava channel bank) */}
             <rect x="0" y="0" width="20" height="100" fill="#9c5f2b" />
           </svg>
         );
      case 'road_t':
      case 'channel_t':
      case 'ind_road_t':
        return (
           <svg viewBox="0 0 100 100">
             <rect x={a} y="0" width={w} height="100" fill={fgColor} />
             <rect x={a} y={a} width={100 - a} height={w} fill={fgColor} />
             {surface([[a, 0, b, 100], [a, a, 100, b]])}
             {roadLine(`M50 0 V100 M${b} 50 H100`)}
           </svg>
        );
      case 'road_x':
      case 'channel_x':
      case 'ind_road_x':
        return (
          <svg viewBox="0 0 100 100">
            <rect x={a} y="0" width={w} height="100" fill={fgColor} />
            <rect x="0" y={a} width="100" height={w} fill={fgColor} />
            {surface([[a, 0, b, 100], [0, a, 100, b]])}
            {roadLine(`M50 0 V${a} M50 ${b} V100 M0 50 H${a} M${b} 50 H100`)}
          </svg>
        );
       case 'road_end':
       case 'channel_end':
       case 'ind_road_end':
        return (
           <svg viewBox="0 0 100 100">
             <rect x={a} y="50" width={w} height="50" fill={fgColor} />
             <circle cx="50" cy="50" r={h} fill={fgColor} />
             {surface([[a, 50, b, 100]])}
             {roadLine('M50 50 V100')}
           </svg>
        );
      case 'bridge':
        return (
          <svg viewBox="0 0 100 100">
             {/* Same width as the wide Fabricators roads (60) */}
             <rect x="20" y="0" width="60" height="100" fill={fgColor} />
             <line x1="20" y1="20" x2="80" y2="20" stroke="black" strokeWidth="2" />
             <line x1="20" y1="50" x2="80" y2="50" stroke="black" strokeWidth="2" />
             <line x1="20" y1="80" x2="80" y2="80" stroke="black" strokeWidth="2" />
          </svg>
        );
      case 'uphill':
        return (
           <svg viewBox="0 0 100 100">
             {/* Uses bridge style (60 wide, like the roads), coloured via fgColor */}
             <rect x="20" y="0" width="60" height="100" fill={fgColor} />
             <line x1="20" y1="20" x2="80" y2="20" stroke="black" strokeWidth="2" />
             <line x1="20" y1="50" x2="80" y2="50" stroke="black" strokeWidth="2" />
             <line x1="20" y1="80" x2="80" y2="80" stroke="black" strokeWidth="2" />
           </svg>
        );
      case 'dock_l_ext':
        return (
          <svg viewBox="0 0 100 100" fill={bgColor}>
            <rect width="100" height="100" />
            <path d="M0 0 H70 V70 H0 Z" fill={fgColor} />
          </svg>
        );
      case 'dock_l_int':
         return (
          <svg viewBox="0 0 100 100" fill={bgColor}>
            <rect width="100" height="100" />
            <path d="M30 30 H100 V100 H30 Z" fill={fgColor} />
          </svg>
        );
      case 'dock_u':
         return (
          <svg viewBox="0 0 100 100" fill={bgColor}>
            <rect width="100" height="100" />
            {/* Filled U shape: Water inlet */}
            <path d="M20 0 V80 H80 V0" fill={fgColor} stroke={fgColor} strokeWidth="20" />
          </svg>
         );
       case 'dock_2_channel':
         return (
           <svg viewBox="0 0 100 100" fill={bgColor}>
             <rect width="100" height="100" />
             <rect x="30" y="0" width="40" height="100" fill={fgColor} />
             <rect x="0" y="30" width="100" height="40" fill={fgColor} />
           </svg>
         );
      // Civitas Sunken Plaza: an octagonal walled plaza below street level, seen from above. The
      // ramp leaves through the bottom-right diagonal wall to the corner; stairs on the top and left walls.
      case 'civitas_plaza':
        return (
          <svg viewBox="0 0 100 100">
            {/* Sunken floor and ramp: the tile colour, a little darker */}
            <path d="M36 18 H64 L82 36 V64 L64 82 H36 L18 64 V36 Z M68 78 L78 68 L100 90 V100 H90 Z" fill="black" fillOpacity="0.12" />
            {/* Paving joints: four slabs */}
            <path d="M50 18 V82 M18 50 H82" stroke={fgColor} strokeOpacity="0.35" strokeWidth="1" />
            {/* Stairs against the top and left walls, outside */}
            <rect x="42" y="5" width="16" height="11" fill={fgColor} fillOpacity="0.25" stroke={fgColor} strokeWidth="1" />
            <path d="M42 8.5 H58 M42 12 H58" stroke={fgColor} strokeWidth="1" />
            <rect x="5" y="42" width="11" height="16" fill={fgColor} fillOpacity="0.25" stroke={fgColor} strokeWidth="1" />
            <path d="M8.5 42 V58 M12 42 V58" stroke={fgColor} strokeWidth="1" />
            {/* Wall around the plaza, open at the ramp, and the ramp walls */}
            <path d="M90 100 L68 78 L64 82 H36 L18 64 V36 L36 18 H64 L82 36 V64 L78 68 L100 90"
              fill="none" stroke={fgColor} strokeWidth="4" strokeLinejoin="round" />
          </svg>
        );
      case 'factory':
        return (
          <svg viewBox="0 0 100 100" fill={fgColor}>
            <path d="M10 90 V50 L30 70 L30 30 L50 50 L50 10 L90 90 Z" />
            <rect x="20" y="70" width="10" height="20" fill={bgColor} />
            <rect x="60" y="70" width="20" height="20" fill={bgColor} />
          </svg>
        );
       // Footbridges: the channel runs across, the brown bridge (fgColor) is drawn last so it sits on top
       // (the channel follows the band width; the bridge stays 30 wide)
       case 'channel_foot':
         return (
           <svg viewBox="0 0 100 100">
             <rect x="0" y={a} width="100" height={w} fill="#0ea5e9" />
             {surface([[0, a, 100, b]])}
             <rect x="35" y="0" width="30" height="100" fill={fgColor} />
           </svg>
         );
       case 'lava_channel_foot':
         return (
           <svg viewBox="0 0 100 100">
             <rect x="0" y={a} width="100" height={w} fill="#dc2626" />
             {surface([[0, a, 100, b]])}
             <rect x="35" y="0" width="30" height="100" fill={fgColor} />
           </svg>
         );
       case 'trench_half':
         return (
           <svg viewBox="0 0 100 100">
             <rect x="50" y="0" width="50" height="100" fill="#94a3b8" />
             <path d="M50,25 L100,25 M50,50 L100,50 M50,75 L100,75 M50,0 L50,100 M75,0 L75,100" stroke="#64748b" strokeWidth="2" fill="none" />
           </svg>
         );
       case 'trench_quarter':
         return (
           <svg viewBox="0 0 100 100">
             <rect x="50" y="0" width="50" height="50" fill="#94a3b8" />
             <rect x="0" y="50" width="100" height="50" fill="#94a3b8" />
             <path d="M50,25 L100,25 M0,50 L100,50 M0,75 L100,75 M25,50 L25,100 M50,0 L50,100 M75,0 L75,100" stroke="#64748b" strokeWidth="2" fill="none" />
           </svg>
         );
       case 'trench_3quarter':
         return (
           <svg viewBox="0 0 100 100">
             <rect x="50" y="50" width="50" height="50" fill="#94a3b8" />
             <path d="M50,50 L100,50 M50,75 L100,75 M50,50 L50,100 M75,50 L75,100" stroke="#64748b" strokeWidth="2" fill="none" />
           </svg>
         );
       case 'trench_half_start':
         return (
           <svg viewBox="0 0 100 100">
             <rect x="50" y="0" width="50" height="100" fill="#94a3b8" />
             <path d="M50,25 L100,25 M50,50 L100,50 M50,75 L100,75 M50,0 L50,100 M75,0 L75,100" stroke="#64748b" strokeWidth="2" fill="none" />
             <rect x="0" y="35" width="100" height="30" fill={fgColor} />
           </svg>
         );
       case 'trench_3quarter_start':
         return (
           <svg viewBox="0 0 100 100">
             <rect x="50" y="50" width="50" height="50" fill="#94a3b8" />
             <path d="M50,50 L100,50 M50,75 L100,75 M50,50 L50,100 M75,50 L75,100" stroke="#64748b" strokeWidth="2" fill="none" />
             <rect x="35" y="0" width="30" height="75" fill={fgColor} />
           </svg>
         );
       case 'trench_3quarter_start_inv':
         return (
           <svg viewBox="0 0 100 100">
             <rect x="0" y="50" width="50" height="50" fill="#94a3b8" />
             <path d="M50,50 L0,50 M50,75 L0,75 M50,50 L50,100 M25,50 L25,100" stroke="#64748b" strokeWidth="2" fill="none" />
             <rect x="35" y="0" width="30" height="75" fill={fgColor} />
           </svg>
         );
       case 'trench_to_mud_hill':
         return (
           <svg viewBox="0 0 100 100">
             <defs>
               <linearGradient id="trenchMudHillGradient" x1="0" y1="0" x2="100" y2="0" gradientUnits="userSpaceOnUse">
                 <stop offset="0%" stopColor="#7d5b4a" />
                 <stop offset="100%" stopColor="#3f2e27" />
               </linearGradient>
             </defs>
             {/* Bottom half: Mud Hill I */}
             <rect x="0" y="50" width="100" height="50" fill="url(#trenchMudHillGradient)" />
             {/* Top half left: Trench Background */}
             <rect x="0" y="0" width="50" height="50" fill="#7d5b4a" />
             {/* Top half right: Metal grid */}
             <rect x="50" y="0" width="50" height="50" fill="#94a3b8" />
             <path d="M50,25 L100,25 M50,50 L100,50 M50,0 L50,50 M75,0 L75,50" stroke="#64748b" strokeWidth="2" fill="none" />
           </svg>
         );
       case 'trench_to_mud_hill_inv':
         return (
           <svg viewBox="0 0 100 100">
             <defs>
               <linearGradient id="trenchMudHillInvGradient" x1="0" y1="0" x2="100" y2="0" gradientUnits="userSpaceOnUse">
                 <stop offset="0%" stopColor="#3f2e27" />
                 <stop offset="100%" stopColor="#7d5b4a" />
               </linearGradient>
             </defs>
             {/* Bottom half: Mud Hill I (inverted gradient) */}
             <rect x="0" y="50" width="100" height="50" fill="url(#trenchMudHillInvGradient)" />
             {/* Top half left: Metal grid */}
             <rect x="0" y="0" width="50" height="50" fill="#94a3b8" />
             <path d="M0,25 L50,25 M0,50 L50,50 M25,0 L25,50 M50,0 L50,50" stroke="#64748b" strokeWidth="2" fill="none" />
             {/* Top half right: Trench Background */}
             <rect x="50" y="0" width="50" height="50" fill="#7d5b4a" />
           </svg>
         );
       case 'mud_half':
         return (
           <svg viewBox="0 0 100 100">
             <rect x="50" y="0" width="50" height="100" fill="#94a3b8" />
             <path d="M50,25 L100,25 M50,50 L100,50 M50,75 L100,75 M50,0 L50,100 M75,0 L75,100" stroke="#64748b" strokeWidth="2" fill="none" />
           </svg>
         );
       case 'mud_quarter':
         return (
           <svg viewBox="0 0 100 100">
             <rect x="50" y="0" width="50" height="50" fill="#94a3b8" />
             <rect x="0" y="50" width="100" height="50" fill="#94a3b8" />
             <path d="M50,25 L100,25 M0,50 L100,50 M0,75 L100,75 M25,50 L25,100 M50,0 L50,100 M75,0 L75,100" stroke="#64748b" strokeWidth="2" fill="none" />
           </svg>
         );
       case 'mud_3quarter':
         return (
           <svg viewBox="0 0 100 100">
             <rect x="50" y="50" width="50" height="50" fill="#94a3b8" />
             <path d="M50,50 L100,50 M50,75 L100,75 M50,50 L50,100 M75,50 L75,100" stroke="#64748b" strokeWidth="2" fill="none" />
           </svg>
         );
       case 'mud_hill_i':
         return null;
       case 'mud_hill_l':
         return (
           <svg viewBox="0 0 100 100">
             <defs>
               <linearGradient id="mudHillLGradient" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                 <stop offset="0%" stopColor="#3f2e27" />
                 <stop offset="50%" stopColor="#7d5b4a" />
               </linearGradient>
             </defs>
             <rect x="0" y="0" width="100" height="100" fill="#7d5b4a" />
             <polygon points="0,0 100,0 0,100" fill="url(#mudHillLGradient)" />
           </svg>
         );
       case 'mud_hill_l_b':
         return (
           <svg viewBox="0 0 100 100">
             <defs>
               <linearGradient id="mudHillLBGradient" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                 <stop offset="0%" stopColor="#7d5b4a" />
                 <stop offset="50%" stopColor="#3f2e27" />
               </linearGradient>
             </defs>
             <rect x="0" y="0" width="100" height="100" fill="#3f2e27" />
             <polygon points="0,0 100,0 0,100" fill="url(#mudHillLBGradient)" />
           </svg>
         );
      default:
        return null;
    }
};

// Tiles whose background is a gradient instead of a flat colour
const GRADIENT_BACKGROUNDS: Record<string, { from: string; to: string }> = {
  mud_hill_i: { from: '#3f2e27', to: '#7d5b4a' },
};

/** Self-contained 100×100 SVG of a tile (background + artwork), for drawing on a canvas. */
export const TileSvg: React.FC<{ tile: TileDefinition }> = ({ tile }) => {
  const gradient = GRADIENT_BACKGROUNDS[tile.iconType];
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
      {gradient && (
        <defs>
          <linearGradient id="tileBg" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={gradient.from} />
            <stop offset="1" stopColor={gradient.to} />
          </linearGradient>
        </defs>
      )}
      <rect width="100" height="100" fill={gradient ? 'url(#tileBg)' : tile.bgColor} />
      {renderTileGraphic(tile)}
    </svg>
  );
};

export const TileIcon: React.FC<TileIconProps> = ({ tile, className }) => {
  const gradient = GRADIENT_BACKGROUNDS[tile.iconType];
  const style: React.CSSProperties = gradient
    ? { background: `linear-gradient(to right, ${gradient.from}, ${gradient.to})` }
    : { backgroundColor: tile.bgColor };

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={style}
    >
      {renderTileGraphic(tile)}
    </div>
  );
};