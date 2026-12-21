import React from 'react';
import { TILE_MAP } from '../constants';
import { GridState, MapMode } from '../types';
import { MAP_MODES, MODE_CONFIG } from '../utils/mapModes';
import { showInches } from '../utils/mapSizes';
import { useDialog } from '../utils/useDialog';
import { MapPreview } from './MapPreview';
import { TileIcon } from './TileIcon';

interface VendorModalProps {
  isOpen: boolean;
  /** Vendor of the map that is open now. */
  currentMode: MapMode;
  /** The open map, kept from the last visit. */
  map: { name: string; grid: GridState; tileSize: number };
  /** Whether the open map has tiles placed (picking a vendor that resets the map replaces it). */
  hasWork: boolean;
  onChoose: (mode: MapMode) => void;
  /** Closed without choosing: keep the current vendor and map. */
  onClose: () => void;
}

/** A few typical tiles of each vendor, shown as a preview on its card. */
const PREVIEW_TILES: Record<MapMode, string[]> = {
  [MapMode.CUSTOM]: ['road_t', 'channel_x', 'civitas_sunken_plaza'],
  [MapMode.FABRICATORS]: ['road_t', 'channel_x', 'lava_channel_x'],
  [MapMode.CIVITAS]: ['civitas_tile_t', 'civitas_tile_x', 'civitas_sunken_plaza'],
  [MapMode.DRAGONS_REST]: ['dragons_corner', 'dragons_straight', 'dragons_water_bridge'],
  [MapMode.LUMOS]: ['lumos_plate_1_aa', 'lumos_plate_5_cc', 'lumos_plate_6x4'],
};

const details = (mode: MapMode): string[] => {
  const config = MODE_CONFIG[mode];
  if (!config.resetsMap) {
    return [
      'Place tiles of every type, from every vendor, on the same map.',
      'You can switch to Custom at any time: your map is kept as it is.',
    ];
  }
  return [
    `${config.sets.join(', ')} tiles only.`,
    `${config.tileSize}" tiles on a ${config.cols} × ${config.rows} grid (${showInches(config.cols * config.tileSize)}" × ${showInches(config.rows * config.tileSize)}").`,
  ];
};

// Mounted only while open
export const VendorModal: React.FC<VendorModalProps> = ({ isOpen, ...props }) =>
  isOpen ? <VendorDialog {...props} /> : null;

const VendorDialog: React.FC<Omit<VendorModalProps, 'isOpen'>> = ({ currentMode, map, hasWork, onChoose, onClose }) => {
  const dialogRef = useDialog<HTMLDivElement>(true, onClose);
  const rows = map.grid.length, cols = map.grid[0]?.length ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/70 backdrop-blur-xs"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="vendor-title"
        aria-describedby="vendor-intro"
        className="w-full max-w-3xl max-h-[90dvh] flex flex-col bg-slate-900 border border-slate-700 rounded-t-xl sm:rounded-xl shadow-2xl"
      >
        <div className="p-4 sm:p-6 border-b border-slate-800 flex justify-between items-start gap-4">
          <div>
            <h2 id="vendor-title" className="text-xl font-bold text-white">Which vendor are you designing for?</h2>
            <p id="vendor-intro" className="text-sm text-slate-400 mt-1">
              The vendor decides which tiles you can place, the grid size and the tile size.
              You can change it later with the Vendor selector above the tile palette.
            </p>
          </div>
          <button onClick={onClose} className="w-10 h-10 shrink-0 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors" aria-label={`Close and keep ${currentMode}`} title="Close (Esc): keep the current vendor">
            <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {hasWork && (
            <>
              <button
                onClick={onClose}
                className="w-full flex items-center gap-4 p-4 mb-5 rounded-xl border-2 border-brand-500 bg-brand-950/40 hover:bg-brand-950/70 text-left transition-colors"
              >
                <MapPreview grid={map.grid} maxWidth={130} maxHeight={100} />
                <span className="min-w-0 space-y-1">
                  <span className="block text-xs font-bold uppercase tracking-wider text-brand-300">Current map</span>
                  <span className="block text-lg font-bold text-white truncate">{map.name || 'Untitled Map'}</span>
                  <span className="block text-sm text-slate-300">{currentMode} · {cols} × {rows} grid · {map.tileSize}" tiles</span>
                  <span className="block text-sm font-medium text-brand-300">Continue where you left off</span>
                </span>
              </button>
              <h3 className="text-sm font-bold text-slate-300 mb-3">Or choose a vendor</h3>
            </>
          )}
          <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Vendors">
            {MAP_MODES.map(mode => {
              const isCurrent = mode === currentMode;
              const startsBlank = MODE_CONFIG[mode].resetsMap && !isCurrent;
              return (
                <button
                  key={mode}
                  onClick={() => onChoose(mode)}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={`flex flex-col items-start gap-3 p-4 rounded-xl border-2 text-left transition-colors ${
                    isCurrent
                      ? 'border-brand-500 bg-slate-800'
                      : 'border-slate-700 bg-slate-800/50 hover:border-slate-500 hover:bg-slate-800'
                  }`}
                >
                  <div className="flex gap-1.5" aria-hidden="true">
                    {PREVIEW_TILES[mode].map(id => TILE_MAP[id] && (
                      <div key={id} className="w-10 h-10 rounded-md overflow-hidden ring-1 ring-slate-900/20">
                        <TileIcon tile={TILE_MAP[id]} />
                      </div>
                    ))}
                  </div>
                  <span className="flex items-center gap-2">
                    <span className="text-lg font-bold text-white">{mode}</span>
                    {isCurrent && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-300 bg-brand-950/60 border border-brand-500/30 px-1.5 py-0.5 rounded-sm">Current map</span>
                    )}
                  </span>
                  <span className="space-y-1.5 text-sm text-slate-300">
                    {details(mode).map(line => <span key={line} className="block">{line}</span>)}
                  </span>
                  {isCurrent && hasWork && <span className="text-xs text-brand-300">Keeps your current map.</span>}
                  {startsBlank && (
                    <span className={`text-xs ${hasWork ? 'text-rose-300' : 'text-slate-500'}`}>
                      {hasWork ? 'Replaces your current map with a blank one (asks first).' : 'Starts a blank map of this size.'}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
