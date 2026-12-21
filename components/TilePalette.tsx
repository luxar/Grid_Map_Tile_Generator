import React, { useMemo, useState } from 'react';
import { TILES } from '../constants';
import { MapMode, TileCategory, TileSet } from '../types';
import { MAP_MODES, MODE_CONFIG } from '../utils/mapModes';
import { categoriesOfSet, paletteTiles } from '../utils/tileGroups';
import { FitReport } from '../utils/tileFit';
import { FitChecker } from './FitChecker';
import { TileIcon } from './TileIcon';

interface TilePaletteProps {
  selectedTileId: string;
  onSelectTile: (id: string) => void;
  /** Current editor mode: decides which tile sets are shown. */
  mode: MapMode;
  /** The user picked another mode in the dropdown (the app asks before switching). */
  onRequestMode: (mode: MapMode) => void;
  /** Opens the in-app changelog. */
  onShowChangelog: () => void;
  /** Set when the palette is a slide-in panel (phones): shows a close button. */
  onClose?: () => void;
  /** Fit checker switch, at the bottom of the palette. */
  checkerEnabled: boolean;
  onToggleChecker: (enabled: boolean) => void;
  fitReport: FitReport | null;
}

export const TilePalette: React.FC<TilePaletteProps> = ({ selectedTileId, onSelectTile, mode, onRequestMode, onShowChangelog, onClose, checkerEnabled, onToggleChecker, fitReport }) => {
  const sets = MODE_CONFIG[mode].sets;
  const [chosenSet, setActiveSet] = useState<TileSet>(sets[0]);
  // A mode can hide the chosen set: fall back to the mode's first set
  const activeSet = sets.includes(chosenSet) ? chosenSet : sets[0];
  // Last category chosen in each set, so switching sets back and forth restores it
  const [categoryBySet, setCategoryBySet] = useState<Partial<Record<TileSet, TileCategory>>>({});

  const categories = useMemo(() => categoriesOfSet(activeSet), [activeSet]);
  const activeCategory = categoryBySet[activeSet] ?? categories[0];
  const setActiveCategory = (cat: TileCategory) =>
    setCategoryBySet(prev => ({ ...prev, [activeSet]: cat }));

  const filteredTiles = useMemo(() => {
    return paletteTiles(TILES, activeCategory);
  }, [activeCategory]);

  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800">
      <div className="p-4 border-b border-slate-800 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span id="palette-title" className="sr-only">Tools</span>
          <p className="flex flex-wrap items-center gap-x-2 text-lg font-bold leading-tight text-white" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-pulse shrink-0"></span>
            TileMap Architect
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[11px] font-mono text-slate-500">v{__APP_VERSION__}</span>
            <button
              onClick={onShowChangelog}
              className="flex items-center gap-1 px-1.5 py-0.5 pointer-coarse:py-1.5 rounded-sm text-[11px] font-medium text-slate-400 hover:text-brand-300 hover:bg-slate-800 transition-colors"
              title="What's new in each version"
            >
              <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Changelog
            </button>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <label htmlFor="mode-select" className="text-xs font-semibold text-slate-400">Vendor</label>
            <select
              id="mode-select"
              value={mode}
              onChange={(e) => onRequestMode(e.target.value as MapMode)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg px-2 py-1 pointer-coarse:py-2 focus:outline-hidden focus:border-brand-500 text-xs pointer-coarse:text-base font-medium cursor-pointer transition-colors"
            >
              {MAP_MODES.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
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

      {/* Set Tabs (super sections), only when the mode shows more than one set */}
      {sets.length > 1 && (
      <div className="flex flex-wrap p-2 gap-1 border-b border-slate-800" role="group" aria-label="Tile sets">
        {sets.map((set) => (
          <button
            key={set}
            onClick={() => setActiveSet(set)}
            aria-pressed={activeSet === set}
            className={`flex-1 px-3 py-2 pointer-coarse:py-3 text-sm font-bold rounded-lg whitespace-nowrap transition-colors ${
              activeSet === set
                ? 'bg-slate-700 text-white ring-1 ring-brand-500/60'
                : 'bg-slate-800/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            {set}
          </button>
        ))}
      </div>
      )}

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
        <div className="grid grid-cols-2 min-[360px]:max-md:grid-cols-3 gap-3" role="group" aria-label={`${activeSet} ${activeCategory} tiles`}>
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

      <FitChecker enabled={checkerEnabled} onToggle={onToggleChecker} report={fitReport} />
    </div>
  );
};
