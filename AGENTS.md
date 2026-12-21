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
  version instead of changing v1. The map's `mode` is such an optional field (autosave and grid
  JSON); data without it, and share links (v1 has no mode), open in Custom mode.
- Heavy, rarely used code (PDF and PNG export, `jspdf`, `react-dom/server`) is loaded with dynamic
  `import()` so it stays out of the initial bundle. Keep it that way.

## Stack

- React 18 + TypeScript (strict, `noUnusedLocals` and `noUnusedParameters` on), built with Vite 5.
- **Tailwind CSS 4**, compiled by the `@tailwindcss/vite` plugin from `index.css`. Custom theme values
  (`slate-750/850/950`, the `brand-*` scale) go in the `@theme` block there. It scans the sources
  automatically, so class names must appear whole in the code (`'bg-brand-600'`, never
  `` `bg-${colour}-600` ``). Use Tailwind 4 names: `shrink-0`, `shadow-xs`, `rounded-sm`,
  `outline-hidden`, `backdrop-blur-xs`.
- **Vitest** for unit tests (`tests/*.test.ts`, Node environment, no DOM) and **ESLint 10** with
  `typescript-eslint` and `eslint-plugin-react-hooks` (`eslint.config.js`).
- Before you commit, `npm run lint`, `npm test` and `npm run build` must all pass. CI runs the same
  three steps and does not deploy if one fails. Lint allows no warnings.
- Keep logic that can be tested out of components, in `utils/`, and add tests for it.

## Commands

```bash
npm install
npm run dev       # dev server, http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve dist/, http://localhost:4173
npm run lint      # ESLint, fails on any warning
npm test          # Vitest, once (npm run test:watch to keep it running)
```

## Layout

Everything sits at the repo root. There is no `src/` folder.

| Path | Role |
|---|---|
| `index.html` | Entry HTML: meta description, favicon, Open Graph / Twitter link preview tags |
| `index.css` | Tailwind entry: `@theme` colours, Tailwind 3 compatibility defaults, scrollbar styles |
| `index.tsx` | React mount |
| `favicon.svg` | Favicon (bundled by Vite) |
| `public/og-image.png` | Link preview image (1200×630), copied to `dist/` unchanged |
| `App.tsx` | App state: selected tile, brush rotation, elevation, active tool, inventory, shortcuts, import/export, modals |
| `types.ts` | `TileSet` (Fabricators, Civitas, The Dragon's Rest, Lumos), `MapMode` (the same four plus Custom), `TileCategory`, `TileDefinition` (`lineColor?` for road dashes, `waveColor?` for channel waves, `crackColor?` and `crustColor?` for lava, `cut?` for 45° tiles that draw one half of the artwork), `CellData` (`tileId`, `rotation`, `height?`), `GridState`, `EditorTool` |
| `constants.ts` | `TILES` catalogue, `TILE_MAP` lookup, `CATEGORY_SET` (category → set), `DEFAULT_COLS` (15), `DEFAULT_ROWS` (12), `DEFAULT_TILE` |
| `utils/tileGroups.ts` | Group tiles by set and category (palette tabs, report, collection, PDF) |
| `utils/mapModes.ts` | `MODE_CONFIG` per mode: sets shown, `resetsMap` (Custom does not: it only shows every tile), clear tile, grid size and tile size on switch; `tilesForMode`, `isMapMode` |
| `components/MapGrid.tsx` | Renders the grid; pointer input (mouse, pen, touch) by coordinates, cursor preview, rectangle drag, zoom and pan (pinch on touch) |
| `components/Toolbar.tsx` | Tool buttons (`TOOLS`, `TOOL_KEYS` shortcuts) and the brush preview with rotation |
| `components/TilePalette.tsx` | Mode dropdown and tile picker grouped by set and category (only the mode's sets) |
| `components/TileIcon.tsx` | SVG artwork for each `iconType` |
| `components/CopperRoadArt.tsx` | Artwork of the Fabricators roads I, L, T, X and End, Bridge Start and Uphill (`copper_road_*` icon types), and of the industry roads (`copper_ind_road_*`) |
| `components/CopperChannelArt.tsx` | Artwork of the Fabricators channels and lava channels (`copper_channel_*` icon types) |
| `components/CopperParts.tsx` | Crossed copper squares and handrail shared by the roads, channels and trenches |
| `components/DockArt.tsx` | Artwork of the Fabricators docks and lava docks (`dock_*` icon types) |
| `components/MetalArt.tsx` | Artwork of the Fabricators Metal and Industrial floors (`MetalFloor` also draws the metal of the trenches) |
| `components/TrenchArt.tsx` | Artwork of the Fabricators trenches (`trench_*`) |
| `components/MudEdgeArt.tsx` | Artwork of `mud_half`, `mud_quarter` and `mud_3quarter`: wavy edge that meets the tile sides in the middle |
| `components/MudStones.tsx`, `utils/mudStones.ts` | Stones over the mud of the mud tiles, hills and trenches |
| `components/ConcreteSpeckles.tsx`, `utils/speckles.ts` | Dots of the unpolished concrete (docks and the Concrete tile) |
| `utils/tileFit.ts`, `components/FitChecker.tsx` | Fit checker: `FIT_RULES` says what each side of a tile shows (road, pavement, water, mud...), `checkFit` finds the joints that do not match, and the Long L cells that are not in a complete 2×2 block (`incomplete`). The switch is kept in `localStorage` `tilemap_checker` |
| `components/EmptyHalf.tsx` | Covers the empty half of 45° tiles |
| `components/LiquidSurface.tsx`, `utils/liquidPattern.ts` | Waves on water, cracks and crust on lava. They stay upright on turned tiles, so `TileIcon` and `TileSvg` need the cell's `rotation` |
| `components/CivitasArt.tsx` | Artwork of the Civitas tiles (`civitas_*` icon types) |
| `components/PavementParts.tsx` | Kerb, pavers, joints and corner plates shared by the Civitas and Dragon's Rest artwork |
| `components/DragonsRestArt.tsx` | Artwork of The Dragon's Rest tiles (`dragons_*` icon types; `dragons_45a_*` to `45d_*` are the square shapes cut along a diagonal, the empty half painted black) |
| `utils/lumosPlates.ts`, `components/LumosArt.tsx` | Lumos Concretium Fields plates: the shape of each plate (`LUMOS_PLATES`) gives both its artwork (`lumos_*` icon types) and its fit rules |
| `components/ReportPanel.tsx` | Bill of materials, owned collection, missing counts |
| `components/ResizeModal.tsx`, `HelpModal.tsx`, `ModeModal.tsx` | Modals (`ModeModal` confirms a mode switch) |
| `components/VendorModal.tsx` | "Which vendor?" dialog shown on every page load (not for `#map=` links). Offers the autosaved map first ("Current map"); a vendor that would replace it asks through `ModeModal` |
| `components/MapPreview.tsx` | Small picture of a whole map |
| `components/ChangelogModal.tsx` | In-app "What's new": loads `CHANGELOG.md?raw` on demand and renders it |
| `utils/mixColor.ts` | `mix`: colour between two hex colours, for shading made of slices |
| `utils/changelog.ts` | Parse `CHANGELOG.md` (versions, groups, items, inline bold/code/links) |
| `components/OverflowMenu.tsx` | "⋯" menu for the header actions on phones and tablets |
| `utils/billOfMaterials.ts` | Pieces needed per tile, composite and ignored tiles, missing counts |
| `utils/exportMap.tsx` | PNG and printable PDF export (map drawn on a canvas; PDF with jsPDF). Loaded on demand |
| `utils/shareLink.ts` | Encode and decode a map in a `#map=` share link |
| `utils/mapReducer.ts` | Grid + undo/redo reducer (whole-grid snapshots, strokes, 100-step limit) |
| `utils/mapTools.ts` | Flood fill, rectangle and line (drag gap filling) helpers |
| `utils/mapData.ts` | `normalizeCell` / `normalizeGrid` / `normalizeInventory`: validate loaded files, autosave and links |
| `utils/touchGesture.ts` | Touch maths: pinch zoom, and when a single touch becomes a stroke |
| `utils/useMediaQuery.ts` | `useMediaQuery` and the `TABLET_QUERY` / `DESKTOP_QUERY` breakpoints |
| `utils/keyboard.ts` | `isTypingTarget` (skip shortcuts while typing), `isActivatableTarget` (leave Space/Enter to buttons) |
| `utils/useDialog.ts` | Modal behaviour: focus in, Tab trap, Escape, focus back |
| `tests/` | Vitest unit tests (reducer, tools, bill of materials, data validation, share links) |
| `eslint.config.js` | ESLint flat config |
| `utils/mapSizes.ts` | Resize presets: `LEGION_IMPERIALIS_PRESETS` (table sizes in feet), `gridForTable`, `MAX_GRID_CELLS` |
| `utils/download.ts` | `downloadBlob`, `safeFileName` |
| `.github/workflows/deploy.yml` | Lint, test, build and deploy to GitHub Pages on every push to `main` |
| `.github/workflows/release.yml` | Creates a GitHub Release when a `vX.Y.Z` tag is pushed |
| `CHANGELOG.md` | User-facing change history, one section per version; shown in the app by the Changelog button |
| `globals.d.ts` | Type of `__APP_VERSION__` |

## Adding a new tile (most common task)

1. Add an entry to `TILES` in `constants.ts`, under its category: a unique snake_case `id`, a `label`,
   a `category`, `bgColor`, `fgColor` and an `iconType`.
2. If the tile needs new artwork, add a case for the new `iconType` in `components/TileIcon.tsx`. Draw it
   for rotation 0; rotation is applied by the grid. Reuse an existing `iconType` when the shape matches,
   as the lava channels do with the channel icons
   (`lineColor` sets the colour of the dashed centre line; it defaults to `bgColor`).
3. Add a new `TileCategory` in `types.ts` only for a genuinely new family, and assign it to a
   `TileSet` in `CATEGORY_SET` (`constants.ts`). The palette, report and PDF group tiles by set
   (Fabricators, Civitas, The Dragon's Rest, Lumos) and then by category. A new maker or range gets a new `TileSet`.
   Category names are display text only; saved data stores tile ids, never categories.
   Add the sides of every new tile to `utils/tileFit.ts` (a test checks that none is missing).
4. **Never rename or remove an existing tile `id`.** Saved grids and inventories reference ids, so a
   renamed id breaks users' files. To retire a tile, keep its entry and set `hidden: 'retired'` (Dirt, Industry);
   `hidden: 'palette'` hides a tile from the palette only (Tile Riser).
5. Tile labels should follow the names used in the maker's sets (Fabricator's Lair, Civitas, The Dragon's Rest, Lumos), so
   users can match them to their STL files.

## Composite and virtual tiles (bill of materials rules)

Some palette tiles are not a single printed piece. The report must count the physical pieces.

- **`high_mud` = 1 × `mud` + 1 × `tile_riser`.** It is a Mud tile on top of a Tile Riser.
  In the bill of materials it adds to `mud` and `tile_riser` and is not listed itself. It counts as
  2 in "Total Tiles Required". It is hidden from "My Collection" because nobody prints a "High Mud".
  Owned `mud` and `tile_riser` stock covers it.
- **Ignored tiles** (`IGNORED_TILES`) are never counted or shown in the collection: `none` (empty
  cell), plus the `*_aux_1` / `*_aux_2` tiles of `channel_long_l` and `lava_channel_long_l`. The aux
  tiles are filler cells for the multi-cell Long L pieces, which are counted once. A new multi-cell
  piece needs its aux tiles added here.
- Both rules live in **`utils/billOfMaterials.ts`** (`IGNORED_TILES`, `COMPOSITE_TILES`,
  `countRequiredTiles`). The report panel and the PDF export both use it. To add a composite tile,
  add one entry to `COMPOSITE_TILES`; do not special-case tile ids elsewhere.
- **Elevation (0–3) is unrelated to risers. This is by design.** `CellData.height` describes which
  level of a multi-level map a cell belongs to. The editor fades cells that are not on the selected
  level. It must **not** add `tile_riser` (or anything else) to the bill of materials. The Tile Riser
  applies only to the mud tiles, through `high_mud`.

## Editor and undo history

- Every grid change goes through `mapReducer` (`utils/mapReducer.ts`). Keep it pure; do not mutate
  the grid. Copy only the rows and cells that change, so unchanged cells keep their object identity:
  undo snapshots stay cheap and the memoised cells in `MapGrid` skip re-rendering.
- One user action is one undo step. A drag is wrapped in `strokeStart` / `strokeEnd`; a single
  `apply` outside a stroke (fill, rectangle) is its own step. Reset and resize can be undone too.
- Clear Map (`reset`) and new cells from `resize` use the mode's `clearTile` (Sidewalk, Tile X in
  Civitas mode, Foundation in The Dragon's Rest mode, or Plate 6 in Lumos mode). A mode switch is a `replace`: a blank grid of the mode's size as one undo step;
  undo restores the grid but not the mode or tile size. `load` (import, share link) clears history.
- The eraser sets cells to `none`, which the bill of materials ignores.
- Single-letter shortcuts are listed in `TOOLS` (`components/Toolbar.tsx`); `R` rotates the brush,
  `+` `-` `0` zoom, Space pans. Check new shortcuts against these and use `isTypingTarget`.
- Global shortcuts are off while a dialog is open. Space pans only when the focus is not on a
  button or link (`isActivatableTarget`).
- Refs that window listeners read (`rectRef`, `propsRef`, ...) must not be written during render
  (the `react-hooks/refs` lint rule). Update them in a layout effect, or in the handler together
  with the state when an event that comes right after must see the new value (see `setRect`).

## Touch and small screens

- The app works on phones and tablets. Layout: below `md` (768 px) the palette and the report are
  slide-in panels; from `md` to `lg` (1024 px) only the report is; from `lg` it is the
  three-column desktop layout, which must not change (except that the report column can be
  collapsed to a narrow strip; the choice is kept in `localStorage` `tilemap_report_collapsed`). Below `lg` Resize, Clear and Help are in
  the `OverflowMenu`. `App.tsx` renders each panel once and switches its classes; when a panel is a
  slide-in it is a dialog (`useDialog`) and global shortcuts are off.
- The map uses **Pointer Events** only (no mouse or touch events). One finger uses the active tool;
  a single touch waits up to `TOUCH_DELAY_MS` or `TAP_SLOP_PX` before it starts, so a second finger
  can turn it into a two-finger pan and pinch-zoom without painting a cell. A second finger ends a
  stroke (one undo step) and drops a rectangle. Any new tool must work with a tap as well as with
  `Enter`.
- `touch-action: none` is set on the map scroller only. Do not disable page zoom in the viewport.
- Use the `pointer-coarse:` variant for bigger touch targets (about 40 px) and `text-base` on
  inputs (iOS zooms into fields under 16 px). Use `dvh` heights and `env(safe-area-inset-*)`.

## Accessibility

- The map is keyboard-operable: it is a focusable `role="application"` element. Arrows move the
  cursor (the same `hover` state the mouse uses), `Enter` applies the tool, `Alt+Enter` picks, and
  the rectangle tool takes two `Enter` presses. An `aria-live` region announces the cell. Any new
  tool must also work from `Enter`.
- Toggle buttons (tools, palette, panel tabs, Fit) set `aria-pressed`. Icon-only buttons need an
  `aria-label`; fields need a `<label htmlFor>` or `aria-label`. Decorative SVGs get `aria-hidden`.
- Modals use `useDialog` and `role="dialog"` + `aria-modal` + `aria-labelledby`.

## Versioning and releases

The app follows [Semantic Versioning](https://semver.org/). Its "public API" is the user's data:
saved map and collection JSON files, `localStorage` (`tilemap_map`, `tilemap_inventory`), `#map=`
share links and tile ids.

| Bump | When | Examples |
|---|---|---|
| **MAJOR** | Old saved files, autosaves or share links stop loading or lose content | Removing or renaming a tile id, dropping support for share format v1 |
| **MINOR** | New features, compatible with existing data | New tool, new tile or category, export format, share format v2 that still reads v1 |
| **PATCH** | Fixes and small changes with no new feature | Bug fixes, label, colour or icon tweaks, docs, CI, refactors |

Avoid MAJOR changes: the hard constraints above ask for backward compatibility. Under 1.0.0 (history
before December 2026) breaking changes were allowed in minor versions.

- **`package.json` `version` is the single source of truth.** Vite injects it as `__APP_VERSION__`
  (declared in `globals.d.ts`), and the header shows it.
- **`CHANGELOG.md`** follows Keep a Changelog. Every user-visible change adds a line under
  `## [Unreleased]` in the same commit, in the section `Added`, `Changed`, `Fixed` or `Removed`.
  Write for users, not about code.
- **Tags** are annotated, `vX.Y.Z`, on the release commit. Pushing a tag runs
  `.github/workflows/release.yml`, which checks the tag matches `package.json` and creates a GitHub
  Release with that version's changelog section. Deployment does not depend on tags.

To release (from a clean `main`):

1. In `CHANGELOG.md`, rename `## [Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD`, add a new empty
   `## [Unreleased]` above it, and update the compare links at the bottom.
2. `npm version X.Y.Z --no-git-tag-version` (updates `package.json`).
3. Stage both files explicitly and commit `chore(release): vX.Y.Z`.
4. `git tag -a vX.Y.Z -m "vX.Y.Z"` and `git push origin main --follow-tags`.

Do not use plain `npm version` with git tagging: on Windows the tree is never clean (see the `:` file
gotcha below), so it refuses to run.

## Conventions

- Function components with `React.FC<Props>` and named exports. `App` is the only default export.
- Conventional commit messages (`feat:`, `fix:`, `refactor:`, `chore:`), optionally scoped,
  e.g. `feat(report): ...`.
- UI text is in English.
- Use a dark theme with `slate` colours, in line with the existing components.

## Known gotchas

- The Open Graph tags in `index.html` use absolute `https://luxar.github.io/Grid_Map_Tile_Generator/`
  URLs, because link preview crawlers need them. This is the only exception to the relative-paths
  rule. If the repo or Pages URL changes, update them. Regenerate `public/og-image.png` (1200×630)
  when the UI changes a lot.
- Vitest is pinned to 3.x: Vitest 4+ needs Vite 6 or later.
- `migrated_prompt_history/` has a filename containing `:`, which Windows cannot check out. On Windows
  it shows up as a deleted file in `git status`. Do not commit that deletion by accident: stage files
  explicitly instead of `git add -A` / `git commit -a`.
- Never commit `node_modules/` or `dist/` (both are in `.gitignore`). The CI builds `dist/` itself.
- `package-lock.json` is not committed; the workflow uses `npm install`, not `npm ci`.
- GitHub Pages must be set to **Settings → Pages → Source: GitHub Actions** for the deploy to work.
