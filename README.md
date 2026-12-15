# Ashenwild

A landscape monster-collecting RPG for mobile and desktop. Choose a partner and explore Bramblevale, Route 1, Echo Cave and Cindercrest.

![Sootcoil in battle](sootcoil.png)

Use Node 24 and run `npm ci` followed by `npm run dev`. Run `npm run build` to generate a static site in `dist/`. Save slots use browser storage on the current origin.

## Playing

Use the directional pad to walk and A to interact. Start opens the field journal with your next story objective, badge and species counts, world map and party. Follow Fern’s three-note whistle through the regions and return to West Mill with both badges. Existing saves use completed quests to determine the next lead. Select opens the field guide and party. The guide shows moves unlocked at levels 6 and 10. Evolution can change a monster's moves. In battle, arrows indicate favorable and resisted attacks. Burn and chill reduce damage dealt. Poison adds damage on each incoming strike. Conditions clear after battle. Arena staff restore your party between trainers. Damage carries through each trainer’s lineup.

## Editing

See [MAPS.md](MAPS.md) for map data. Species live in public/data/monsters.json. Combat rules and encounters live in src/combat.ts. Run `node pack.mjs` with Chromium installed at /usr/bin/chromium to rebuild both 96px sprite atlases from sources.

Run `node roster.test.mjs` to check collection paths and learnsets. Browser tests such as `node status.test.mjs` expect the game on localhost port 5173 and Chromium at the path above.

## Saltwick

Follow the south road out of Bramblevale. Catch Reefclaw, Pearluff and Astrayle in Route 2 grass. Speak to the lighthouse keeper with all three in your party or storage to receive five prisms. The inn heals your team and the fish market sells supplies.

### Fishing in Saltwick

Stand next to the sea south of the inn. Press A to cast, wait for the bite prompt, then press A within 2.4 seconds to reel in a level 8–11 Flarefin, Inkant or Surgeel. Press B to cancel. No bait is required. Use a capture prism during battle to keep your catch.

Enter the inn and talk to Mira to heal. Finn at the fish market sells prisms and potions. Run `node fishing.test.mjs` to check the mobile fishing and indoor interactions.

### Tide Arena

Follow the path between the lighthouse and Saltwick Inn to the blue dome. Walk up to the trainer and press A to challenge Deckhand Kit (level 9), Navigator Ren (level 11) and Captain Nerida (level 14), in order. Victories are saved individually, so you can visit the inn between fights. Trainer monsters cannot be captured.

Beat Nerida to earn the Wave Badge in your field guide and receive Orcrown in your party or storage. Find Clawfort in Route 2 grass and fish for Kelphin on Saltwick's shore. Run `node arena.test.mjs` to check the challenge and saved rewards.

### Trainer teams and badge collection

Kit and Ren each bring two monsters. Nerida brings three. Defeat the entire team in one battle to save that trainer victory. The active monster at the end earns the team's combined XP. The enemy panel tracks the current opponent and team size.

Open Select → Badges (or press Up in the guide) for the Wave Badge and trainer progress. Look for Atollin in Route 2 grass and fish for Lumelle and Pyrofin at Saltwick.

### Sunfall

Follow Bramblevale's west road and press A at the west pass. The paved road leads north to Sunfall Temple. Activate the Dawn and Dusk pillars on either side, then return to the temple to clear the storm and claim 150 gold and five prisms. The storm is a visual effect. The exterior puzzle unlocks the temple vault.

Search the orange dunes for level 12–15 Dunear, Scarabesq and Vespike. Use the southern gate to return to Bramblevale. Run `node desert.test.mjs` to check the route, reward, save and capture.

### Sunfall Temple

After the storm clears, press A at the temple again to descend. Read the arch inscriptions, then activate the matching pedestal in each hall. Seals remain open across saves. Walk south to the entrance stairs to return outside.

Search the green sand in the side chambers for Urnlet and Shroubat (levels 14–17). Defeat level 18 Aurephinx in the north chamber to recruit it. A full party sends it to storage. Run `node vault.test.mjs` with the game served on port 5173 to test the vault.

### Solara

From Bramblevale's west pass, follow the paved road east through Sunfall. Solara's turquoise inn heals your team, and the striped bazaar sells prisms and potions. The road between them leads to the Sun Arena. Challenge Scout Ivo, Ranger Suri and Warden Azra, with team leaders at levels 16, 18 and 21. Defeat Azra to earn the Sun Badge and recruit Solflare. Victory progress saves separately from Saltwick's Tide Arena.

Find Scorchit and Prickroll in the orange dunes. Open Select → Badges and tap Sun or Wave to switch between arena records. Run node solara.test.mjs to check the road, inn, arena and rewards.

### Field guide index

Open Select → Index to browse ten species per page. Use All, Registered or Missing, then tap a sprite to inspect it. The guide shows where to find missing species and the levels for evolutions. Keyboard players can use Down to open the index, arrows to select, Q/E to turn pages, Z to inspect and X to return.

Registration is permanent within each save slot, including after evolution. Older saves start with the chosen starter and species currently in the party and storage. Previously evolved forms absent from the save may need to be collected again.

Run node index.test.mjs to test evolution history and the small landscape layout.

### World map and movement

Press Start → World Map or M while exploring. The pin marks your region. Tap one of eight landmarks or use the arrow keys for directions. Return, X or M resumes the game. The map is a regional guide, with no fast travel.

Tap a new direction while standing still to turn in place. Tap again for one tile, hold to keep walking, or hold B (X on the keyboard) to run. A direction pressed mid-step takes effect at the next tile. Press A during a step to interact on arrival. Run `node walking.test.mjs` to check the movement rules.

The traveler sheet covers walking, running and water ripples. Grass sways in the wind and movement stops animating against obstacles. Run node atlas.test.mjs and npm test with the game on port 5173 for the map and mobile controls.

### Battle forecasts and new encounters

Fight shows each move’s damage range against the current foe. Arrows mark effective and resisted attacks. The range accounts for burn, chill, possible poison damage and the foe’s remaining HP.

Look for Rimekit in the depths and Starmewl in the grove. Rimekit evolves at levels 13 and 26. Starmewl evolves at levels 15 and 29. Run `node roster.test.mjs` to check all 250 species.

### Habitat tracker

Open the field guide and choose Index. Tap All areas or press H to see collection totals by habitat, reward or evolution. Choose a source and tap Missing to find the species you still need. Choose Index from a species detail to return to the same filtered page. Each habitat counts distinct species, so a monster found in two places contributes to both totals.

### Coast and dunes

On Route 2, Curlaw evolves into Cragclaw at level 14 and Bastide at 28. In the Sunfall dunes, Zapbug evolves into Arcarab at 18 and Voltarch at 32. Rebuild both sprite sheets from the generated source images with `node pack.mjs`.

### Cindercrest and Sunfall Temple

Find Sootsnout in Cindercrest. It evolves into Tusklava at level 15 and Pyrohog at 30. Find Wispip in Sunfall Temple. It evolves into Jadewing at level 20 and Aurelume at 34.

### Woodland, fishing and cave encounters

On Route 1, Sporehop evolves into Mycroak at level 22 and Budroe evolves into Bloomhart at 25. Fish at Saltwick for Floelet, which evolves into Narwhice at 24. In Echo Cave, Pinionet evolves into Gearquill at 26.

### New encounters in v0.27

| Area | Wild | Evolution | Level | Types |
|---|---|---|---|---|
| Saltwick fishing | Skimray | Voltide | 23 | Water / Electric |
| Route 2 | Clamlet | Regalia | 21 | Water / Mind |
| Saltwick fishing | Prawnit | Lobsteel | 25 | Water / Metal |
| Route 2 | Fluffloe | Rimefang | 24 | Ice / Beast |
| Cindercrest | Geckinder | Magmander | 27 | Fire / Earth |
| Echo Cave | Rollick | Shardillo | 26 | Earth / Shadow |
| Sunfall dunes | Fennlit | Aurafenn | 28 | Light / Beast |
| Sunfall dunes | Stingrit | Venomir | 29 | Toxic / Earth |
| Sunfall Temple | Wickit | Spectrel | 30 | Spirit / Fire |
| Route 1 | Snipleaf | Orchiscy | 20 | Nature / Insect |
| Sunfall Temple | Corbit | Argentaw | 31 | Shadow / Metal |
| Route 1 | Humdrop | Honeyreign | 19 | Insect / Light |

### New encounters in v0.28

| Area | Wild | Evolution | Level | Types |
|---|---|---|---|---|
| Saltwick fishing | Reefry | Dracoral | 26 | Water / Fire |
| Route 2 | Sproutle | Palmback | 24 | Water / Nature |
| Saltwick fishing | Inklit | Abyssquid | 27 | Water / Shadow |
| Route 2 | Puffinip | Spikewash | 21 | Toxic / Water |
| Echo Cave | Chirrift | Glacibats | 23 | Ice / Shadow |
| Cindercrest | Coalamb | Ramberon | 28 | Fire / Beast |
| Sunfall dunes | Dunump | Cragavan | 30 | Earth / Metal |
| Sunfall dunes | Prickpip | Dashbloom | 25 | Nature / Earth |
| Route 1 | Rustail | Pandflare | 22 | Fire / Nature |
| Route 1 | Leafloop | Verdafly | 18 | Insect / Mind |
| Sunfall Temple | Anupup | Duskaraoh | 32 | Shadow / Spirit |
| Sunfall Temple | Chimbit | Belloracle | 29 | Metal / Spirit |

### Final collection · v0.29

| ID | Area | Wild | Evolution | Level | Types |
|---|---|---|---|---|---|
| 175 | Route 1 | Nutkin | Acroak | 20 | Nature / Beast |
| 177 | Route 1 | Daislet | Sunheron | 23 | Light / Nature |
| 179 | Route 2 | Snuggleam | Geosnail | 24 | Mind / Earth |
| 181 | Route 1 | Tintail | Chromeleo | 25 | Nature / Mind |
| 183 | Route 1 | Maskit | Bandusk | 22 | Shadow / Beast |
| 185 | Route 2 | Tuftling | Nimbusram | 26 | Electric / Beast |
| 187 | Saltwick fishing | Jesterfin | Riptiger | 28 | Water / Beast |
| 189 | Saltwick fishing | Jellume | Medusky | 27 | Water / Mind |
| 191 | Route 2 | Icepeep | Glacrown | 24 | Ice / Water |
| 193 | Route 2 | Otterly | Pearlswim | 25 | Water / Light |
| 195 | Saltwick fishing | Eelimp | Thundereel | 26 | Electric / Water |
| 197 | Saltwick fishing | Gillrose | Axolily | 23 | Water / Nature |
| 199 | Echo Cave | Rubblehorn | Ferrhino | 28 | Metal / Earth |
| 201 | Echo Cave | Silklet | Hourglass | 24 | Toxic / Insect |
| 203 | Echo Cave | Digletto | Augerclaw | 26 | Earth / Metal |
| 205 | Echo Cave | Gloplet | Slimerald | 27 | Toxic / Mind |
| 207 | Sunfall Temple | Archimp | Gargolith | 32 | Spirit / Earth |
| 209 | Echo Cave | Gemfist | Rubytan | 30 | Earth / Fire |
| 211 | Cindercrest | Flitcoal | Pyrecrest | 31 | Fire / Light |
| 213 | Cindercrest | Kilnkin | Smeltron | 29 | Metal / Fire |
| 215 | Cindercrest | Ashcub | Vulkursa | 27 | Beast / Fire |
| 217 | Cindercrest | Sizzlet | Flarehood | 25 | Fire / Toxic |
| 219 | Cindercrest | Puffsoul | Djinnash | 30 | Spirit / Shadow |
| 221 | Cindercrest | Charnewt | Lavaryx | 34 | Fire / Shadow |
| 223 | Sunfall dunes | Sandpeek | Sentrikat | 25 | Beast / Light |
| 225 | Sunfall dunes | Thornip | Barbscale | 28 | Earth / Nature |
| 227 | Sunfall dunes | Boneling | Rexcrypt | 32 | Spirit / Beast |
| 229 | Sunfall dunes | Stridlet | Plumerush | 26 | Beast / Metal |
| 231 | Sunfall dunes | Yipdust | Ironlaugh | 29 | Shadow / Metal |
| 233 | Sunfall dunes | Grubgrit | Dunejaw | 31 | Earth / Insect |
| 235 | Sunfall Temple | Glowfold | Wyrmlamp | 30 | Spirit / Fire |
| 237 | Sunfall Temple | Trunklet | Auradon | 34 | Metal / Water |
| 239 | Sunfall Temple | Pawnium | Knightaur | 33 | Metal / Mind |
| 241 | Sunfall Temple | Glintwit | Mirrora | 31 | Mind / Spirit |
| 243 | Sunfall Temple | Snowmane | Solroar | 36 | Light / Beast |
| 245 | Sunfall Temple | Umbrake | Voidwyrm | 39 | Shadow / Mind |
| 247 | Saltwick fishing | Starlingo | Astraciel | 40 | Light / Water |
| 249 | Sunfall Temple | Silvlet | Prismane | 42 | Light / Spirit |

### Artwork builds

The game ships WebP files in `public/art`. The original PNG sheets live in `sources/originals`. With ImageMagick 6 and WebP support installed, run `node optimize.mjs` to regenerate the optimized assets from those sheets. This keeps the character, attack and monster sprites lossless. The six battle scenes have separate source files in `sources/battles`.

Run `node pack.mjs` after editing monster artwork. It rebuilds the two monster sheets and the compact overworld guardian texture. To measure cold startup artwork, serve the production build on port 5173 and run `node assets.test.mjs`.

### Monster gallery

Choose Monster gallery from the title screen or open `monsters.html` on the game site. The gallery shows all 250 species without a save. Scroll the full list, enter a name or exact number, filter by type, or toggle Rear view. The gallery works in either screen orientation.

### Battle rules in 0.32

Priority moves (↑ after accuracy) go before regular attacks. Otherwise speed decides, with a coin toss on ties. Chill slows a monster and reduces its damage. Each attempted move spends one PP even on a miss. Resting restores PP, and Desperation remains available when all moves are empty. The preview shows ordinary hits. Critical hits multiply damage by 1.5. Soul Drain restores half the damage dealt.

The guide lists the passive bonus for each species. The 131 ability names share seven effects. Capture odds depend on species stats, health and status. Failed escapes give the opponent a turn and improve the next attempt. Retreating from a challenge forfeits rewards. Surviving participants below level 100 split victory XP equally, rounded down.

### Individual monsters and training (0.33)

Open Start → My party → Training and choose a monster. Each individual has small stat variations and one of six personalities. Its favoured stat gains 8% of the species value, rounded up. Existing party and storage members receive a permanent profile on first load. Wild encounters have a 1 in 256 chance of a star-marked Prism colour variant. Colour has no effect on combat.

The first four moves unlock by level 10. At levels 15, 22, 30, 40, 55, 70, 85 and 100 another technique becomes available. Choose an equipped move in Training to swap it for an unlocked one. Swapping is free and preserves spent PP. Evolution preserves manually selected moves and keeps previously unlocked moves available. The field guide shows the first matching individual in the party or storage. Use Training to compare duplicates.

Run `node individual.test.mjs` for roster coverage, old-save migration, rare capture, training and evolution.
