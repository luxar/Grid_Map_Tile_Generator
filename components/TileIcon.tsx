import React from 'react';
import { TileDefinition } from '../types';
import { renderCivitasGraphic } from './CivitasArt';
import { ConcreteSpeckles } from './ConcreteSpeckles';
import { renderCopperChannelGraphic } from './CopperChannelArt';
import { renderCopperRoadGraphic, renderIndustryRoadGraphic } from './CopperRoadArt';
import { renderDockGraphic } from './DockArt';
import { renderDragonsRestGraphic } from './DragonsRestArt';
import { EmptyHalf } from './EmptyHalf';
import { LiquidSurface, PeakWaves } from './LiquidSurface';
import { IndustrialPlates, MetalFloor } from './MetalArt';
import { renderLumosGraphic } from './LumosArt';
import { renderMudEdgeGraphic } from './MudEdgeArt';
import { MudStones } from './MudStones';
import { renderTrenchGraphic } from './TrenchArt';

interface TileIconProps {
  tile: TileDefinition;
  /** Turn applied to the tile by its container, so waves and lava can stay upright. */
  rotation?: number;
  className?: string;
}

/** SVG artwork for a tile, drawn on a 100×100 viewBox for rotation 0. Null for plain colour tiles. */
export const renderTileGraphic = (tile: TileDefinition, rotation = 0): React.ReactNode =>
  tile.cut ? (
    <svg viewBox="0 0 100 100">
      {renderWholeTile(tile, rotation)}
      <EmptyHalf cut={tile.cut} />
    </svg>
  ) : renderWholeTile(tile, rotation);

const renderWholeTile = (tile: TileDefinition, rotation: number): React.ReactNode => {
  if (tile.iconType.startsWith('civitas_')) return renderCivitasGraphic(tile);
  if (tile.iconType.startsWith('copper_channel_')) return renderCopperChannelGraphic(tile, rotation);
  if (tile.iconType.startsWith('copper_ind_road_')) return renderIndustryRoadGraphic(tile);
  if (tile.iconType.startsWith('copper_road_')) return renderCopperRoadGraphic(tile);
  if (tile.iconType.startsWith('dock_')) return renderDockGraphic(tile, rotation);
  if (tile.iconType.startsWith('dragons_')) return renderDragonsRestGraphic(tile, rotation);
  if (tile.iconType.startsWith('lumos_')) return renderLumosGraphic(tile);
  const muddy = renderTrenchGraphic(tile) ?? renderMudEdgeGraphic(tile);
  if (muddy) return muddy;
  const { iconType, bgColor, fgColor } = tile;
    switch (iconType) {
      case 'solid':
        return null;
      // Straight joints between four slabs: one across the tile and one on each side of it
      case 'sidewalk':
        return (
          <svg viewBox="0 0 100 100">
            <path d="M40 0 V100 M0 60 H40 M40 33.3 H100" fill="none" stroke={fgColor} strokeWidth="1.6" />
          </svg>
        );
      case 'waves':
        return (
          <svg viewBox="0 0 100 100">
            <PeakWaves color={fgColor} water={[[0, 0, 100, 100]]} rotation={rotation} />
          </svg>
        );
      case 'lava':
        return (
          <svg viewBox="0 0 100 100">
            <LiquidSurface tile={tile} shape={[[0, 0, 100, 100]]} rotation={rotation} />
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
      case 'concrete':
        return <svg viewBox="0 0 100 100"><ConcreteSpeckles /></svg>;
      case 'metal_grid':
        return (
          <svg viewBox="0 0 100 100">
            <MetalFloor areas={[[0, 0, 100, 100]]} metal={bgColor} line={fgColor} />
          </svg>
        );
      case 'industrial_plates':
        return <IndustrialPlates line={fgColor} />;
      case 'factory':
        return (
          <svg viewBox="0 0 100 100" fill={fgColor}>
            <path d="M10 90 V50 L30 70 L30 30 L50 50 L50 10 L90 90 Z" />
            <rect x="20" y="70" width="10" height="20" fill={bgColor} />
            <rect x="60" y="70" width="20" height="20" fill={bgColor} />
          </svg>
        );
       // The background of Mud Hill I is a gradient (GRADIENT_BACKGROUNDS)
       case 'mud':
       case 'mud_hill_i':
         return <svg viewBox="0 0 100 100"><MudStones /></svg>;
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
             <MudStones />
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
             <MudStones />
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
export const TileSvg: React.FC<{ tile: TileDefinition; rotation?: number }> = ({ tile, rotation }) => {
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
      {renderTileGraphic(tile, rotation)}
    </svg>
  );
};

export const TileIcon: React.FC<TileIconProps> = ({ tile, rotation, className }) => {
  const gradient = GRADIENT_BACKGROUNDS[tile.iconType];
  const style: React.CSSProperties = gradient
    ? { background: `linear-gradient(to right, ${gradient.from}, ${gradient.to})` }
    : { backgroundColor: tile.bgColor };

  return (
    <div
      className={`relative w-full h-full overflow-hidden ${className}`}
      style={style}
    >
      {renderTileGraphic(tile, rotation)}
    </div>
  );
};