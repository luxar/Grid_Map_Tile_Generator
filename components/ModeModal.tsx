import React from 'react';
import { TILE_MAP } from '../constants';
import { MapMode } from '../types';
import { MODE_CONFIG } from '../utils/mapModes';
import { showInches } from '../utils/mapSizes';
import { useDialog } from '../utils/useDialog';

interface ModeModalProps {
  /** The mode the user picked; null when the dialog is closed. */
  targetMode: MapMode | null;
  onConfirm: (mode: MapMode) => void;
  onCancel: () => void;
}

// Mounted only while open
export const ModeModal: React.FC<ModeModalProps> = ({ targetMode, ...props }) =>
  targetMode ? <ModeDialog targetMode={targetMode} {...props} /> : null;

const ModeDialog: React.FC<Omit<ModeModalProps, 'targetMode'> & { targetMode: MapMode }> = ({
  targetMode,
  onConfirm,
  onCancel,
}) => {
  const dialogRef = useDialog<HTMLDivElement>(true, onCancel);
  const config = MODE_CONFIG[targetMode];
  const tileLabel = TILE_MAP[config.clearTile]?.label ?? config.clearTile;
  const widthIn = config.cols * config.tileSize;
  const heightIn = config.rows * config.tileSize;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/70 backdrop-blur-xs"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="mode-title" aria-describedby="mode-description" className="w-full max-w-md max-h-[90dvh] overflow-y-auto pb-[env(safe-area-inset-bottom)] sm:pb-0 bg-slate-900 border border-slate-700 rounded-t-xl sm:rounded-xl shadow-2xl">
        <div className="p-6 border-b border-slate-800">
          <h2 id="mode-title" className="text-xl font-bold text-white">Switch vendor to {targetMode}?</h2>
          <p className="text-sm text-slate-400 mt-1">{config.description}</p>
        </div>

        <div id="mode-description" className="p-6 space-y-3 text-sm text-slate-300">
          <ul className="list-disc list-inside space-y-1.5 marker:text-slate-600">
            <li>
              The map is <strong className="text-rose-400">cleared</strong> and filled with <strong>{tileLabel}</strong>.
            </li>
            <li>
              The grid becomes <strong>{config.cols} × {config.rows}</strong> tiles of <strong>{config.tileSize}"</strong>
              {' '}({showInches(widthIn)}" × {showInches(heightIn)}", {Math.round(widthIn * 2.54)} cm × {Math.round(heightIn * 2.54)} cm).
            </li>
            <li>
              The tile palette and My Collection show {config.sets.length > 1 ? 'every tile set' : `only ${config.sets.join(', ')} tiles`}.
              Your collection counts are kept.
            </li>
          </ul>
          <p className="text-slate-500">You can undo the map change with Ctrl+Z. Export the map first if you want to keep a copy.</p>
        </div>

        <div className="p-6 border-t border-slate-800 bg-slate-900/50 flex justify-end gap-3 rounded-b-xl">
          <button
            onClick={onCancel}
            className="px-4 py-2 pointer-coarse:min-h-10 text-sm font-medium text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onConfirm(targetMode)}
            className="px-4 py-2 pointer-coarse:min-h-10 bg-brand-600 hover:bg-brand-500 text-white text-sm font-medium rounded-lg shadow-lg shadow-brand-600/20 transition-colors"
          >
            Switch vendor
          </button>
        </div>
      </div>
    </div>
  );
};
