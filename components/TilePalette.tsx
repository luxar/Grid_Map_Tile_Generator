import React, { useMemo, useState } from 'react';
import { TILES } from '../constants';
import { TileCategory } from '../types';
import { TileIcon } from './TileIcon';

interface TilePaletteProps {
  selectedTileId: string;
  onSelectTile: (id: string) => void;
  /** Set when the palette is a slide-in panel (phones): shows a close button. */
  onClose?: () => void;
}

export const TilePalette: React.FC<TilePaletteProps> = ({ selectedTileId, onSelectTile, onClose }) => {
  const [activeCategory, setActiveCategory] = useState<TileCategory>(TileCategory.TERRAIN);

  // Group tiles by category for rendering
  const categories = useMemo(() => {
    return Object.values(TileCategory);
  }, []);

  const filteredTiles = useMemo(() => {
    return TILES.filter(t => t.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800">
      <div className="p-4 border-b border-slate-800 flex items-start justify-between gap-2">
        <div>
          <h2 id="palette-title" className="text-xl font-bold text-slate-100">Tools</h2>
          <p className="text-xs text-slate-400 mt-1">Select a tile type to paint</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="w-10 h-10 shrink-0 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close the tile palette"
          >
            <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Category Tabs */}
      <div className="flex overflow-x-auto p-2 gap-1 border-b border-slate-800 scrollbar-hide" role="group" aria-label="Tile categories">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            aria-pressed={activeCategory === cat}
            className={`px-3 py-1.5 pointer-coarse:py-2.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors ${
              activeCategory === cat
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/20'
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Tile Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 min-[360px]:max-md:grid-cols-3 gap-3" role="group" aria-label={`${activeCategory} tiles`}>
          {filteredTiles.map((tile) => (
            <button
              key={tile.id}
              onClick={() => onSelectTile(tile.id)}
              aria-pressed={selectedTileId === tile.id}
              className={`group flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition-all ${
                selectedTileId === tile.id
                  ? 'border-brand-500 bg-slate-800 shadow-lg shadow-brand-500/20'
                  : 'border-transparent bg-slate-800/50 hover:bg-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="w-12 h-12 rounded-lg overflow-hidden ring-1 ring-slate-900/10 shadow-xs" aria-hidden="true">
                <TileIcon tile={tile} />
              </div>
              <span className={`text-xs text-center font-medium ${
                selectedTileId === tile.id ? 'text-brand-400' : 'text-slate-400 group-hover:text-slate-200'
              }`}>
                {tile.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};