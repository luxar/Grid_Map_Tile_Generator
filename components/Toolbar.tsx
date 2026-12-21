import React from 'react';
import { TILE_MAP } from '../constants';
import { CellData, EditorTool } from '../types';
import { TileIcon } from './TileIcon';

interface ToolbarProps {
  tool: EditorTool;
  onSelectTool: (tool: EditorTool) => void;
  brush: CellData;
  onRotateBrush: (delta: number) => void;
}

interface ToolInfo {
  id: EditorTool;
  label: string;
  key: string;
  hint: string;
  icon: React.ReactNode;
}

const svg = (paths: string) => (
  <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={paths} />
  </svg>
);

export const TOOLS: ToolInfo[] = [
  {
    id: 'paint',
    label: 'Paint',
    key: 'B',
    hint: 'Click or drag to place the selected tile. Click a placed tile of the same type to rotate it.',
    icon: svg('M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z'),
  },
  {
    id: 'erase',
    label: 'Eraser',
    key: 'E',
    hint: 'Click or drag to empty cells (nothing to print).',
    icon: svg('M7 21h13M5.6 14.4l8.5-8.5a2 2 0 012.8 0l3.2 3.2a2 2 0 010 2.8L11 21H8l-2.4-2.4a2.8 2.8 0 010-4.2zM9.5 10.5l6 6'),
  },
  {
    id: 'fill',
    label: 'Fill',
    key: 'G',
    hint: 'Fill the connected area of the same tile and level.',
    icon: svg('M19 11l-8-8-8.6 8.6a2 2 0 000 2.8l5.2 5.2a2 2 0 002.8 0L19 11zM5 2l5 5M2 13h15M22 20a2 2 0 11-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4z'),
  },
  {
    id: 'rect',
    label: 'Rectangle',
    key: 'U',
    hint: 'Drag to fill a rectangle with the selected tile.',
    icon: svg('M6 4h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z'),
  },
  {
    id: 'pick',
    label: 'Eyedropper',
    key: 'I',
    hint: 'Click a cell to copy its tile, rotation and level. Alt+click does this with any tool.',
    icon: svg('M2 22l1-1h3l9-9M3 21v-3l9-9M15 6l3.4-3.4a2.1 2.1 0 113 3L18 9l.4.4a2.1 2.1 0 11-3 3l-3.8-3.8a2.1 2.1 0 113-3l.4.4z'),
  },
];

export const TOOL_KEYS: Record<string, EditorTool> = Object.fromEntries(TOOLS.map(t => [t.key.toLowerCase(), t.id]));

export const Toolbar: React.FC<ToolbarProps> = ({ tool, onSelectTool, brush, onRotateBrush }) => {
  const brushTile = TILE_MAP[brush.tileId] || TILE_MAP['none'];
  const iconButton = 'w-8 h-8 pointer-coarse:w-10 pointer-coarse:h-10 shrink-0 flex items-center justify-center rounded-md transition-colors';

  return (
    <div className="flex shrink-0 items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800" role="toolbar" aria-label="Editing tools">
      {TOOLS.map(t => (
        <button
          key={t.id}
          onClick={() => onSelectTool(t.id)}
          aria-pressed={tool === t.id}
          aria-label={t.label}
          aria-keyshortcuts={t.key}
          title={`${t.label} (${t.key}): ${t.hint}`}
          className={`${iconButton} ${
            tool === t.id ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-white hover:bg-slate-700'
          }`}
        >
          {t.icon}
        </button>
      ))}

      <div className="w-px h-6 bg-slate-700 mx-1" />

      {/* Brush: selected tile with the rotation it will be placed at */}
      <button
        onClick={() => onRotateBrush(-90)}
        className={`${iconButton} text-slate-400 hover:text-white hover:bg-slate-700`}
        title="Rotate brush left (Shift+R)"
        aria-label="Rotate brush left"
        aria-keyshortcuts="Shift+R"
      >
        {svg('M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8M3 3v5h5')}
      </button>
      <div
        className="w-8 h-8 pointer-coarse:w-10 pointer-coarse:h-10 rounded-sm overflow-hidden border border-slate-600 shrink-0"
        title={`Brush: ${brushTile.label}, ${brush.rotation}°, level ${brush.height || 0}`}
        role="img"
        aria-label={`Brush: ${brushTile.label}, ${brush.rotation}°, level ${brush.height || 0}`}
      >
        <div className="w-full h-full transition-transform duration-150" style={{ transform: `rotate(${brush.rotation}deg)` }}>
          <TileIcon tile={brushTile} rotation={brush.rotation} className="w-full h-full" />
        </div>
      </div>
      <button
        onClick={() => onRotateBrush(90)}
        className={`${iconButton} text-slate-400 hover:text-white hover:bg-slate-700`}
        title="Rotate brush right (R)"
        aria-label="Rotate brush right"
        aria-keyshortcuts="R"
      >
        {svg('M21 12a9 9 0 11-9-9c2.52 0 4.93 1 6.74 2.74L21 8M21 3v5h-5')}
      </button>
      <span className="w-9 text-center text-xs font-mono text-slate-400" aria-hidden="true">{brush.rotation}°</span>
    </div>
  );
};
