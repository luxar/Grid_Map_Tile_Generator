import React from 'react';
import { useDialog } from '../utils/useDialog';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const Key: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <kbd className="px-1.5 py-0.5 bg-slate-800 rounded-sm border border-slate-700 font-mono text-xs text-amber-300">{children}</kbd>
);

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  const dialogRef = useDialog<HTMLDivElement>(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/70 backdrop-blur-xs" onClick={onClose}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
        className="w-full max-w-2xl max-h-[90dvh] flex flex-col bg-slate-900 border border-slate-700 rounded-t-xl sm:rounded-xl shadow-2xl transform transition-all"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 sm:p-6 border-b border-slate-800 flex justify-between items-center">
          <h2 id="help-title" className="text-xl font-bold text-white flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-6 w-6 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            How to Use
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors" aria-label="Close help" title="Close (Esc)">
            <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto min-h-0 flex-1">
            {/* Section 1: Drawing */}
            <div className="flex gap-4">
                <div className="shrink-0 w-10 h-10 rounded-full bg-brand-900/30 flex items-center justify-center text-brand-400 font-bold border border-brand-500/30">1</div>
                <div>
                    <h3 className="text-lg font-medium text-white mb-1">Design Your Map</h3>
                    <ul className="list-disc list-inside text-slate-300 space-y-1 text-sm marker:text-slate-600">
                        <li><strong>Select a Tile:</strong> Choose from the categories in the left sidebar (Terrain, Roads, Channels, etc.).</li>
                        <li><strong>Paint <Key>B</Key>:</strong> Click or drag to place the selected tile. Click a placed tile of the same type to rotate it 90 degrees.</li>
                        <li><strong>Rotate before placing:</strong> Press <Key>R</Key> (or <Key>Shift+R</Key> to go the other way). The cursor previews the tile with its rotation.</li>
                        <li><strong>Eraser <Key>E</Key>:</strong> Click or drag to empty cells. Empty cells are not in the print list.</li>
                        <li><strong>Fill <Key>G</Key>:</strong> Replace a connected area of the same tile and level.</li>
                        <li><strong>Rectangle <Key>U</Key>:</strong> Drag to fill a rectangle. <Key>Esc</Key> cancels.</li>
                        <li><strong>Eyedropper <Key>I</Key>:</strong> Copy a cell's tile, rotation and level. <Key>Alt</Key>+click does it with any tool.</li>
                        <li><strong>Checker:</strong> Turn on the switch at the bottom of the tile palette to mark in red the joints that do not fit. In Fabricators, roads, channels, trenches, water and lava must go on in the next tile, open water and lava need docks around them, and mud only touches mud, with a hill between low and high mud. The four cells of a Channel Long L (the bend, Aux 1 above and beside it, Aux 2 in the corner between them) go together, with Sidewalk outside the bend. Metal, also the metal part of the trench and mud tiles, counts as Sidewalk. In Civitas, roads must meet roads. In The Dragon&apos;s Rest, the grey road must meet grey road, also at the corners. In Lumos, roads must have the same width on both sides of the joint, and a kerb at the edge of a plate needs a road in front.</li>
                        <li><strong>Undo / Redo:</strong> <Key>Ctrl+Z</Key> and <Key>Ctrl+Y</Key>. A whole drag is one step.</li>
                        <li><strong>Keyboard only:</strong> <Key>Tab</Key> to the map, move with the arrow keys (<Key>Shift</Key> moves 5 cells) and press <Key>Enter</Key> to use the tool. With the rectangle tool, press <Key>Enter</Key> on two corners.</li>
                        <li><strong>Zoom:</strong> <Key>Ctrl</Key>+wheel, <Key>+</Key> / <Key>-</Key>, or <Key>0</Key> to fit. <strong>Pan:</strong> scroll, <Key>Space</Key>+drag or middle-mouse drag.</li>
                        <li><strong>Touch screens:</strong> one finger uses the selected tool (tap or drag). Two fingers move the map and pinch to zoom. Use the Eyedropper tool to copy a cell. The <strong>Tiles</strong> and <strong>Report</strong> buttons open the side panels on small screens.</li>
                    </ul>
                </div>
            </div>

            {/* Section 2: Management */}
            <div className="flex gap-4">
                <div className="shrink-0 w-10 h-10 rounded-full bg-indigo-900/30 flex items-center justify-center text-indigo-400 font-bold border border-indigo-500/30">2</div>
                <div>
                    <h3 className="text-lg font-medium text-white mb-1">Manage Resources</h3>
                    <ul className="list-disc list-inside text-slate-300 space-y-1 text-sm marker:text-slate-600">
                        <li><strong>Bill of Materials:</strong> The right panel automatically calculates all the tiles needed for your current layout.</li>
                        <li><strong>Inventory Tracking:</strong> Switch to the "My Collection" tab to enter the tiles you already own.</li>
                        <li><strong>Missing Items:</strong> In the report view, tiles you lack will be highlighted in <span className="text-rose-400">red</span>.</li>
                    </ul>
                </div>
            </div>

             {/* Section 3: Tools */}
             <div className="flex gap-4">
                <div className="shrink-0 w-10 h-10 rounded-full bg-emerald-900/30 flex items-center justify-center text-emerald-400 font-bold border border-emerald-500/30">3</div>
                <div>
                    <h3 className="text-lg font-medium text-white mb-1">Tools & Exports</h3>
                    <ul className="list-disc list-inside text-slate-300 space-y-1 text-sm marker:text-slate-600">
                        <li><strong>Vendor:</strong> Pick Fabricators, Civitas, The Dragon&apos;s Rest, Lumos or Custom above the tile palette. A vendor sets the grid and tile size, the tile Clear Map uses, and which tiles are shown. Switching to a vendor other than Custom asks first and clears the map; Custom keeps the map and shows every tile.</li>
                        <li><strong>Current map:</strong> Your map is saved in this browser as you work. When you come back, choose &quot;Current map&quot; to continue it.</li>
                        <li><strong>Resize:</strong> Change the grid dimensions using the "Resize Map" button. Presets set the vendor&apos;s usual size (Legacy) or a Legion Imperialis table: Vanguard (3&apos; × 4&apos;), Battlefront (6&apos; × 4&apos;) or Warfront (9&apos; × 4&apos;).</li>
                        <li><strong>Save Work:</strong> Use "Export Grid" to save your layout as a JSON file to your computer.</li>
                        <li><strong>Import:</strong> Load a previously saved grid to continue working.</li>
                    </ul>
                </div>
            </div>
        </div>

        <div className="p-4 sm:p-6 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-6 border-t border-slate-800 bg-slate-900/50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium rounded-lg border border-slate-700 transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};