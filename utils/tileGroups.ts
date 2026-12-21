import { CATEGORY_SET } from '../constants';
import { TileCategory, TileDefinition, TileSet } from '../types';

const SET_ORDER = Object.values(TileSet);
const CATEGORY_ORDER = Object.values(TileCategory);

export interface CategoryGroup {
  category: TileCategory;
  tiles: TileDefinition[];
}

export interface SetGroup {
  set: TileSet;
  categories: CategoryGroup[];
}

/** Set (super section) a tile belongs to. */
export const tileSetOf = (tile: TileDefinition): TileSet => CATEGORY_SET[tile.category];

/** Categories of a set, in enum order. */
export const categoriesOfSet = (set: TileSet): TileCategory[] =>
  CATEGORY_ORDER.filter(cat => CATEGORY_SET[cat] === set);

/** Tiles of a category that the palette offers. */
export const paletteTiles = (tiles: TileDefinition[], category: TileCategory): TileDefinition[] =>
  tiles.filter(tile => tile.category === category && !tile.hidden);

/** Category shown with its set, e.g. "Civitas · Tiles". */
export const categoryLabel = (tile: TileDefinition): string => `${tileSetOf(tile)} · ${tile.category}`;

/** Sort key: set order, then category order. */
export const compareTileGroups = (a: TileDefinition, b: TileDefinition): number =>
  SET_ORDER.indexOf(tileSetOf(a)) - SET_ORDER.indexOf(tileSetOf(b)) ||
  CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category);

/**
 * Groups tiles by set, then by category, in enum order. Tiles keep their input order inside a
 * category. Empty sets and categories are left out.
 */
export const groupTilesBySet = (tiles: TileDefinition[]): SetGroup[] =>
  SET_ORDER.map(set => ({
    set,
    categories: categoriesOfSet(set)
      .map(category => ({ category, tiles: tiles.filter(t => t.category === category) }))
      .filter(group => group.tiles.length > 0),
  })).filter(group => group.categories.length > 0);
