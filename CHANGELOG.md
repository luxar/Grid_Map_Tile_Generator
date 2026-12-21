# Changelog

All notable changes to TileMap Architect are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/). What counts as a breaking change for this app is
explained in [AGENTS.md](AGENTS.md#versioning-and-releases).

Versions before 1.0.0 were tagged after the fact, by grouping the existing commit history.

## [Unreleased]

## [1.7.0] - 2026-12-21

### Added
- New vendor **Lumos**, with the basic tiles of **Concretium Fields**: 30 plates of 112.5 mm, on a 13 × 10 grid. The
  Checker knows them: roads must have the same width on both sides of a joint, and a kerb at the edge of a plate
  needs a road in front.

## [1.6.2] - 2026-12-21

### Fixed
- In the **Checker**, metal (the **Metal** tile and the metal part of the trench and mud tiles) now counts as
  Sidewalk. The tile next to it keeps its own rules: an open road or channel, open water, lava or mud against metal
  is marked again.

## [1.6.1] - 2026-12-21

### Fixed
- The **Checker** no longer checks the **Metal** tile or the metal part of the trench and mud tiles (Half,
  Quarter...): metal can go next to anything. The mud part of those tiles is still checked.

## [1.6.0] - 2026-12-21

### Added
- **Checker**, a switch at the bottom of the tile palette. When it is on, the joints between tiles that do not fit
  are marked in red on the map. In **Fabricators**, roads (normal and industrial), channels and trenches must go on
  or have an End, open water and lava need docks around them, and mud only touches mud, with a hill between low and
  high mud. The four cells of a Channel Long L go together, with Sidewalk outside the bend. In **Civitas**, roads must meet roads. In **The Dragon's Rest**, the grey road must
  meet grey road, also at the corners, and the water channels must go on.
- When you come back to the page, the vendor dialog shows your **current map** first, with a picture of it, so you can
  continue where you left off.
- **Lava** tile: a whole tile of lava, to fill the space between lava docks.

### Changed
- The bill of materials in the **PDF** shows a small picture of each tile.
- The water or lava of **Dock U** and **Lava Dock U** goes three quarters into the tile.
- Choosing another vendor when the page opens asks before it replaces the map you were working on.

### Fixed
- A change made just before you close or reload the page is no longer lost.

## [1.5.0] - 2026-12-21

### Added
- Fabricator's Lair **45° tiles** that fill half a cell, cut along the diagonal: Sidewalk, Road I (A and B),
  Road L, Road X and Channel I (A and B). The halves of Road T and Road End are the same shapes, so they are
  not repeated.
- **Lava Docks** (L Ext, L Int, I, U and Lava Dock to Channel): the docks with lava instead of water.
- **Concrete** tile in Industry: the unpolished concrete of the docks.

### Changed
- **Bill of Materials** and **My Collection** show a small picture of each tile instead of a colour.
- Fabricator's Lair **Road I**, **L**, **T**, **X** and **End** have a wider road and a narrower copper edging
  made of crossed squares, with a metal drain along it. Road End has a square end.
- **Bridge Start** and **Uphill** follow the same style, with copper handrails and a road that gets lighter as
  it climbs. Uphill has its handrails on the outside.
- **Industrial roads** (Ind. Road I, L, T, X and End) have the same copper edging, with a thin riveted copper strip
  instead of the drain and a yellow centre line. Rows of rivets cross the road, and Ind. Road End has a
  square end.
- **Channels** and **Lava Channels** have the narrow copper edging of the roads and concrete banks with
  reinforcing ribs, with the water or lava down the centre. The End pieces have a square end, and the
  footbridges are two rows of copper plates with handrails.
- The palette has a **Water** section with Sea, the channels and the docks, and a **Lava** section with the lava
  channels and the lava docks. They replace Channel, Lava Channel and Dock.
- **Docks** are unpolished concrete over three quarters of the tile, with a darker quay along the
  water, and their water is a darker blue with white peaked waves. In saved maps some of them may need turning.
- **Dock 2 Channel** is now called **Dock to Channel**: a dock with a channel that opens into it, where the light
  blue of the channel turns into the dark blue of the dock.
- **Sea** has the same dark blue and the same peaked waves as the docks.
- Waves and lava always look upright, however the tile is turned: Sea, Channels, Lava Channels, Docks and the
  water tiles of The Dragon's Rest.
- **Sidewalk** shows the joints between its slabs.
- **Trenches** are walkways of crossed metal plates, like the footbridges, with a metal handrail along the mud.
  Trench End has a square end. The metal floor of the wide trenches and of the Mud tiles has the finer grid of Metal.
- **Mud**, High Mud, the mud hills and the mud of the trenches have loose stones.
- **Mud Half**, **Quarter** and **3 Quarter** end in a wavy edge with splashes of mud on the metal, instead of a
  straight cut. So does the hill of **Trench to Mud Hill** where it meets the metal.
- **Metal** has a finer grid, and **Industrial** has large riveted copper plates with a fan behind a round grille.
- **Tile Riser** is no longer in the palette, because it is only used under High Mud. It is still counted and
  listed in My Collection.

### Removed
- **Dirt** and **Industry** (the factory) are no longer in the palette. Saved maps that use them still show and
  count them.

## [1.4.1] - 2026-12-21

### Changed
- **Civitas** tiles (Tile I, T, X and Sunken Plaza) are redrawn on the light beige pavement of
  The Dragon's Rest, with slab joints at 1/3 and 2/3 of the tile. The roads have a kerb and solid yellow
  lines along their edges instead of a dashed centre line.
- Civitas **Sunken Plaza** has a darker floor and a terrace with its own stairs on two sides, around the
  exit ramp. Its top stairs split left and right, and its left stairs turn down.

## [1.4.0] - 2026-12-20

### Added
- New vendor **The Dragon's Rest** (Terraforma Epicminium), with 6" tiles on a 10 × 8 grid. Clear Map
  fills the map with Foundation.
- Its 18 tiles: **Streets** (Corner, Corner Rev, Corner Square, Foundation, Straight), **Water
  Run-off** (End, Middle, Bridge) and ten **45° Tiles**. There is one tile per shape, not one per
  numbered variant. A 45° tile fills half a cell and the other half stays empty.
- **Resize Map** has size presets: **Legacy** (the vendor's usual size) and the Legion Imperialis
  tables **Vanguard** (3' × 4'), **Battlefront** (6' × 4') and **Warfront** (9' × 4'), filled with tiles
  of the chosen size.

## [1.3.1] - 2026-12-08

### Changed
- Fabricator's Lair **Road I**, **L**, **T**, **X** and **End** are redrawn: a road twice as wide, dark, with a
  white dashed centre line on a dark copper base. **Bridge Start** and **Uphill** also get a dark copper base, and
  are as wide as the roads. Bridge Start has the same dark colour as the roads, and Uphill a lighter
  shade of it.
- **Channels**, **Lava Channels** (I, L, T, X, End and Footbridge) and **Industry Roads** are as wide as
  the roads, as are the Channel Long L and Lava Channel Long L pieces. The Channel and Lava Channel L turn with a square corner; Industry Road L and the Long L pieces stay rounded.
- **Trench L** turns with a square corner.
- **Docks** use the dark copper colour instead of brown.
- **Channels** are recoloured: blue water with wave lines, like the Sea tile, on a dark copper base, like the roads. **Lava Channels** get the same dark copper base with red lava, glowing cracks and dark crust patches.

## [1.3.0] - 2026-12-08

### Added
- New **Civitas** tile set with **Tile I**, **Tile T** and **Tile X**: a sidewalk-coloured tile with
  a dark band and a white dashed centre line.
- Civitas **Sunken Plaza** tile: an octagonal walled plaza with a ramp out to one corner and
  stairs on two sides.
- **Vendor** selector above the tile palette: **Custom** (every tile), **Fabricators** (4" tiles,
  15 × 12 grid) and **Civitas** (12" tiles, 6 × 5 grid). A vendor shows only its tiles in the palette
  and in My Collection, and sets the tile Clear Map fills the map with (Sidewalk, or Tile X in
  Civitas). Switching to Fabricators or Civitas asks first, starts a blank map of the vendor's size,
  and can be undone with Ctrl+Z. Switching to Custom keeps the map as it is and only unlocks every
  tile. The vendor is saved with the map and in exported grid files.
- When the app opens it asks which vendor you are designing for. Picking the vendor of the open
  map (or Custom) keeps it; closing the dialog keeps everything as it was.

### Changed
- The tile palette is grouped into sets: **Fabricators** (all the previous categories) and
  **Civitas**. The bill of materials, My Collection and the PDF also group tiles by set.
- Clicking a placed tile to rotate it also turns the brush to that angle, so the next tile you
  place has the same rotation.
- The app name and version moved from the top bar to the top of the tile palette, leaving more
  room in the top bar.
- On wide screens the Bill of Materials / My Collection column can be collapsed to a narrow strip
  (»» button) to give the map more room. The strip shows the missing tile count; click it to open
  the column again. The choice is remembered.
- The top bar no longer cuts off its buttons when the window is narrow: the grid size, elevation,
  Resize, Clear and Help move to a second row under the map name.
- Undo and Redo moved from the top bar to the tool strip, next to the tools.
- **Changelog** button under the app name: shows what changed in each version inside the app,
  with a link to the project on GitHub.

## [1.2.0] - 2026-12-06

### Added
- Works on phones and tablets. On a touch screen, one finger uses the selected tool (tap or drag)
  and two fingers move the map and pinch to zoom.
- On small screens the tile palette and the report open as side panels (**Tiles** and **Report**
  buttons; the Report button shows how many tiles are missing), and the less used actions are in a
  **⋯** menu.
- On phones and tablets, **Share link** opens the system share menu.

### Changed
- Bigger buttons and fields on touch screens, and dialogs fit small screens.

## [1.1.0] - 2026-12-06

### Added
- Editing tools: Eraser (`E`), Fill (`G`), Rectangle (`U`) and Eyedropper (`I`, or Alt+click with any tool).
- Rotate the brush before placing with `R` / `Shift+R`. The cursor previews the tile with its rotation.
- Redo (`Ctrl+Y` / `Ctrl+Shift+Z`) and a Redo button.
- Zoom (`Ctrl`+wheel, `+` / `-`, `0` to fit, on-screen controls) and pan (scroll, `Space`+drag,
  middle-mouse drag). The 1200 px size limit is gone.
- Tool strip with the current brush, and the app version in the header.
- Keyboard editing: `Tab` to the map, move with the arrow keys (`Shift` moves 5 cells, `Home` / `End`
  go to the row ends) and press `Enter` to use the tool. Screen readers announce the cell under the
  cursor.
- Better accessibility: buttons announce whether they are on (tools, palette, tabs), and every
  button and field has a name. Dialogs take focus, keep it inside, close with `Esc` and give
  focus back.
- Shared links show a preview (title, description and image), and the site has a favicon.

### Changed
- The styles are built with the app instead of loaded from the Tailwind CDN: faster start, no
  console warning, and the app no longer needs that CDN to load.
- Undo works per action: a whole drag is one step. Clearing and resizing the map can be undone.
  History keeps the last 100 steps.
- Dragging places tiles with the brush rotation instead of always 0°.
- Fast drags no longer skip cells.
- Only changed cells re-render, which makes large maps faster.
- The Undo button and the help text are in English, like the rest of the app.

### Fixed
- Lava Channel Long L filler cells (Aux 1 and Aux 2) were counted in the bill of materials. They
  are ignored now, like the ones of the normal Channel Long L.
- Editor shortcuts (such as `Ctrl+Z`) no longer act on the map while a dialog is open.
- L tiles (Road L, Channel L, Channel Long L, Lava Channel L and Long L, Trench L, Ind. Road L) had
  a broken corner. They are now a clean bend, so L tiles join without gaps or spikes.
- Road T, X and End and all industry roads now have the dashed centre line, like Road I and L.
- Footbridges: the brown bridge is drawn on top of the channel instead of being cut by it, and the
  Channel Footbridge water has the same colour as the other channel tiles.
- "Ind. Road C" is now called "Ind. Road L", which is what it is. Saved maps keep working.

## [1.0.0] - 2026-12-06

First version with stable data formats: saved maps, collections, autosave and `#map=` share links
(format `v1`) must keep working in every later 1.x release.

### Added
- The open map is autosaved in the browser (`tilemap_map`) and restored on reload.
- Export the map as a PNG image or as a printable PDF with the bill of materials.
- Share a map as a link (`#map=...`), with the map compressed in the URL. No server is needed.
- `AGENTS.md` (guide for AI coding agents) and `.gitignore`.

### Changed
- "Clear Map" asks for confirmation and can be undone.
- Importing a map uses the name stored in the file.
- Bill of materials rules (`high_mud` = Mud + Tile Riser, ignored helper tiles) moved to
  `utils/billOfMaterials.ts`, shared by the report and the PDF.
- Downloads use `Blob` URLs.

### Fixed
- Active tab, totals and counters were invisible because `brand-*` colours were missing.
- Undo needed two presses per change in development (StrictMode).
- A failed map import still renamed the map.
- Importing a collection did not validate it; bad values broke the totals.

## [0.6.0] - 2026-10-10

### Added
- Undo with `Ctrl+Z` and an undo button.
- Report shows how many tiles are missing compared with your collection.
- Tile: Trench to Mud Hill Inv.

### Changed
- Imported grids are validated; unknown tiles become empty cells.
- Report panel layout.

### Removed
- Tile Trench Bridge (`trench_bridge`). Cells that used it load as empty cells.

## [0.5.0] - 2026-07-19

### Added
- Trench and Mud tile categories, plus the Industrial terrain tile.
- Tile Riser, and High Mud (counted as one Mud plus one Tile Riser in the report).
- Tiles: Mud Hill L B, Trench to Mud Hill, Trench 3 Q. Start Inv.

### Changed
- Mud Hill L renamed to Mud Hill L A. Trench colours adjusted.

## [0.4.0] - 2026-04-26

### Added
- Lava Channel tile category.
- Elevation levels 0–3 for multi-level maps. Cells on other levels are faded.

## [0.3.0] - 2026-02-16

### Added
- Map name, editable in the header, saved in the exported file and used as its file name.
- Tiles: Dirt, Greenery, Channel Long L (multi-cell piece with helper cells).

### Changed
- The Ground tile is labelled Sidewalk.

## [0.2.0] - 2026-01-18

### Added
- Tile size in the resize dialog; the header shows the real map size in inches and centimetres.
- Help dialog.

### Changed
- Uphill tile icon and colour.

## [0.1.0] - 2026-01-10

### Added
- First version: tile palette by category, paint by click and drag, rotate by clicking a placed tile.
- Bill of materials and "My Collection" inventory, saved in the browser.
- Import and export of maps and collections as JSON.
- Resize the map.
- Automatic deployment to GitHub Pages.

[Unreleased]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.7.0...HEAD
[1.7.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.6.2...v1.7.0
[1.6.2]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.6.1...v1.6.2
[1.6.1]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.5.0...v1.6.0
[1.5.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.4.1...v1.5.0
[1.4.1]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.3.1...v1.4.0
[1.3.1]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v0.6.0...v1.0.0
[0.6.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/luxar/Grid_Map_Tile_Generator/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/luxar/Grid_Map_Tile_Generator/releases/tag/v0.1.0
