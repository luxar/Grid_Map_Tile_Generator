import { renderToStaticMarkup } from 'react-dom/server';
import { CellData, GridState } from '../types';
import { TILE_MAP } from '../constants';
import { TileSvg } from '../components/TileIcon';
import { countRequiredTiles, getUsedTiles, sumCounts } from './billOfMaterials';
import { downloadBlob, safeFileName } from './download';
import { categoryLabel } from './tileGroups';
import { showInches } from './mapSizes';

export interface MapExportInfo {
  name: string;
  grid: GridState;
  tileSize: number; // inches
  inventory: Record<string, number>;
}

const MAX_CANVAS_SIDE = 8000; // px, well under browser canvas limits
// Tile pictures in the PDF list
const THUMBNAIL_PX = 96;
const THUMBNAIL_MM = 8;
const LIST_ROW_MM = 10;

const loadTileImage = ({ tileId, rotation }: CellData): Promise<HTMLImageElement> => {
  const tile = TILE_MAP[tileId] || TILE_MAP['none'];
  const markup = renderToStaticMarkup(<TileSvg tile={tile} rotation={rotation} />);
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup);
  return img.decode().then(() => img);
};

/** Small picture of a tile as a PNG data URL, for the list in the PDF. */
const tileThumbnail = async (tileId: string): Promise<string> => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = THUMBNAIL_PX;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context not available');
  ctx.drawImage(await loadTileImage({ tileId, rotation: 0 }), 0, 0, THUMBNAIL_PX, THUMBNAIL_PX);
  return canvas.toDataURL('image/png');
};

/** Draws the whole map (all elevation levels) onto a new canvas. */
export const renderMapToCanvas = async (grid: GridState, maxCellPx = 128): Promise<HTMLCanvasElement> => {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const cell = Math.max(16, Math.min(maxCellPx, Math.floor(MAX_CANVAS_SIDE / Math.max(rows, cols, 1))));

  // One image per tile and rotation: water and lava look upright whatever the rotation
  const imageKey = (c: CellData) => `${c.tileId}|${c.rotation}`;
  const kinds = Array.from(new Map(grid.flat().map(c => [imageKey(c), c])));
  const images = new Map(await Promise.all(kinds.map(async ([key, c]) => [key, await loadTileImage(c)] as const)));

  const canvas = document.createElement('canvas');
  canvas.width = cols * cell;
  canvas.height = rows * cell;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context not available');

  grid.forEach((row, r) =>
    row.forEach((c, col) => {
      const img = images.get(imageKey(c));
      if (!img) return;
      const half = cell / 2;
      ctx.save();
      ctx.translate(col * cell + half, r * cell + half);
      ctx.rotate((c.rotation * Math.PI) / 180);
      ctx.drawImage(img, -half, -half, cell, cell);
      ctx.restore();
    })
  );

  // Tile borders
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.lineWidth = Math.max(1, cell / 64);
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * cell);
    ctx.lineTo(cols * cell, r * cell);
    ctx.stroke();
  }
  for (let c = 0; c <= cols; c++) {
    ctx.beginPath();
    ctx.moveTo(c * cell, 0);
    ctx.lineTo(c * cell, rows * cell);
    ctx.stroke();
  }

  // Elevation badge on cells above level 0
  const badge = Math.round(cell * 0.28);
  ctx.font = `bold ${Math.round(badge * 0.62)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  grid.forEach((row, r) =>
    row.forEach((c, col) => {
      const height = c.height || 0;
      if (height <= 0) return;
      const x = col * cell + 3;
      const y = r * cell + 3;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.fillRect(x, y, badge, badge);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`L${height}`, x + badge / 2, y + badge / 2 + 1);
    })
  );

  return canvas;
};

export const exportMapPng = async ({ name, grid }: MapExportInfo) => {
  const canvas = await renderMapToCanvas(grid);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not create PNG');
  downloadBlob(blob, `${safeFileName(name)}.png`);
};

export const exportMapPdf = async ({ name, grid, tileSize, inventory }: MapExportInfo) => {
  // Loaded on demand so the PDF library is not part of the initial page load
  const { jsPDF } = await import('jspdf');

  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const widthIn = cols * tileSize;
  const heightIn = rows * tileSize;

  const doc = new jsPDF({ orientation: cols >= rows ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 12;

  // --- Page 1: the map ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(name || 'Untitled Map', margin, margin + 4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90);
  doc.text(
    `${cols} x ${rows} tiles  |  ${showInches(widthIn)}" x ${showInches(heightIn)}"  (${Math.round(widthIn * 2.54)} x ${Math.round(heightIn * 2.54)} cm)  |  ${new Date().toLocaleDateString()}`,
    margin,
    margin + 10
  );
  doc.setTextColor(0);

  const canvas = await renderMapToCanvas(grid, 96);
  const top = margin + 15;
  const availW = pageW - margin * 2;
  const availH = pageH - top - margin;
  const scale = Math.min(availW / canvas.width, availH / canvas.height);
  const imgW = canvas.width * scale;
  const imgH = canvas.height * scale;
  doc.addImage(canvas.toDataURL('image/png'), 'PNG', margin + (availW - imgW) / 2, top, imgW, imgH);

  // --- Page 2+: bill of materials ---
  const counts = countRequiredTiles(grid);
  const usedTiles = getUsedTiles(counts);
  const thumbnails = await Promise.all(usedTiles.map(tile => tileThumbnail(tile.id)));

  doc.addPage('a4', 'portrait');
  const listW = doc.internal.pageSize.getWidth();
  const listH = doc.internal.pageSize.getHeight();
  const colX = { tile: margin, category: margin + 66, needed: listW - margin - 60, owned: listW - margin - 32, missing: listW - margin };
  let y = margin + 4;

  const header = () => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Tile', colX.tile, y);
    doc.text('Category', colX.category, y);
    doc.text('Needed', colX.needed, y, { align: 'right' });
    doc.text('Owned', colX.owned, y, { align: 'right' });
    doc.text('Missing', colX.missing, y, { align: 'right' });
    doc.setDrawColor(180);
    doc.line(margin, y + 2, listW - margin, y + 2);
    y += 9;
    doc.setFont('helvetica', 'normal');
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('Bill of Materials', margin, y);
  y += 10;
  header();

  let totalMissing = 0;
  usedTiles.forEach((tile, i) => {
    if (y > listH - margin - 10) {
      doc.addPage('a4', 'portrait');
      y = margin + 4;
      header();
    }
    const needed = counts.get(tile.id) || 0;
    const owned = inventory[tile.id] || 0;
    const missing = Math.max(0, needed - owned);
    totalMissing += missing;

    // The text is centred on the picture
    doc.addImage(thumbnails[i], 'PNG', colX.tile, y - 1.1 - THUMBNAIL_MM / 2, THUMBNAIL_MM, THUMBNAIL_MM);
    doc.setFontSize(9);
    doc.text(tile.label, colX.tile + THUMBNAIL_MM + 3, y);
    doc.setTextColor(110);
    doc.text(categoryLabel(tile), colX.category, y);
    doc.setTextColor(0);
    doc.text(String(needed), colX.needed, y, { align: 'right' });
    doc.text(String(owned), colX.owned, y, { align: 'right' });
    if (missing > 0) doc.setTextColor(200, 30, 60);
    doc.text(String(missing), colX.missing, y, { align: 'right' });
    doc.setTextColor(0);
    y += LIST_ROW_MM;
  });

  if (usedTiles.length === 0) {
    doc.setFontSize(9);
    doc.text('The map is empty.', colX.tile, y);
    y += 6;
  }

  doc.setDrawColor(180);
  doc.line(margin, y - 3, listW - margin, y - 3);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Total', colX.tile, y + 2);
  doc.text(String(sumCounts(counts)), colX.needed, y + 2, { align: 'right' });
  doc.text(String(totalMissing), colX.missing, y + 2, { align: 'right' });

  doc.save(`${safeFileName(name)}.pdf`);
};
