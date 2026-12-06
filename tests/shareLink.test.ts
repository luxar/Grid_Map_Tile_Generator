import { describe, expect, it } from 'vitest';
import { decodeMap, encodeMap } from '../utils/shareLink';
import { GridState } from '../types';

describe('share links', () => {
  it('round-trips a map', async () => {
    const grid: GridState = [
      [{ tileId: 'mud', rotation: 90, height: 1 }, { tileId: 'sea', rotation: 270, height: 3 }],
      [{ tileId: 'none', rotation: 0, height: 0 }, { tileId: 'mud', rotation: 180, height: 0 }],
    ];
    const code = await encodeMap('My map', 4, grid);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/); // safe in a URL hash
    const shared = await decodeMap(code);
    expect(shared).toEqual({ name: 'My map', tileSize: 4, grid });
  });

  it('rejects damaged links', async () => {
    await expect(decodeMap('not-a-map')).rejects.toThrow();
  });
});
