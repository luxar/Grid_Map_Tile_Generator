import React from 'react';
import { ALL_STONES, StonePaths } from '../utils/mudStones';

/** Stones and grit over mud. The colours are translucent, so they suit light mud, dark mud and the hills. */
export const MudStones: React.FC<{ stones?: StonePaths }> = ({ stones = ALL_STONES }) => (
  <>
    <path d={stones.grit} fill="none" stroke="black" strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />
    <path d={stones.shadows} fill="black" fillOpacity="0.35" />
    <path d={stones.dark} fill="#c9bdb4" fillOpacity="0.32" />
    <path d={stones.pale} fill="#c9bdb4" fillOpacity="0.5" />
  </>
);
