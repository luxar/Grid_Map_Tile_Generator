import { describe, expect, it } from 'vitest';
import { inRects, peakLines, spansAt, uprightInside, waveLines } from '../utils/liquidPattern';

const vertical = inRects([[30, 0, 70, 100]]);

describe('liquid patterns', () => {
  it('sees the liquid where the turned tile shows it', () => {
    const topOnly = inRects([[30, 0, 70, 50]]);
    expect(uprightInside(topOnly, 0)(50, 10)).toBe(true);
    // Clockwise: the top edge goes to the right, the bottom and the left
    expect(uprightInside(topOnly, 90)(90, 50)).toBe(true);
    expect(uprightInside(topOnly, 90)(10, 50)).toBe(false);
    expect(uprightInside(topOnly, 180)(50, 90)).toBe(true);
    expect(uprightInside(topOnly, 270)(10, 50)).toBe(true);
    expect(uprightInside(topOnly, -90)(10, 50)).toBe(true);
  });

  it('keeps clear of the banks and reaches the tile edges', () => {
    expect(spansAt(vertical, 50, 5, 4)).toEqual([[34, 66]]);
    expect(spansAt(uprightInside(vertical, 90), 50, 5, 4)).toEqual([[0, 100]]);
    expect(spansAt(uprightInside(vertical, 90), 20, 5, 4)).toEqual([]);
  });

  it('draws the same level waves for both directions of a straight channel', () => {
    expect(waveLines(uprightInside(vertical, 180))).toBe(waveLines(vertical));
    const across = waveLines(uprightInside(vertical, 90));
    expect(across).toBe(waveLines(uprightInside(vertical, 270)));
    expect(across.startsWith('M0 ')).toBe(true);
  });

  it('draws dock waves only on the water', () => {
    const right = inRects([[30, 0, 100, 100]]);
    const xs = Array.from(peakLines(right).matchAll(/M(-?\d+)/g), m => Number(m[1]));
    expect(xs.length).toBeGreaterThan(0);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(30);
    expect(peakLines(inRects([]))).toBe('');
  });
});
