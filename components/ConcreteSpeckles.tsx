import React from 'react';
import { speckles } from '../utils/speckles';

const SMALL = speckles(90, 4217);
const LARGE = speckles(28, 9091);

/** Light grey dots of unpolished concrete, over a whole tile. */
export const ConcreteSpeckles: React.FC = () => (
  <g fill="none" stroke="#d3d6d0" strokeLinecap="round">
    <path d={SMALL} strokeWidth="1" />
    <path d={LARGE} strokeWidth="1.7" />
  </g>
);
