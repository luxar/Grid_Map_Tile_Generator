import { describe, expect, it } from 'vitest';
import { mix } from '../utils/mixColor';

describe('mix', () => {
  it('goes from the first colour to the second', () => {
    expect(mix('#000a10', '#ff0a20', 0)).toBe('#000a10');
    expect(mix('#000a10', '#ff0a20', 1)).toBe('#ff0a20');
    expect(mix('#000a10', '#640a20', 0.5)).toBe('#320a18');
  });
});
