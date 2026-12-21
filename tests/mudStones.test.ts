import { describe, expect, it } from 'vitest';
import { ALL_STONES, smoothLine, stonePaths } from '../utils/mudStones';

const numbers = (path: string) => (path.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe('stonePaths', () => {
  it('keeps every stone inside the tile, so that none is cut at its edge', () => {
    for (const path of [ALL_STONES.pale, ALL_STONES.dark, ALL_STONES.shadows]) {
      expect(Math.min(...numbers(path))).toBeGreaterThan(0);
      expect(Math.max(...numbers(path))).toBeLessThan(100);
    }
  });

  it('keeps only the stones that fit whole in an area', () => {
    const { pale, dark } = stonePaths([[0, 0], [50, 0], [50, 100], [0, 100]]);
    const xs = numbers(`${pale} ${dark}`).filter((_, i) => i % 2 === 0);
    expect(xs.length).toBeGreaterThan(0);
    expect(Math.max(...xs)).toBeLessThan(50);
  });
});

describe('smoothLine', () => {
  it('starts and ends exactly on the first and last points', () => {
    const { path, points } = smoothLine([[50, 0], [70, 30], [30, 60], [50, 100]]);
    expect(path.startsWith('M50 0 ')).toBe(true);
    expect(path.endsWith(' 50 100')).toBe(true);
    expect(points[0]).toEqual([50, 0]);
    expect(points[points.length - 1]).toEqual([50, 100]);
  });
});
