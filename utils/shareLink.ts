// Share a map through the URL hash (#map=...), so links work on static hosting
// (GitHub Pages) without a backend. The payload is compressed JSON, base64url-encoded.
//
// Format v1: { v: 1, n: name, s: tileSize, w: columns, t: [tileIds], c: [cells] }
// Each cell is one number: tileIndex * 16 + (rotation / 90) * 4 + height.
// Tile ids travel in the payload (not indexes into TILES), so links keep working
// when tiles are added or reordered.

import { GridState } from '../types';

export const SHARE_HASH_PREFIX = '#map=';

export interface SharedMap {
  name: string;
  tileSize: number;
  /** Untrusted: validate before use. */
  grid: unknown;
}

const pipe = async (bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

const toBase64Url = (bytes: Uint8Array) => {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = (text: string) => {
  const base64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, ch => ch.charCodeAt(0));
};

export const encodeMap = async (name: string, tileSize: number, grid: GridState): Promise<string> => {
  const ids = Array.from(new Set(grid.flat().map(c => c.tileId)));
  const index = new Map(ids.map((id, i) => [id, i]));
  const cells = grid.flat().map(
    c => (index.get(c.tileId) || 0) * 16 + (Math.round(c.rotation / 90) % 4) * 4 + Math.min(3, c.height || 0)
  );
  const payload = JSON.stringify({ v: 1, n: name, s: tileSize, w: grid[0]?.length || 0, t: ids, c: cells });
  return toBase64Url(await pipe(new TextEncoder().encode(payload), new CompressionStream('deflate-raw')));
};

export const decodeMap = async (code: string): Promise<SharedMap> => {
  const json = new TextDecoder().decode(await pipe(fromBase64Url(code), new DecompressionStream('deflate-raw')));
  const data = JSON.parse(json);
  if (data?.v !== 1 || !Array.isArray(data.t) || !Array.isArray(data.c) || !(data.w > 0)) {
    throw new Error('Unsupported share link');
  }
  const width: number = data.w;
  const grid: { tileId: unknown; rotation: number; height: number }[][] = [];
  (data.c as number[]).forEach((value, i) => {
    const row = Math.floor(i / width);
    (grid[row] ||= []).push({
      tileId: data.t[Math.floor(value / 16)],
      rotation: (Math.floor(value / 4) % 4) * 90,
      height: value % 4,
    });
  });
  return {
    name: typeof data.n === 'string' ? data.n : '',
    tileSize: typeof data.s === 'number' ? data.s : 0,
    grid,
  };
};

export const buildShareUrl = (code: string) =>
  `${window.location.origin}${window.location.pathname}${window.location.search}${SHARE_HASH_PREFIX}${code}`;
