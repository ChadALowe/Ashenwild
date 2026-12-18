# Editing Bramblevale

Edit public/maps/bramblevale.json and reload. The built copy is in dist/maps. Each character represents one 64-unit cell. Extend all rows equally or add full rows. The camera and map boundaries follow the grid.

| Symbol | Terrain |
|---|---|
| . | Grass |
| = | Trail |
| # | Cobbles |
| w | Deep water, blocked |
| ~ | Animated north shore, blocked |

Coordinates start at zero in the upper left. X increases right and Y increases down.
Objects use [kind, x, y] at the bottom centre. See src/grid.ts for kinds and footprints extending upwards. NPCs use [frame, x, y] with frames 12 through 15. Add [x,y] pairs to blocked for extra collision. Keep spawn on an open cell.

Run npm ci and npm run dev with Node 24. Run node grid.test.mjs for the original map's collision and expansion checks. Run npm test with the dev server on port 5173 and Chromium at /usr/bin/chromium. Build with npm run build and serve dist over HTTP.

Ground uses 64 × 64 world units per cell. The renderer reads each corner's two side neighbours and one diagonal. The generated banks.png atlas supplies grass, trail and water. Each surface has nine base frames. Grass stays upright while trail and water use mirrored repeats. The renderer checks eight neighbours, ignoring diagonal connections without both adjoining sides. This leaves 47 valid masks. Quarter sprites handle straight edges, bends, inlets and junctions. The adjoining straight edges stop where an inside curve takes over. The plaza uses whole cobblestone cells from ground.png. Both ~ and w denote water. Use a strip of grass between water and paths. Keep paths two or more cells wide where possible. Quarter sprites affect appearance only. Water blocks the whole cell.

The prop catalogue in `src/grid.ts` defines atlas, frame, display width and height, collision width and height, and render layer. Both dimensions use whole cells. A three-cell oak blocks only its trunk. Keep tree anchors on the row containing the trunk. Trees fade when they cover the player.

The shared layer stack in `src/layers.ts` draws ground, terrain edges, decorations, water effects, bridge decks, depth-sorted actors and foreground details in that order. Buildings and trees share the actor layer so the player can pass behind them. Use decor for flowers and foreground only for objects that must cover characters. Tall grass bends during play.

The overworld uses one base sprite per cell. The engine adds quarter sprites only for transitions and culls base and edge layers in matching six-cell chunks. The camera uses even pixel sizes so half tiles stay aligned. Run `node layers.test.mjs` for sprite counts and dimensions. With the game on port 5173 run `node seams.test.mjs` to check Canvas and WebGL at eight viewport sizes.

The details.png sheet supplies the village props and four ripple frames. Place a bridge at the centre column of the first walkable row. Its five-column deck opens two rows of water for crossing. Keep both ends clear of solid props. Fences, signs, lamps, rocks and barrels block movement. Grass and flowers remain passable. Place lotus, reeds and ripple objects on water.

Interiors use rooms.json. Each item is [sprite ID, column, bottom row] on a 13-column grid. The mill, cottage, apothecary, eastern market and western bakery use the same inside.png atlas. Use the bakery and shop object keys for Bridge Bakery and Orchard Market. Each has its own entrance and exterior independent of its coordinates. The A button opens a nearby door, advances dialogue or reads a sign. B dismisses dialogue. L and R browse the art viewer.

Route 1 lives in public/maps/route1.json. Its rows join the north edge of Bramblevale. Keep both maps the same width and align the road between columns 21 and 23. Each zone uses [left, top, width, height] in local cells. The zone adds walkable wild grass and enables the tall grass indicator. Press A at Echo Cave to enter. Run node route.test.mjs against the dev server to test travel and the cave interaction. Run node rooms.test.mjs for the five village interiors.

The first launch offers three starters. Tap a card to compare base stats and confirm with Choose. The partner ID persists in localStorage in the selected slot. Select or Space opens the field guide. The guide previews all species, including unowned ones. Use the arrows to browse, A or Z to turn a sprite around and B or X to close.

public/data/monsters.json defines species, types, stats, moves and evolution targets. Front and rear PNGs have three columns of 96-pixel frames indexed from zero. The source sheets are in sources. Run node pack.mjs to repack the poses and node starters.test.mjs to test starter selection against the running server.

## Whisperwood battles

Head north from the square and walk through dark grass beside Route 1. Entering a grass cell rolls a 27% encounter chance. After a battle the next three grass steps are safe. Tap an action, or use arrow keys with Z to confirm and X to return. Move priority and speed determine who acts first. Physical and special moves use different attack and defence stats. Leaf Lash, Splash Jet, Ember and Seed Toss have introductory type advantages.

Each capture attempt spends one prism. The displayed odds increase as wild HP falls. A failed attempt or a switch gives the wild monster a turn. Failed escape attempts improve the next attempt. A seventh capture goes into storage. Defeat restores the team and returns you to the village. Speak to Nessa inside the green-roofed apothecary to heal.

Select → Party shows HP and changes the lead outside battle. Species, HP, level, order and XP persist in localStorage in the selected slot. Position and pending battles reset on reload. Run node battle.test.mjs against the dev server for controlled encounters using a temporary map and browser profile.

## Stage 8

Choose a slot on the title screen. Slot 1 retains the original save keys. Slots 2 and 3 use separate prefixes. Browser saves are local to the same site, browser and device. Clearing site data removes them.

Open Select → Party to check supplies, switch your lead, use a potion or open Storage. Deposit keeps at least one healthy member in your team. Selecting a stored monster withdraws it or opens a swap prompt when all six places are taken. Nessa heals the whole collection.

New parties receive eight prisms, three potions and 80 gold. Win battles to earn gold and XP. The active monster evolves automatically on victory when it reaches its evolution level. At Orchard Market, advance Pip's conversation with A to buy prisms for 12 gold and potions for 8. Bram sells potions for 6 at Bridge Bakery. Fight → Potion restores up to 20 HP and costs a turn. Potions cannot revive a fainted monster.

Run node slots.test.mjs for save migration and slot isolation. The battle and room tests also check storage, evolution and shops.

## Echo Cave

Press A at the north end of Route 1. The southern arch returns to the forest. Edit public/maps/echo.json to lay out floor (.), walls (#), purple encounter gravel (~) and props. Keep a clear route between the arch and Scout Mara. Violet gravel hosts Rivolt, Rustick and Candlurk. The supply chest and a hidden mushroom cache reward exploration.

Defeat Mara, then speak to her again for healing. Challenge Ferrivore at the northern wall. Trainer and guardian battles cannot be captured with prisms. Defeat Ferrivore to recruit it and recover the whistle. Speak to Fern in Hearth Cottage for 100 gold. Completion flags and loot are local to the selected slot.

The sixth row in each battle atlas comes from sources/depths.png. Rows seven and eight use sources/cinder.png. Run node cave.test.mjs and node wild.test.mjs with the local server running to test progression and a controlled encounter.

## Cindercrest

Follow the main road east from Bramblevale and press A at the East Pass. Use the mine tunnel south of Hearthgate to return. Town services operate at the doors. The inn restores health for free, the forge grants three prisms once and the supply post sells prisms and potions.

Defeat Foreman Vale in the street and head north to challenge Geodread. Return to Vale for the Cinder licence and 120 gold. Ember fields spawn level 7–10 monsters. Grimsilk evolves at 12, Sporeling at 13 and Craglet at 16. The map is public/maps/cindercrest.json. The symbols . = ~ # represent ash, road, ember field and cliff respectively.

Run node cinder.test.mjs for the region quest and node ash.test.mjs for a controlled wild encounter. These tests use isolated browser saves and the quest test uses a high-level lead.

## Route 2 and Saltwick

Edit public/maps/saltwick.json. The map joins the southern edge of Bramblevale at columns 21–23. Keep each row 45 cells wide. Coordinates start at the upper left of the coastal map. The townRow value sets the boundary between the Tideway and Saltwick.

The beacon, lodge and fish props use five-cell sprites anchored at the bottom center. Place a walkable tile immediately below each entrance. The zones array defines grass rectangles by left, top, width and height. Run node coast.test.mjs with the built game served on port 5173 to check paths, the lighthouse survey and a capture.

Tide Arena occupies a five-cell-wide plot centered at (17, 21) in Saltwick. Keep the entrance at (17, 22) clear. The arena room uses the existing interior grid and generated banners from sources/originals/arena.png. The trainer sequence is defined in src/arena.ts.

## Sunfall

Edit public/maps/sunfall.json. Each terrain character occupies one grid cell. Use `.` for sand, `~` for wild dunes, `=` for paving and `#` for impassable gravel. Each material repeats in mirrored three-cell sections using sources/originals/dunes.png. The spawn pair and object anchors are zero-based [x, y]. Keep the temple entrance and both pillar approaches clear. The gate interaction is one cell north of its anchor.

The temple, two pillars and cacti share sources/originals/relics.png with the three species. Run node pack.mjs when changing monster artwork.

## Temple vault

The 27-column map in public/maps/vault.json uses the Sunfall terrain grid with a darker palette. Place each seal across a narrow corridor on its own row. A closed seal blocks its row until the matching pedestal is activated. The guardian also blocks its row until defeated. The south stairs use the interaction cell one row above their anchor. Keep that cell and the entrance spawn accessible.

The top two rows of sources/originals/vault.png supply front and rear poses for species 66–68. The bottom row supplies sun, moon and arch scenery. Run node pack.mjs after changing the poses.

## Solara

Solara shares the Sunfall grid east of column 26. Follow row 20 east from spawn. The rest, colosseum and bazaar props use the bottom row of sources/originals/solara.png. Their interaction cells sit one tile south of each anchor. Keep row 20 passable. The arena interior uses the solar entry in rooms.json. Edit solarTeam in src/arena.ts to change trainer lineups.

## Regional overview

Edit public/maps/world.json to change the world map. Each letter represents a terrain tile. Use w for water, g for grass, d for sand, v for volcanic rock and p for paths. Each site uses [label, sprite frame, column, row, directions]. Coordinates start at zero. Keep site ordering consistent with the current-region lookup in src/main.ts. Frames 0–7 in sources/originals/landmarks.png are sites and frame 8 is the player pin. The overview is schematic and does not define player collision.

## Village artwork

Run `node pack-village.mjs` with Node 24 and ImageMagick to pack the generated hamlet and wayside sheets in `sources/originals`. Source crop rectangles are in the packer. Frame dimensions come from the prop catalogue at 32 artwork pixels per 64 world units. The build uses `public/art/village.webp` and its Phaser JSON atlas. Keep both files together.

Place one fence object per cell. A section with another section to its right uses the open-ended fenceRun frame so neighbouring sections share posts. The mill's door sits 42% across its frame because the wheel extends to the right. Its collision footprint stays centred on the entrance.

## Whisperwood High Walk

The Route 1 objects `terrace` and `skybridge` define two walkable heights. Terrace coordinates mark the central stair at the bottom of a 5 × 3 section. The top two rows are raised. The other four bottom cells are cliff faces. Walking south onto a face commits to a two-cell hop only if the landing cell is free. Leave a clear row below the cliff. Stairs allow vertical movement in either direction and take 35% longer per step.

A skybridge spans five columns centred on its coordinate. Match the ends to the raised rows of two terraces. Keep the north and south approaches clear for ground travel. The crossing uses the incoming height to distinguish the routes. A raised walker cannot step over a rail. The ground route continues under the deck. The normal pond bridge remains a single-level water crossing.

Run `node elevation.test.mjs` to check both levels at three frame rates. With a build on localhost port 5173, `node crossing.test.mjs` checks the approach from the west staircase and the one-time supply reward.
