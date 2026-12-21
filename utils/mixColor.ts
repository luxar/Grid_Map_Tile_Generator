/** Colour between two #rrggbb colours: a at t = 0, b at t = 1. */
export const mix = (a: string, b: string, t: number): string => {
  const channel = (i: number) => {
    const from = parseInt(a.slice(i, i + 2), 16), to = parseInt(b.slice(i, i + 2), 16);
    return Math.round(from + (to - from) * t).toString(16).padStart(2, '0');
  };
  return `#${channel(1)}${channel(3)}${channel(5)}`;
};
