import { describe, expect, it } from 'vitest';
import { speckles } from '../utils/speckles';

describe('speckles', () => {
  it('gives the same dots for the same seed', () => {
    expect(speckles(20, 7)).toBe(speckles(20, 7));
    expect(speckles(20, 7)).not.toBe(speckles(20, 8));
  });

  it('keeps every dot away from the tile edges', () => {
    const numbers = speckles(200, 7, 2).replace(/h0/g, '').match(/[\d.]+/g)!.map(Number);
    expect(numbers).toHaveLength(400);
    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(2);
    expect(Math.max(...numbers)).toBeLessThanOrEqual(98);
  });
});
