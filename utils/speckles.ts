/**
 * Random dots over a 100×100 tile, as zero-length lines to draw with a round line cap. The same seed always
 * gives the same dots. They keep `margin` away from the tile edges, so that none is cut there.
 */
export const speckles = (count: number, seed: number, margin = 1.5): string => {
  let state = seed;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return margin + (state / 2147483647) * (100 - 2 * margin);
  };
  return Array.from({ length: count }, () => `M${random().toFixed(1)} ${random().toFixed(1)} h0`).join(' ');
};
