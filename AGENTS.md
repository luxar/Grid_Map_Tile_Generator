# AGENTS.md

Guidance for AI coding agents working on **TileMap Architect** (repo: `Grid_Map_Tile_Generator`).

## What this project is

A browser app for planning tabletop maps built from **FDM 3D-printable terrain tiles**, mainly the
**Fabricator's Lair** Epic-scale Modular Ground System (Grimdark Gothic and Grimdark Industrial sets).
The user paints a grid with tiles and gets a print list. The list compares the tiles the layout needs
with the tiles the user already owns, so they print only what is missing.

## Hard constraints

- **Static SPA only.** It is hosted free on **GitHub Pages**. Do not add a backend, server-side rendering,
  API routes, databases, secrets or paid services. Everything must work as static files from `dist/`.
- **Must also run locally**: `npm run dev` for development and `npm run preview` for the production build.
- **Relative paths.** `vite.config.ts` uses `base: './'` so the site works under
  `https://<user>.github.io/Grid_Map_Tile_Generator/` and from any local path. Keep it, and do not
  write absolute asset URLs (`/foo.png`). Import assets or use relative paths.
- **No client-side router that needs server rewrites.** GitHub Pages cannot rewrite unknown paths to
  `index.html`. If routing is ever needed, use hash routing.
- **Persistence is browser-only**: `localStorage` (`tilemap_map` autosaves the open map,
  `tilemap_inventory` the collection), JSON export and import of grids and inventory, and share links
  (`#map=...`). Keep all of these backward compatible: users keep old files and links. New fields must be
  optional, missing fields must get defaults, and the share format is versioned (`v`). Add a new
  version instead of changing v1.
- Heavy, rarely used code (PDF and PNG export, `jspdf`, `react-dom/server`) is loaded with dynamic
  `import()` so it stays out of the initial bundle. Keep it that way.

## Stack

- React 18 + TypeScript (strict, `noUnusedLocals` and `noUnusedParameters` on), built with Vite 5.
- Tailwind is loaded from the **CDN** in `index.html`, with an inline `tailwind.config` that adds the
  `slate-750/850/950`, `brand-*` and `grid-cols-15` / `grid-rows-12` extensions. There is no PostCSS
  setup, so put custom Tailwind theme values in that inline config.
- No test framework and no linter are configured. `npm run build` (`tsc && vite build`) is the check:
  it must pass before you commit.

## Commands

```bash
npm install
npm run dev       # dev server, http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve dist/, http://localhost:4173
```

## Layout

Everything sits at the repo root. There is no `src/` folder.

| Path | Role |
|---|---|
| `index.html` | Entry HTML, Tailwind CDN and config, scrollbar styles |
| `index.tsx` | React mount |
| `App.tsx` | App state: grid, selected tile, rotation and height, undo history, inventory, import/export, modals |
| `types.ts` | `TileCategory`, `TileDefinition`, `CellData` (`tileId`, `rotation`, `height?`), `GridState`, `TileHistoryEntry` |
| `constants.ts` | `TILES` catalogue, `TILE_MAP` lookup, `DEFAULT_COLS` (15), `DEFAULT_ROWS` (12), `DEFAULT_TILE` |
| `components/MapGrid.tsx` | Renders the grid and handles paint, rotate and drag |
| `components/TilePalette.tsx` | Tile picker grouped by category |
| `components/TileIcon.tsx` | SVG artwork for each `iconType` |
| `components/ReportPanel.tsx` | Bill of materials, owned collection, missing counts |
| `components/ResizeModal.tsx`, `HelpModal.tsx` | Modals |
| `utils/billOfMaterials.ts` | Pieces needed per tile, composite and ignored tiles, missing counts |
| `utils/exportMap.tsx` | PNG and printable PDF export (map drawn on a canvas; PDF with jsPDF). Loaded on demand |
| `utils/shareLink.ts` | Encode and decode a map in a `#map=` share link |
| `utils/download.ts` | `downloadBlob`, `safeFileName` |
| `.github/workflows/deploy.yml` | Builds and deploys to GitHub Pages on every push to `main` |

## Adding a new tile (most common task)

1. Add an entry to `TILES` in `constants.ts`, under its category: a unique snake_case `id`, a `label`,
   a `category`, `bgColor`, `fgColor` and an `iconType`.
2. If the tile needs new artwork, add a case for the new `iconType` in `components/TileIcon.tsx`. Draw it
   for rotation 0; rotation is applied by the grid. Reuse an existing `iconType` when the shape matches,
   as the lava channels do with the channel icons.
3. Add a new `TileCategory` in `types.ts` only for a genuinely new family. The palette and report group
   tiles by category.
4. **Never rename or remove an existing tile `id`.** Saved grids and inventories reference ids, so a
   renamed id breaks users' files. To retire a tile, keep its id and handle it gracefully.
5. Tile labels should follow the names used in the Fabricator's Lair sets, so users can match them to
   their STL files.

## Composite and virtual tiles (bill of materials rules)

Some palette tiles are not a single printed piece. The report must count the physical pieces.

- **`high_mud` = 1 × `mud` + 1 × `tile_riser`.** It is a Mud tile on top of a Tile Riser.
  In the bill of materials it adds to `mud` and `tile_riser` and is not listed itself. It counts as
  2 in "Total Tiles Required". It is hidden from "My Collection" because nobody prints a "High Mud".
  Owned `mud` and `tile_riser` stock covers it.
- **Ignored tiles** (`IGNORED_TILES`) are never counted or shown in the collection: `none` (empty
  cell), plus `channel_long_l_aux_1` and `channel_long_l_aux_2`. The aux tiles are filler cells for
  the multi-cell `channel_long_l` piece, which is counted once.
- Both rules live in **`utils/billOfMaterials.ts`** (`IGNORED_TILES`, `COMPOSITE_TILES`,
  `countRequiredTiles`). The report panel and the PDF export both use it. To add a composite tile,
  add one entry to `COMPOSITE_TILES`; do not special-case tile ids elsewhere.
- **Elevation (0–3) is unrelated to risers. This is by design.** `CellData.height` describes which
  level of a multi-level map a cell belongs to. The editor fades cells that are not on the selected
  level. It must **not** add `tile_riser` (or anything else) to the bill of materials. The Tile Riser
  applies only to the mud tiles, through `high_mud`.

## Conventions

- Function components with `React.FC<Props>` and named exports. `App` is the only default export.
- Conventional commit messages (`feat:`, `fix:`, `refactor:`, `chore:`), optionally scoped,
  e.g. `feat(report): ...`.
- UI text is in English.
- Use a dark theme with `slate` colours, in line with the existing components.

## Known gotchas

- `index.html` contains an `importmap` pointing to esm.sh with React 19. It is a leftover from the
  original AI Studio prototype. Vite bundles React 18 from `node_modules` and ignores it. Do not add
  dependencies through the import map; add them to `package.json`.
- `migrated_prompt_history/` has a filename containing `:`, which Windows cannot check out. On Windows
  it shows up as a deleted file in `git status`. Do not commit that deletion by accident: stage files
  explicitly instead of `git add -A` / `git commit -a`.
- There is no `.gitignore` yet. Never commit `node_modules/` or `dist/`. The CI builds `dist/` itself.
- `package-lock.json` is not committed; the workflow uses `npm install`, not `npm ci`.
- GitHub Pages must be set to **Settings → Pages → Source: GitHub Actions** for the deploy to work.
