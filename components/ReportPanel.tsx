import React, { useMemo, useState } from 'react';
import { GridState, MapMode } from '../types';
import { TILES } from '../constants';
import {
  countMissingTiles,
  countRequiredTiles,
  getUsedTiles,
  isCollectableTile,
  sumCounts,
} from '../utils/billOfMaterials';
import { groupTilesBySet } from '../utils/tileGroups';
import { tilesForMode } from '../utils/mapModes';

interface ReportPanelProps {
  grid: GridState;
  inventory: Record<string, number>;
  /** Current editor mode: My Collection shows only its tile sets. */
  mode: MapMode;
  onUpdateInventory: (id: string, count: number) => void;
  onExportGrid: () => void;
  onImportGrid: () => void;
  onExportCollection: () => void;
  onImportCollection: () => void;
  onExportPng: () => void;
  onExportPdf: () => void;
  onShareLink: () => void;
  /** Set when the panel is a slide-in panel (phones and tablets): shows a close button. */
  onClose?: () => void;
  /** Set when the panel is a column (desktop): shows a button that collapses it. */
  onCollapse?: () => void;
}

export const ReportPanel: React.FC<ReportPanelProps> = ({
  grid,
  inventory,
  mode,
  onUpdateInventory,
  onExportGrid,
  onImportGrid,
  onExportCollection,
  onImportCollection,
  onExportPng,
  onExportPdf,
  onShareLink,
  onClose,
  onCollapse,
}) => {
  const [activeTab, setActiveTab] = useState<'report' | 'collection'>('report');

  // Physical pieces needed (composite tiles such as High Mud are split into their pieces)
  const counts = useMemo(() => countRequiredTiles(grid), [grid]);
  const usedTiles = useMemo(() => getUsedTiles(counts), [counts]);
  const totalTiles = useMemo(() => sumCounts(counts), [counts]);
  const totalMissingTiles = useMemo(() => countMissingTiles(counts, inventory), [counts, inventory]);

  // Collection: the mode's tiles grouped by set and category, excluding ignored and composite tiles
  const collectionTiles = useMemo(
    () => tilesForMode(TILES.filter(tile => isCollectableTile(tile.id)), mode),
    [mode]
  );
  const allTilesGrouped = useMemo(() => groupTilesBySet(collectionTiles), [collectionTiles]);

  const totalCollectionTiles = useMemo(() => {
    let total = 0;
    collectionTiles.forEach(tile => {
      const count = inventory[tile.id] || 0;
      if (typeof count === 'number' && !isNaN(count) && count > 0) {
        total += count;
      }
    });
    return total;
  }, [collectionTiles, inventory]);

  return (
    <div className="flex flex-col h-full bg-slate-900 border-l border-slate-800">
      
      {/* Tab Navigation */}
      <div className="flex border-b border-slate-800 bg-slate-900" role="group" aria-label="Panel view">
        <button
          onClick={() => setActiveTab('report')}
          aria-pressed={activeTab === 'report'}
          className={`flex-1 py-4 text-sm font-bold tracking-wide transition-colors ${
            activeTab === 'report' 
              ? 'text-brand-400 border-b-2 border-brand-400 bg-slate-800/50' 
              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
          }`}
        >
          Bill of Materials
        </button>
        <button 
          onClick={() => setActiveTab('collection')}
          aria-pressed={activeTab === 'collection'}
          className={`flex-1 py-4 text-sm font-bold tracking-wide transition-colors ${
            activeTab === 'collection' 
              ? 'text-brand-400 border-b-2 border-brand-400 bg-slate-800/50' 
              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
          }`}
        >
          My Collection
        </button>
        {onCollapse && (
          <div className="flex items-center px-1">
            <button
              id="report-collapse"
              onClick={onCollapse}
              className="w-9 h-9 shrink-0 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Collapse the bill of materials and collection"
              aria-expanded={true}
              title="Collapse this panel"
            >
              <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
        {onClose && (
          <div className="flex items-center px-1">
            <button
            onClick={onClose}
            className="w-10 h-10 shrink-0 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close the report"
          >
            <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          </div>
        )}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        
        {/* === REPORT TAB === */}
        {activeTab === 'report' && (
          <>
            <div className="p-6 border-b border-slate-800">
                <div className="flex items-start justify-between mb-2">
                    <h2 className="text-lg font-bold text-white">Total Tiles Required</h2>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="text-xs font-mono text-brand-400 bg-brand-950/60 border border-brand-500/30 px-2.5 py-1 rounded-sm font-semibold whitespace-nowrap">
                            Total: {totalTiles}
                        </span>
                        <span className={`text-xs font-mono px-2.5 py-1 rounded-sm font-semibold border whitespace-nowrap ${
                            totalMissingTiles > 0 
                                ? 'text-rose-400 bg-rose-950/60 border-rose-500/30' 
                                : 'text-emerald-400 bg-emerald-950/60 border-emerald-500/30'
                        }`}>
                            Missing: {totalMissingTiles}
                        </span>
                    </div>
                </div>
                <p className="text-sm text-slate-400">
                    Calculated based on current map layout. Red indicates shortages, yellow indicates exact match.
                </p>
            </div>
            
            <div className="p-6">
              {usedTiles.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-slate-500 opacity-50">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p>Map is empty</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {groupTilesBySet(usedTiles).map(({ set, categories }) => (
                    <section key={set} aria-label={set} className="space-y-6">
                      <h3 className="text-sm font-bold text-slate-300 pb-1 border-b border-slate-800">{set}</h3>
                      {categories.map(({ category: cat, tiles }) => (
                      <div key={cat}>
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 ml-1">{cat}</h4>
                          <div className="space-y-2">
                              {tiles.map(tile => {
                                  const needed = counts.get(tile.id) || 0;
                                  const owned = inventory[tile.id] || 0;
                                  const isMissing = needed > owned;
                                  const isExact = needed === owned;

                                  return (
                                    <div 
                                      key={tile.id} 
                                      className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                                        isMissing 
                                          ? 'bg-rose-900/10 border-rose-900/30' 
                                          : isExact 
                                            ? 'bg-yellow-950/20 border-yellow-500/30' 
                                            : 'bg-slate-800 border-slate-700/50'
                                      }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div 
                                                className="w-8 h-8 rounded-sm border border-white/10 shadow-xs shrink-0"
                                                style={{ backgroundColor: tile.bgColor }}
                                            ></div>
                                            <span className="text-sm font-medium text-slate-200">{tile.label}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className={`text-lg font-bold font-mono block leading-none ${
                                              isMissing 
                                                ? 'text-rose-400' 
                                                : isExact 
                                                  ? 'text-yellow-400' 
                                                  : 'text-brand-400'
                                            }`}>
                                                {needed}
                                            </span>
                                            <span className={`text-[10px] ${
                                              isMissing 
                                                ? 'text-rose-300/70' 
                                                : isExact 
                                                  ? 'text-yellow-300/80 font-medium' 
                                                  : 'text-slate-500'
                                            }`}>
                                                Have: {owned}
                                            </span>
                                        </div>
                                    </div>
                                  );
                              })}
                          </div>
                      </div>
                      ))}
                    </section>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* === COLLECTION TAB === */}
        {activeTab === 'collection' && (
          <>
            <div className="p-6 border-b border-slate-800">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-bold text-white">Total Tiles in Collection</h2>
                    <span className="text-xs font-mono text-brand-400 bg-brand-950/60 border border-brand-500/30 px-2.5 py-1 rounded-sm font-semibold">
                        Total: {totalCollectionTiles}
                    </span>
                </div>
                <p className="text-sm text-slate-400">
                    Enter the number of tiles you own. Your collection is saved automatically in your browser.
                </p>
            </div>

            <div className="p-6">
                <div className="space-y-10">
                  {allTilesGrouped.map(({ set, categories }) => (
                  <section key={set} aria-label={set} className="space-y-8">
                    <h3 className="text-sm font-bold text-slate-300 pb-1 border-b border-slate-800">{set}</h3>
                    {categories.map(({ category: cat, tiles: tilesInCategory }) => {
                        const catTotal = tilesInCategory.reduce((sum, t) => sum + (inventory[t.id] || 0), 0);

                        return (
                            <div key={cat}>
                                <div className="flex items-center justify-between mb-3 ml-1 sticky top-0 bg-slate-900 py-2 z-10 border-b border-slate-800/50">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                        {cat}
                                    </h4>
                                    <span className="text-[11px] font-mono text-slate-400 mr-1">
                                        {catTotal} {catTotal === 1 ? 'tile' : 'tiles'}
                                    </span>
                                </div>
                                <div className="space-y-2">
                                    {tilesInCategory.map(tile => (
                                        <div key={tile.id} className="flex items-center justify-between p-2 hover:bg-slate-800/50 rounded-lg transition-colors group">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <div 
                                                    className="w-6 h-6 rounded-sm border border-white/10 shadow-xs shrink-0"
                                                    style={{ backgroundColor: tile.bgColor }}
                                                ></div>
                                                <span className="text-sm text-slate-300 truncate group-hover:text-white transition-colors">
                                                    {tile.label}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button 
                                                    className="w-6 h-6 pointer-coarse:w-9 pointer-coarse:h-9 flex items-center justify-center rounded-sm bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
                                                    onClick={() => onUpdateInventory(tile.id, Math.max(0, (inventory[tile.id] || 0) - 1))}
                                                    aria-label={`Remove one ${tile.label}`}
                                                >
                                                    -
                                                </button>
                                                <input 
                                                    type="number" 
                                                    inputMode="numeric"
                                                    min="0"
                                                    value={inventory[tile.id] || 0}
                                                    aria-label={`${tile.label} owned`}
                                                    onChange={(e) => {
                                                        const val = parseInt(e.target.value);
                                                        onUpdateInventory(tile.id, isNaN(val) ? 0 : Math.max(0, val));
                                                    }}
                                                    className="w-12 bg-slate-950 border border-slate-700 rounded-sm px-1 py-0.5 text-center text-sm pointer-coarse:text-base text-white focus:border-brand-500 focus:outline-hidden focus:ring-1 focus:ring-brand-500/50"
                                                />
                                                <button 
                                                    className="w-6 h-6 pointer-coarse:w-9 pointer-coarse:h-9 flex items-center justify-center rounded-sm bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
                                                    onClick={() => onUpdateInventory(tile.id, (inventory[tile.id] || 0) + 1)}
                                                    aria-label={`Add one ${tile.label}`}
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                  </section>
                  ))}
                </div>
            </div>
          </>
        )}

      </div>

      {/* Footer Actions */}
      <div className="p-6 border-t border-slate-800 bg-slate-900/50">
        {activeTab === 'report' && (
            <div className="flex gap-2 mb-3">
                {[
                    { label: 'PNG', title: 'Download the map as an image', onClick: onExportPng },
                    { label: 'PDF', title: 'Download a printable PDF with the map and the bill of materials', onClick: onExportPdf },
                    { label: 'Share link', title: 'Copy a link that opens this map', onClick: onShareLink },
                ].map(action => (
                    <button
                        key={action.label}
                        onClick={action.onClick}
                        title={action.title}
                        className="flex-1 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700 text-xs font-medium"
                    >
                        {action.label}
                    </button>
                ))}
            </div>
        )}
        <div className="flex gap-3">
            {activeTab === 'report' ? (
                <>
                    <button 
                        onClick={onImportGrid}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700 text-sm font-medium"
                        title="Import JSON"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        Import Grid
                    </button>
                    <button 
                        onClick={onExportGrid}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-lg transition-colors shadow-lg shadow-brand-600/20 text-sm font-medium"
                        title="Export JSON"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Export Grid
                    </button>
                </>
            ) : (
                <>
                    <button 
                        onClick={onImportCollection}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors border border-slate-700 text-sm font-medium"
                        title="Import JSON"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        Import Collection
                    </button>
                    <button 
                        onClick={onExportCollection}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-lg transition-colors shadow-lg shadow-brand-600/20 text-sm font-medium"
                        title="Export JSON"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Export Collection
                    </button>
                </>
            )}
        </div>
      </div>
    </div>
  );
};