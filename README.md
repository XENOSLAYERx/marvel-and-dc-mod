# Ultimate Marvel & DC Heroes

A complete Minecraft **Bedrock Edition** add-on: 40 playable heroes and villains,
69 custom mobs, 10 multi-phase bosses, 14 naturally-generating structures, custom
ores, weapons, world events and a per-hero progression system — built for
**Bedrock mobile first**, so every power works through touch controls.

## Download

### ➜ [**Download UltimateMarvelDCHeroes.mcaddon**](https://github.com/XENOSLAYERx/marvel-and-dc-mod/raw/refs/heads/claude/marvel-dc-heroes-addon-d98znm/dist/UltimateMarvelDCHeroes.mcaddon) (1.5 MB)

Both packs are inside that one file. Requires Minecraft Bedrock **1.21.80 or
newer** (script API `@minecraft/server` 2.0.0).

<sub>Direct file: [`dist/UltimateMarvelDCHeroes.mcaddon`](dist/UltimateMarvelDCHeroes.mcaddon) ·
after this branch merges, the link on `main` is
[here](https://github.com/XENOSLAYERx/marvel-and-dc-mod/raw/refs/heads/main/dist/UltimateMarvelDCHeroes.mcaddon).</sub>

### Installing

**Android / iOS** — tap the download link, then open the downloaded
`.mcaddon` (Files → Downloads → tap it, or "Open with Minecraft"). Minecraft
launches and imports both packs automatically.

**Windows / console** — download the file and double-click it, or copy it to the
device and open it with Minecraft.

**Then, on the world you want to play:**

1. Edit the world → **Behavior Packs** → activate *Ultimate Marvel & DC Heroes*.
   The resource pack is pulled in automatically as a dependency.
2. Scroll to **Experiments** and switch on **Beta APIs** — the script runtime
   needs it, and powers will not work without it.
3. Play. Craft a **Hero Codex** (8 paper + 1 book) for the in-game manual, and a
   **Hero Forge** (8 iron + 1 crafting table) to start building suits.

If a world was already open when you enabled the packs, leave and re-enter it so
the scripts load.

**Updating from an older version:** import the new `.mcaddon`, then in the
world's pack list remove the old *Ultimate Marvel & DC Heroes* entry and add the
new one. Minecraft keeps every imported version side by side, and a world will
happily stay pinned to the stale copy otherwise.

---

## The core rule: suits grant powers

Powers do not come from eating, injecting, commands or keybinds. **They come
from wearing a complete four-piece hero set, and nothing else.** Remove any one
piece and every ability disappears the same tick.

When you equip a full set, six **skill items** take over hotbar slots 1–6:

| Slot | Role |
|------|------|
| 1–4 | Active abilities |
| 5 | Ultimate |
| 6 | Movement |

That layout is identical for all 40 characters, so switching suits never means
relearning where anything is.

Skill items **cannot be dropped, moved, stored, traded, placed or destroyed**.
They are locked to their slot (`lockMode: slot`), re-asserted every 5 ticks,
deleted on sight if they somehow reach the ground, and purged the moment the
suit comes off — so there is no duplication exploit and no way to keep a power
you have not earned.

### Using powers on a phone

- **Tap** with a skill selected to fire it. Tapping a mob with a power selected
  fires it too, which is the most natural gesture on a touch screen.
- **Cooldowns** use Minecraft's own hotbar cooldown sweep (`startItemCooldown`),
  so the timer is drawn by the game itself on every platform — and it is
  per-player, which is exactly what multiplayer needs.
- **Movement toggles**: tap slot 6 once to switch flight or super speed on, tap
  again to switch off. While flying, **jump** thrusts along your view and
  **sneak** descends. Swing lines fire wherever you are looking.
- Every icon carries its **slot number** in the corner, and the item tooltip
  lists energy cost, cooldown and a description.

### Hero Energy

Abilities spend Hero Energy, shown on the action bar with the hero name, level
and a live readiness readout for all six slots:

```
Superman Lv42(63%) │ ||||||||||||||||  248/320 │ 1 2 3 4 U 6  FLY
```

Energy regenerates on its own, has a different pool per character, and regen
scales with level. Ultimates cost a large slice of the bar. Flight and super
speed drain it continuously and cut out when it runs dry.

### Progression

Every hero levels **1 → 100 separately**. Using powers, dealing damage and
defeating enemies grant Hero XP for the suit currently worn. Levels raise
damage, damage reduction, bonus health, energy pool and regen, and reduce
cooldowns and energy costs. Progress is stored per player in a dynamic
property, so it is per-account and survives worlds, Realms and rejoins.

---

## Content

### Heroes and villains — 40, with 240 hand-authored abilities

**Marvel** — Iron Man, Spider-Man, Miles Morales, Captain America, Thor, Hulk,
Doctor Strange, Scarlet Witch, Black Panther, Wolverine, Deadpool, Ant-Man,
Wasp, Venom, Carnage, Loki, Moon Knight, Ghost Rider, Daredevil, Magneto.

**DC** — Superman, Batman, Flash, Wonder Woman, Green Lantern, Aquaman, Cyborg,
Martian Manhunter, Shazam, Green Arrow, Nightwing, Red Hood, Raven, Starfire,
Beast Boy, Deathstroke, Reverse Flash, Joker, Harley Quinn, Darkseid.

Each has 4 actives, 1 ultimate, 1 movement power and a set of passives drawn
from **61 distinct passive behaviours** — spider-sense dodging, kinetic
absorption that feeds Black Panther's release, solar charging that only works in
daylight under open sky, healing factors that pause in combat, Khonshu's second
wind, Magneto's projectile immunity, Ghost Rider's ignite-on-hit, and so on.

Abilities are built from **29 parameterised kinds** (beams, cones, shockwaves,
dashes, traps, drains, chains, storms, auras, mind control, clones, walls,
blinks, swings…). Ultimates are `composite` chains that sequence several of
them with delays, which is what gives each one a shape rather than a number.

### Mobs — 69

S.H.I.E.L.D. agents and commandos, Avengers recruits, Wakandan warriors and Dora
Milaje, Einherjar, Sanctum acolytes and guardians, Atlantean guards, Amazon
warriors and archers, Lantern Corps members and constructs, bat-family recruits,
Titans trainees, Kryptonian sentries — and against them Hydra soldiers, elites
and flamers, A.I.M. scientists, Chitauri infantry, gunners, commanders and
leviathan spawn, Ultron drones, sentries and swarmers, Hand ninja, symbiote
spawn, frost giants, dark elves, outriders, Joker thugs and bombers, Harley
goons, LexCorp robots and enforcers, Brainiac drones, parademons and brutes,
Apokoliptian hounds, Doomsday spawn, alien invaders, meteor horrors and more.

Allies fight villains; villains fight you. Telepaths and hackers can **flip a
villain onto your side** — the mob swaps its type family and starts hunting its
former allies.

### Bosses — 10

Thanos, Ultron Prime, Loki, Hela, Kang, Darkseid, Doomsday, Brainiac, Ares and
Reverse Flash. Each has a real boss health bar, **three phases** with their own
attack pools, escalating buffs, in-chat phase callouts and a large loot payout.
Attacks include Omega Beams, boom-tube blinks, meteor storms, telegraphed area
nukes, minion waves, time-slow fields and speedster blitz chains.

Bosses are summoned deliberately with crafted catalysts, so they never ambush a
world by accident.

### Structures — 14, naturally generating

Avengers Tower, Stark Lab, S.H.I.E.L.D. Base, Sanctum Sanctorum, Wakanda
Outpost, Batcave (underground), Wayne Manor, Fortress of Solitude, Atlantis
Temple, Hall of Justice, Hydra Base, LexCorp Facility, Apokolips Portal (Nether)
and the Joker Hideout.

Every structure is generated procedurally into a real `.mcstructure` file by a
from-scratch little-endian NBT writer, biome-gated through feature rules, and
ships with its own loot chests and garrison baked into the file.

### Gear and materials

26 weapons and gadgets (Mjolnir, Stormbreaker, Cap's shield, adamantium claws,
repulsor gauntlet, Eye of Agamotto, batarangs, grapple gun, Lasso of Truth, a
Lantern ring, the Trident of Atlan, Deathstroke's blade and rifle, a kryptonite
spear, the Cosmic Staff…), each with its own use-ability that hits 30% harder in
the hands of its rightful owner.

25 materials, 5 raw ores, 10 boss catalysts, 6 custom ore blocks with their own
world generation, and two crafting stations: the **Hero Forge** (tiers 1–3) and
the **Cosmic Forge** (tiers 4–5).

### Progression tiers

| Tier | Feel | Examples |
|------|------|----------|
| 1 Vigilante | early game, iron-and-grit | Batman, Green Arrow, Nightwing, Daredevil |
| 2 Enhanced | mid game | Spider-Man, Captain America, Harley Quinn |
| 3 Powerhouse | rare metals | Iron Man, Hulk, Black Panther, Aquaman |
| 4 Legendary | boss materials | Thor, Doctor Strange, Wonder Woman, Deathstroke |
| 5 Cosmic | endgame, gated behind Thanos or Darkseid | Superman, Martian Manhunter, Darkseid |

The full graph is reachable: villain drops → Hero Tokens → Bat-Alloy → a tier 1
suit → structures and ores → mid tiers → boss catalysts → Legendary → an
Infinity Fragment (from Thanos, or forged from Darkseid's Anti-Life Shard) →
Cosmic.

### World events

Alien Invasion, Hydra Attack, Parademon Assault, Chitauri Invasion, Villain
Ambush, LexCorp Raid, Ultron Swarm and Meteor Crash. Events pick a player, drop
a tracked wave nearby, announce themselves, and pay out salvage when the wave is
cleared. At most two run at once, with a two-minute floor between them.

### Presentation

77 custom particle effects (repulsor beams, hellfire, speed trails, hex rings,
omega beams, chaos auras, boom tubes, web lines…), seven custom geometries with
walk/idle/look/flap/hover/float animations, per-hero armour layers and item
icons, and 106 custom sound events.

---

## Multiplayer

- All state — levels, XP, energy, cooldowns, movement toggles, combat windows —
  is keyed per player. Two players in the same suit share nothing.
- Cooldowns ride Minecraft's own per-player item cooldown system.
- Area abilities never damage other players by default; aimed abilities do.
- Buff abilities with `share` extend to nearby players and allied mobs.
- Works on Realms, dedicated servers and local worlds.

---

## Repository layout

Everything under `packs/` is **generated**. Edit the sources, not the output.

```
build.py              generate packs/ and dist/*.mcaddon
validate.py           cross-reference every generated identifier
tools/
  png.py              zero-dependency PNG encoder + raster toolkit
  nbt.py              little-endian NBT writer + .mcstructure builder
data/
  heroes.py           40 heroes, 240 abilities, passives, tiers (single source of truth)
  mobs.py             69 mobs + 10 bosses with phase tables
  items.py            weapons, materials, catalysts, ores, blocks, projectiles
  structures.py       procedural builders for all 14 structures
generators/
  art.py              every texture in the pack, drawn from code
  bp.py               behaviour pack emitter
  rp.py               resource pack emitter
scripts_src/          the runtime (copied into the behaviour pack verbatim)
  core/compat.js      API shims + vector/particle/damage helpers
  core/state.js       persistence, levels, energy, scaling curves
  systems/suit.js     suit detection and the locked skill bar
  systems/abilities.js the 29 ability kinds
  systems/movement.js flight, speed, wall-crawling, swing lines
  systems/passives.js the 61 passive behaviours
  systems/combat.js   damage scaling, mitigation, projectile impacts, XP
  systems/bosses.js   phases and boss attacks
  systems/events.js   random world events
  systems/hud.js      action-bar readout
  systems/ui.js       the Hero Codex
  main.js             wiring and tick budget
```

### Building

```bash
python3 build.py        # ~3s, writes packs/ and dist/UltimateMarvelDCHeroes.mcaddon
python3 validate.py     # 0 errors expected
```

No third-party dependencies — Python 3.8+ and the standard library. All ~2,150
generated files (including ~700 PNGs and 14 `.mcstructure` files) are produced
from code, so a rebuild is byte-identical.

`validate.py` checks every cross-reference the game would otherwise fail on
silently: icons against the item atlas, block textures against the terrain
atlas, client entities against behaviours, attachables against armour items,
geometries and animations against the models that use them, loot and recipe
ingredients against real item IDs, feature rules against features, particle and
sound identifiers used anywhere in the runtime, and a full NBT round-trip of
every structure (palette bounds, layer sizes, baked mobs, chest loot tables).

### Performance

The tick budget is deliberately small and every loop exits immediately for
players without a suit: 1-tick movement, 5-tick suit sync and HUD, 10-tick boss
phases, 20-tick passives and regen, 300-tick saves, 400-tick event rolls. World
scans are always bounded by radius; bosses are tracked by reference rather than
by scanning entities.

---

## Notes and limitations

- **Sounds.** The add-on defines 106 custom *sound events* that layer and
  re-pitch stock Bedrock samples (heat vision is a blaze shot dropped in pitch
  with an ignite layered over it). They are distinct, recognisable cues that
  play on every platform, but they are not newly recorded audio — the build
  environment has no Ogg Vorbis encoder, and shipping silent or unplayable audio
  files would have been worse than composing from what Bedrock already loads.
- **Flight** uses per-tick physics rather than creative-mode flight, because
  `/ability mayfly` is not dependable across Bedrock platforms. Jump thrusts,
  sneak descends, and slow-falling keeps the landing safe.
- **Beta APIs** must be enabled on the world; the script runtime requires it.
- Character names and likenesses belong to Marvel and DC. This is an unofficial
  fan project, not affiliated with or endorsed by either publisher.
