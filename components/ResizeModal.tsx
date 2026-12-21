import React, { useState } from 'react';
import { gridForTable, showInches, LEGION_IMPERIALIS_PRESETS, MAX_GRID_CELLS } from '../utils/mapSizes';
import { useDialog } from '../utils/useDialog';

interface ResizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (rows: number, cols: number, tileSize: number) => void;
  currentRows: number;
  currentCols: number;
  currentTileSize: number;
  /** Default size of the open vendor, applied by the Legacy preset. */
  legacy: { rows: number; cols: number; tileSize: number; vendor: string };
}

// The dialog is only mounted while open, so each opening starts from the current map size
export const ResizeModal: React.FC<ResizeModalProps> = ({ isOpen, ...props }) =>
  isOpen ? <ResizeDialog {...props} /> : null;

const ResizeDialog: React.FC<Omit<ResizeModalProps, 'isOpen'>> = ({
  onClose,
  onConfirm,
  currentRows,
  currentCols,
  currentTileSize,
  legacy,
}) => {
  const [rows, setRows] = useState(currentRows);
  const [cols, setCols] = useState(currentCols);
  const [tileSize, setTileSize] = useState(currentTileSize);
  const dialogRef = useDialog<HTMLDivElement>(true, onClose);

  // Presets fill in the fields; nothing changes until Apply Changes
  const presets = [
    {
      name: 'Legacy',
      detail: `${Number(((legacy.cols * legacy.tileSize) / 12).toFixed(1))}' × ${Number(((legacy.rows * legacy.tileSize) / 12).toFixed(1))}'`,
      title: `${legacy.vendor} default: ${legacy.cols} × ${legacy.rows} tiles of ${legacy.tileSize}"`,
      ...legacy,
    },
    ...LEGION_IMPERIALIS_PRESETS.map(p => ({
      name: p.name,
      detail: `${p.widthFt}' × ${p.heightFt}'`,
      title: `Legion Imperialis ${p.name}: ${p.widthFt}' × ${p.heightFt}' table, with ${tileSize}" tiles`,
      tileSize,
      ...gridForTable(p.widthFt, p.heightFt, tileSize),
    })),
  ];

  const totalWidth = cols * tileSize;
  const totalHeight = rows * tileSize;
  const totalWidthFt = (totalWidth / 12).toFixed(1);
  const totalHeightFt = (totalHeight / 12).toFixed(1);
  const totalWidthCm = (totalWidth * 2.54).toFixed(0);
  const totalHeightCm = (totalHeight * 2.54).toFixed(0);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/70 backdrop-blur-xs">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="resize-title" className="w-full max-w-md max-h-[90dvh] overflow-y-auto pb-[env(safe-area-inset-bottom)] sm:pb-0 bg-slate-900 border border-slate-700 rounded-t-xl sm:rounded-xl shadow-2xl transform transition-all">
        <div className="p-6 border-b border-slate-800">
          <h2 id="resize-title" className="text-xl font-bold text-white">Resize Grid</h2>
          <p className="text-sm text-slate-400 mt-1">
            Define the grid layout and physical tile dimensions.
          </p>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-2">
            <div id="resize-presets" className="text-sm font-medium text-slate-300">Presets</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-labelledby="resize-presets">
              {presets.map(p => {
                const active = p.cols === cols && p.rows === rows && p.tileSize === tileSize;
                return (
                  <button
                    key={p.name}
                    type="button"
                    aria-pressed={active}
                    title={p.title}
                    onClick={() => { setCols(p.cols); setRows(p.rows); setTileSize(p.tileSize); }}
                    className={`px-2 py-2 pointer-coarse:py-3 rounded-lg border text-left transition-colors ${
                    active ? 'border-brand-500 bg-slate-800 text-white' : 'border-slate-700 bg-slate-800/50 text-slate-300 hover:border-slate-500 hover:bg-slate-800'
                  }`}
                  >
                    <span className="block text-sm font-semibold">{p.name}</span>
                    <span className="block text-xs text-slate-400">{p.detail}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500">Vanguard, Battlefront and Warfront are Legion Imperialis table sizes, filled with tiles of the size below.</p>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="resize-cols" className="text-sm font-medium text-slate-300">Width (Columns)</label>
              <input 
                type="number" 
                min="1" 
                max={MAX_GRID_CELLS}
                id="resize-cols"
                value={cols}
                onChange={(e) => setCols(Math.max(1, Math.min(MAX_GRID_CELLS, parseInt(e.target.value) || 1)))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-brand-500 focus:outline-hidden focus:ring-1 focus:ring-brand-500/50"
              />
            </div>
            
            <div className="space-y-2">
              <label htmlFor="resize-rows" className="text-sm font-medium text-slate-300">Height (Rows)</label>
              <input 
                type="number" 
                min="1" 
                max={MAX_GRID_CELLS}
                id="resize-rows"
                value={rows}
                onChange={(e) => setRows(Math.max(1, Math.min(MAX_GRID_CELLS, parseInt(e.target.value) || 1)))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-brand-500 focus:outline-hidden focus:ring-1 focus:ring-brand-500/50"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="resize-tile-size" className="text-sm font-medium text-slate-300">Tile Size (Inches)</label>
            <div className="flex items-center gap-3">
               <input 
                type="number" 
                min="1" 
                max="24"
                step="any"
                id="resize-tile-size"
                value={tileSize}
                onChange={(e) => setTileSize(Math.max(1, Math.min(24, parseFloat(e.target.value) || 1)))}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white focus:border-brand-500 focus:outline-hidden focus:ring-1 focus:ring-brand-500/50"
              />
              <span className="text-sm text-slate-500 whitespace-nowrap">square inches</span>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50">
             <div className="text-xs text-slate-400 uppercase font-bold tracking-wider mb-2">Total Dimensions</div>
             <div className="flex flex-col gap-1">
                 <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-white">{showInches(totalWidth)}" x {showInches(totalHeight)}"</span>
                    <span className="text-sm text-slate-400">({totalWidthFt}' x {totalHeightFt}')</span>
                 </div>
                 <div className="text-sm text-slate-500 font-mono">
                    {totalWidthCm} cm x {totalHeightCm} cm
                 </div>
             </div>
          </div>
        </div>

        <div className="p-6 border-t border-slate-800 bg-slate-900/50 flex justify-end gap-3 rounded-b-xl">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={() => onConfirm(rows, cols, tileSize)}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-brand-600/20 transition-all hover:scale-105 active:scale-95"
          >
            Apply Changes
          </button>
        </div>
      </div>
    </div>
  );
};