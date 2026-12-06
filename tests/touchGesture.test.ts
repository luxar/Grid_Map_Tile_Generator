import { describe, expect, it } from 'vitest';
import {
  distance,
  midpoint,
  pinchZoom,
  shouldStartStroke,
  TAP_SLOP_PX,
  TOUCH_DELAY_MS,
} from '../utils/touchGesture';

describe('distance and midpoint', () => {
  it('measures between two fingers', () => {
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    expect(midpoint({ x: 0, y: 10 }, { x: 20, y: 30 })).toEqual({ x: 10, y: 20 });
  });
});

describe('pinchZoom', () => {
  it('scales the cell size with the finger spread', () => {
    expect(pinchZoom(40, 100, 200)).toBe(80);
    expect(pinchZoom(40, 100, 50)).toBe(20);
  });

  it('keeps the size when a distance is zero', () => {
    expect(pinchZoom(40, 0, 100)).toBe(40);
    expect(pinchZoom(40, 100, 0)).toBe(40);
  });
});

describe('shouldStartStroke', () => {
  it('waits while the finger is still and recent', () => {
    expect(shouldStartStroke({ dx: 1, dy: 1, elapsedMs: TOUCH_DELAY_MS - 1 })).toBe(false);
  });

  it('starts once the finger moves past the slop', () => {
    expect(shouldStartStroke({ dx: TAP_SLOP_PX + 1, dy: 0, elapsedMs: 0 })).toBe(true);
  });

  it('starts once the delay has passed', () => {
    expect(shouldStartStroke({ dx: 0, dy: 0, elapsedMs: TOUCH_DELAY_MS })).toBe(true);
  });
});
