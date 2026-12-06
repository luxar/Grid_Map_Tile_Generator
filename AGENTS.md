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
- **Persistence is browser-only**: `localStorage` (inventory under the key `tilemap_inventory`) and
  JSON export and import of grids and inventory. Keep exported JSON backward compatible. Users keep
  old files, so new fields must be optional and missing fields must get defaults on import.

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
