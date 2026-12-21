import React from 'react';
import { DiagonalCut } from '../types';

const POINTS: Record<DiagonalCut, string> = {
  a: '0,0 0,100 100,100',
  b: '0,0 100,0 100,100',
  c: '100,0 100,100 0,100',
  d: '0,0 100,0 0,100',
};

/** Covers the half of the cell that a 45° tile leaves empty, in the colour of the None tile. */
export const EmptyHalf: React.FC<{ cut: DiagonalCut }> = ({ cut }) => <polygon points={POINTS[cut]} fill="#000000" />;
