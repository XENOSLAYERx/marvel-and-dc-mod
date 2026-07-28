"""Procedural builders for every naturally-generating structure.

Each builder returns a tools.nbt.Structure.  Buildings are deliberately blocky
(no stair/slab block-states) so the exported .mcstructure stays version-proof,
and every one bakes in its own loot chests and garrison.
"""

from tools.nbt import Structure
from tools.png import Rng

AIR = "minecraft:air"


# ---------------------------------------------------------------------------
# small helpers
# ---------------------------------------------------------------------------


def pillar(st, x, z, y0, y1, block):
    for y in range(y0, y1 + 1):
        st.set(x, y, z, block)


def floor(st, x0, z0, x1, z1, y, block):
    st.fill(x0, y, z0, x1, y, z1, block)


def window_band(st, x0, z0, x1, z1, y, block):
    for x in range(x0, x1 + 1):
        st.set(x, y, z0, block)
        st.set(x, y, z1, block)
    for z in range(z0, z1 + 1):
        st.set(x0, y, z, block)
        st.set(x1, y, z, block)


def doorway(st, x, y, z, w=1, h=3, axis="z"):
    for i in range(w):
        for j in range(h):
            if axis == "z":
                st.set(x + i, y + j, z, AIR)
            else:
                st.set(x, y + j, z + i, AIR)


def lights(st, positions, block="minecraft:sea_lantern"):
    for (x, y, z) in positions:
        st.set(x, y, z, block)


# ---------------------------------------------------------------------------
# MARVEL
# ---------------------------------------------------------------------------


def avengers_tower():
    sx, sy, sz = 15, 38, 15
    st = Structure(sx, sy, sz)
    rng = Rng("avengers_tower")
    base, glass, trim = ("minecraft:smooth_quartz", "minecraft:light_blue_stained_glass",
                         "minecraft:iron_block")

    # plinth
    st.fill(0, 0, 0, 14, 1, 14, "minecraft:polished_andesite")
    st.fill(1, 2, 1, 13, 2, 13, base)

    # shaft
    for y in range(3, 30):
        inset = 1 if y < 22 else 2
        x0, z0, x1, z1 = inset, inset, 14 - inset, 14 - inset
        st.walls(x0, y, z0, x1, y, z1, base if y % 4 == 0 else glass)
        if y % 4 == 0:
            window_band(st, x0, z0, x1, z1, y, trim)
        if y % 6 == 3:
            st.fill(x0 + 1, y, z0 + 1, x1 - 1, y, z1 - 1, "minecraft:smooth_stone")
            st.set(7, y + 1, 7, "minecraft:sea_lantern")
        else:
            st.fill(x0 + 1, y, z0 + 1, x1 - 1, y, z1 - 1, AIR)

    # crown + landing pad
    st.fill(2, 30, 2, 12, 30, 12, base)
    st.fill(3, 31, 3, 11, 33, 11, AIR)
    st.walls(3, 31, 3, 11, 33, 11, glass)
    st.fill(4, 34, 4, 10, 34, 10, "minecraft:iron_block")
    for (x, z) in ((4, 4), (10, 4), (4, 10), (10, 10)):
        pillar(st, x, z, 31, 36, trim)
        st.set(x, 37, z, "minecraft:sea_lantern")

    # the big A on two faces
    a_pixels = [(0, 0), (1, 0), (2, 0), (-1, 1), (3, 1), (-1, 2), (3, 2),
                (-1, 3), (0, 3), (1, 3), (2, 3), (3, 3), (-1, 4), (3, 4),
                (-1, 5), (3, 5)]
    for dx, dy in a_pixels:
        st.set(7 + dx - 1, 24 + dy, 2, "minecraft:gold_block")
        st.set(2, 24 + dy, 7 + dx - 1, "minecraft:gold_block")

    # interior fittings
    st.loot_chest(5, 31, 5, "loot_tables/chests/umdh/avengers_tower.json")
    st.loot_chest(9, 31, 9, "loot_tables/chests/umdh/avengers_tower.json")
    st.loot_chest(7, 4, 5, "loot_tables/chests/umdh/tech_cache.json")
    st.set(7, 3, 7, "minecraft:crafting_table")
    st.set(6, 3, 7, "umdh:hero_forge")
    st.set(8, 3, 7, "minecraft:anvil", {"minecraft:cardinal_direction": "north"})
    doorway(st, 7, 3, 1, w=1, h=3)
    st.set(7, 3, 1, AIR)
    st.set(7, 4, 1, AIR)

    st.spawn(6, 4, 8, "umdh:avengers_recruit")
    st.spawn(8, 4, 6, "umdh:shield_agent")
    st.spawn(7, 32, 7, "umdh:shield_commando")
    st.spawn(5, 32, 9, "umdh:stark_security_drone")
    st.sign(7, 4, 2, "AVENGERS\nTOWER")
    for _ in range(14):
        st.set(rng.randint(3, 11), rng.randint(4, 28), rng.randint(3, 11),
               "minecraft:sea_lantern")
    return st


def stark_lab():
    sx, sy, sz = 17, 10, 17
    st = Structure(sx, sy, sz)
    wall = "minecraft:smooth_quartz"
    st.fill(0, 0, 0, 16, 0, 16, "minecraft:polished_andesite")
    st.fill(1, 1, 1, 15, 1, 15, "minecraft:smooth_stone")
    st.walls(1, 2, 1, 15, 6, 15, wall)
    st.fill(2, 2, 2, 14, 6, 14, AIR)
    st.fill(1, 7, 1, 15, 7, 15, "minecraft:smooth_stone")
    window_band(st, 1, 1, 15, 15, 4, "minecraft:light_blue_stained_glass")
    doorway(st, 8, 2, 1, w=1, h=3)

    # test benches + reactor core
    for x in (4, 12):
        for z in (4, 12):
            st.fill(x - 1, 2, z - 1, x + 1, 2, z + 1, "minecraft:iron_block")
            st.set(x, 3, z, "minecraft:sea_lantern")
    st.fill(7, 2, 7, 9, 5, 9, "minecraft:iron_block")
    st.fill(8, 3, 8, 8, 4, 8, "umdh:arc_reactor_block")
    st.set(6, 2, 8, "umdh:hero_forge")
    st.set(10, 2, 8, "minecraft:crafting_table")
    st.loot_chest(3, 2, 8, "loot_tables/chests/umdh/tech_cache.json")
    st.loot_chest(13, 2, 8, "loot_tables/chests/umdh/tech_cache.json")
    st.spawn(5, 2, 5, "umdh:star_labs_technician")
    st.spawn(11, 2, 11, "umdh:stark_security_drone")
    st.sign(8, 3, 2, "STARK\nINDUSTRIES\nR&D")
    return st


def shield_base():
    sx, sy, sz = 21, 9, 21
    st = Structure(sx, sy, sz)
    wall = "minecraft:smooth_stone"
    st.fill(0, 0, 0, 20, 0, 20, "minecraft:polished_andesite")
    st.fill(1, 1, 1, 19, 1, 19, "minecraft:smooth_stone")
    st.walls(1, 2, 1, 19, 5, 19, wall)
    st.fill(2, 2, 2, 18, 5, 18, AIR)
    st.fill(1, 6, 1, 19, 6, 19, "minecraft:iron_block")
    # watchtowers
    for (x, z) in ((1, 1), (19, 1), (1, 19), (19, 19)):
        pillar(st, x, z, 2, 8, "minecraft:iron_block")
        st.set(x, 8, z, "minecraft:sea_lantern")
    # inner rooms
    st.walls(7, 2, 7, 13, 5, 13, "minecraft:iron_block")
    st.fill(8, 2, 8, 12, 5, 12, AIR)
    doorway(st, 10, 2, 7)
    doorway(st, 10, 2, 1)
    st.loot_chest(9, 2, 11, "loot_tables/chests/umdh/shield_armory.json")
    st.loot_chest(11, 2, 11, "loot_tables/chests/umdh/shield_armory.json")
    st.set(10, 2, 12, "umdh:hero_forge")
    for i, (x, z) in enumerate(((4, 4), (16, 4), (4, 16), (16, 16))):
        st.loot_chest(x, 2, z, "loot_tables/chests/umdh/shield_supply.json")
        st.spawn(x, 2, z + 1, "umdh:shield_agent" if i % 2 else "umdh:shield_commando")
    st.spawn(10, 2, 9, "umdh:shield_medic")
    st.sign(10, 3, 2, "S.H.I.E.L.D.\nOUTPOST")
    lights(st, [(5, 5, 10), (15, 5, 10), (10, 5, 5), (10, 5, 15)])
    return st


def sanctum_sanctorum():
    sx, sy, sz = 13, 20, 13
    st = Structure(sx, sy, sz)
    brick = "minecraft:mud_bricks"
    st.fill(0, 0, 0, 12, 0, 12, "minecraft:cobblestone")
    for y in range(1, 14):
        st.walls(1, y, 1, 11, y, 11, brick)
        st.fill(2, y, 2, 10, y, 10, AIR)
    # floors
    for y in (1, 6, 11):
        st.fill(2, y, 2, 10, y, 10, "minecraft:dark_oak_planks")
        st.fill(5, y, 5, 7, y, 7, AIR)
    # the round window
    ring = [(-2, 0), (-1, -1), (0, -2), (1, -1), (2, 0), (1, 1), (0, 2), (-1, 1),
            (-2, -1), (-1, -2), (1, -2), (2, -1), (2, 1), (1, 2), (-1, 2), (-2, 1)]
    for dx, dy in ring:
        st.set(6 + dx, 9 + dy, 1, "minecraft:yellow_stained_glass")
    st.set(6, 9, 1, "minecraft:orange_stained_glass")
    # roof
    for i in range(4):
        st.fill(1 + i, 14 + i, 1 + i, 11 - i, 14 + i, 11 - i, "minecraft:deepslate_tiles")
    doorway(st, 6, 1, 1, w=1, h=3)
    st.loot_chest(3, 12, 3, "loot_tables/chests/umdh/sanctum_relics.json")
    st.loot_chest(9, 7, 9, "loot_tables/chests/umdh/sanctum_relics.json")
    st.loot_chest(3, 2, 9, "loot_tables/chests/umdh/mystic_cache.json")
    st.set(6, 12, 6, "umdh:cosmic_forge")
    st.set(4, 2, 4, "minecraft:enchanting_table")
    st.set(8, 2, 8, "minecraft:brewing_stand")
    st.spawn(4, 2, 8, "umdh:sanctum_acolyte")
    st.spawn(8, 7, 4, "umdh:sanctum_guardian")
    st.spawn(6, 12, 8, "umdh:sanctum_acolyte")
    lights(st, [(3, 5, 3), (9, 5, 9), (3, 10, 9), (9, 10, 3)], "minecraft:shroomlight")
    st.sign(6, 2, 2, "SANCTUM\nSANCTORUM")
    return st


def wakanda_outpost():
    sx, sy, sz = 15, 14, 15
    st = Structure(sx, sy, sz)
    body = "minecraft:smooth_sandstone"
    st.fill(0, 0, 0, 14, 0, 14, "minecraft:smooth_sandstone")
    st.cylinder(7, 7, 6.4, 1, 9, body)
    st.cylinder(7, 7, 5.4, 1, 9, AIR)
    st.cylinder(7, 7, 6.4, 10, 10, "minecraft:purpur_block")
    st.cylinder(7, 7, 4.4, 11, 11, "minecraft:purpur_block")
    st.cylinder(7, 7, 2.4, 12, 12, "minecraft:purpur_block")
    st.set(7, 13, 7, "minecraft:sea_lantern")
    st.fill(2, 1, 2, 12, 1, 12, "minecraft:smooth_sandstone")
    for y in (4, 7):
        for a in ((7, 1), (7, 13), (1, 7), (13, 7)):
            st.set(a[0], y, a[1], "minecraft:purple_stained_glass")
    doorway(st, 7, 1, 1, w=1, h=3)
    st.set(7, 1, 2, AIR)
    st.fill(6, 1, 6, 8, 1, 8, "minecraft:purpur_block")
    st.set(7, 2, 7, "umdh:hero_forge")
    st.loot_chest(4, 1, 7, "loot_tables/chests/umdh/wakanda_vault.json")
    st.loot_chest(10, 1, 7, "loot_tables/chests/umdh/wakanda_vault.json")
    st.spawn(5, 1, 5, "umdh:wakandan_warrior")
    st.spawn(9, 1, 9, "umdh:wakandan_warrior")
    st.spawn(7, 1, 10, "umdh:dora_milaje")
    st.sign(7, 2, 2, "WAKANDA\nOUTPOST")
    return st


# ---------------------------------------------------------------------------
# DC
# ---------------------------------------------------------------------------


def batcave():
    sx, sy, sz = 21, 14, 21
    st = Structure(sx, sy, sz)
    rng = Rng("batcave")
    stone = "minecraft:deepslate"
    # carve the cavern shell out of solid deepslate
    st.fill(0, 0, 0, 20, 13, 20, stone)
    for y in range(1, 11):
        r = 8.6 - abs(y - 5) * 0.55
        st.cylinder(10, 10, r, y, y, AIR)
    st.fill(2, 1, 2, 18, 1, 18, "minecraft:polished_deepslate")
    # entrance shaft up to the surface
    st.fill(9, 10, 9, 11, 13, 11, AIR)
    # the platform
    st.fill(6, 2, 6, 14, 2, 14, "minecraft:polished_blackstone")
    st.walls(6, 3, 6, 14, 3, 14, "minecraft:polished_blackstone_bricks")
    st.fill(7, 3, 7, 13, 3, 13, AIR)
    # bat computer
    st.fill(8, 3, 13, 12, 5, 13, "minecraft:black_concrete")
    for x in range(8, 13):
        st.set(x, 4, 13, "minecraft:cyan_stained_glass")
    st.set(10, 5, 13, "minecraft:sea_lantern")
    # display cases
    for x in (7, 13):
        st.fill(x, 3, 8, x, 5, 8, "minecraft:light_gray_stained_glass")
        st.set(x, 3, 8, "minecraft:polished_blackstone")
    st.set(9, 3, 10, "umdh:hero_forge")
    st.set(11, 3, 10, "minecraft:crafting_table")
    st.loot_chest(8, 3, 10, "loot_tables/chests/umdh/batcave.json")
    st.loot_chest(12, 3, 10, "loot_tables/chests/umdh/batcave.json")
    st.loot_chest(4, 2, 16, "loot_tables/chests/umdh/wayne_cache.json")
    # stalactites and water
    for _ in range(40):
        x, z = rng.randint(2, 18), rng.randint(2, 18)
        if 6 <= x <= 14 and 6 <= z <= 14:
            continue
        h = rng.randint(1, 3)
        for i in range(h):
            st.set(x, 10 - i, z, stone)
    st.fill(2, 1, 2, 4, 1, 6, "minecraft:water")
    st.spawn(10, 3, 9, "umdh:bat_family_recruit")
    st.spawn(8, 2, 16, "umdh:bat_swarm_unit")
    st.spawn(13, 2, 5, "umdh:bat_swarm_unit")
    st.sign(10, 4, 12, "THE\nBATCAVE")
    lights(st, [(6, 8, 6), (14, 8, 14), (6, 8, 14), (14, 8, 6)],
           "minecraft:soul_lantern")
    return st


def wayne_manor():
    sx, sy, sz = 21, 16, 21
    st = Structure(sx, sy, sz)
    wall = "minecraft:deepslate_bricks"
    st.fill(0, 0, 0, 20, 0, 20, "minecraft:cobblestone")
    for level, y0 in ((0, 1), (1, 6)):
        st.walls(2, y0, 2, 18, y0 + 4, 18, wall)
        st.fill(3, y0, 3, 17, y0 + 4, 17, AIR)
        st.fill(3, y0, 3, 17, y0, 17, "minecraft:dark_oak_planks")
        for x in range(4, 18, 3):
            st.set(x, y0 + 2, 2, "minecraft:glass")
            st.set(x, y0 + 2, 18, "minecraft:glass")
        for z in range(4, 18, 3):
            st.set(2, y0 + 2, z, "minecraft:glass")
            st.set(18, y0 + 2, z, "minecraft:glass")
    st.fill(2, 11, 2, 18, 11, 18, "minecraft:dark_oak_planks")
    for i in range(4):
        st.fill(2 + i, 12 + i, 2 + i, 18 - i, 12 + i, 18 - i, "minecraft:deepslate_tiles")
    # towers
    for (x, z) in ((2, 2), (18, 2), (2, 18), (18, 18)):
        pillar(st, x, z, 1, 14, wall)
        st.set(x, 15, z, "minecraft:sea_lantern")
    doorway(st, 10, 1, 2, w=1, h=3)
    st.set(10, 1, 2, AIR)
    st.set(9, 1, 2, AIR)
    st.set(11, 1, 2, AIR)
    # hidden stair down to the cave
    st.fill(9, 1, 16, 10, 1, 17, AIR)
    st.set(9, 0, 16, "minecraft:ladder", {"facing_direction": 3})
    st.loot_chest(5, 6, 5, "loot_tables/chests/umdh/wayne_cache.json")
    st.loot_chest(15, 6, 15, "loot_tables/chests/umdh/wayne_cache.json")
    st.loot_chest(5, 1, 15, "loot_tables/chests/umdh/manor_supply.json")
    st.set(10, 1, 10, "minecraft:crafting_table")
    st.set(11, 1, 10, "umdh:hero_forge")
    st.spawn(8, 1, 8, "umdh:gotham_swat")
    st.spawn(13, 6, 13, "umdh:bat_family_recruit")
    st.sign(10, 2, 3, "WAYNE\nMANOR")
    return st


def fortress_of_solitude():
    sx, sy, sz = 21, 26, 21
    st = Structure(sx, sy, sz)
    rng = Rng("fortress")
    ice, glass = "minecraft:packed_ice", "minecraft:blue_ice"
    st.fill(0, 0, 0, 20, 0, 20, ice)
    # crystal spires of varying height
    spires = [(10, 10, 24), (5, 6, 16), (15, 6, 14), (6, 15, 15), (15, 15, 18),
              (10, 4, 11), (4, 11, 12), (17, 10, 10), (10, 17, 13)]
    for (cx, cz, h) in spires:
        for y in range(1, h):
            r = max(0.7, (h - y) * 0.18 + 0.8)
            st.cylinder(cx, cz, r, y, y, glass if y % 3 else ice)
    # hollow the main spire into a chamber
    for y in range(2, 12):
        st.cylinder(10, 10, 4.2 - y * 0.06, y, y, AIR)
    st.fill(6, 1, 6, 14, 1, 14, "minecraft:snow_block")
    # console of the crystals
    st.fill(9, 2, 9, 11, 2, 11, "minecraft:blue_ice")
    for i in range(3):
        st.set(10, 3 + i, 10, "minecraft:sea_lantern")
    st.set(8, 2, 10, "umdh:cosmic_forge")
    st.loot_chest(12, 2, 10, "loot_tables/chests/umdh/fortress_vault.json")
    st.loot_chest(10, 2, 12, "loot_tables/chests/umdh/fortress_vault.json")
    st.spawn(9, 2, 8, "umdh:kryptonian_sentry")
    st.spawn(12, 2, 12, "umdh:kryptonian_sentry")
    for _ in range(18):
        st.set(rng.randint(1, 19), 1, rng.randint(1, 19), "minecraft:snow_block")
    doorway(st, 10, 2, 6, w=1, h=3)
    st.sign(10, 3, 7, "FORTRESS OF\nSOLITUDE")
    return st


def atlantis_temple():
    sx, sy, sz = 19, 16, 19
    st = Structure(sx, sy, sz)
    pris, dark = "minecraft:prismarine_bricks", "minecraft:dark_prismarine"
    st.fill(0, 0, 0, 18, 0, 18, dark)
    st.fill(1, 1, 1, 17, 1, 17, pris)
    # colonnade
    for x in (2, 9, 16):
        for z in (2, 9, 16):
            pillar(st, x, z, 2, 8, pris)
    st.walls(2, 2, 2, 16, 7, 16, pris)
    st.fill(3, 2, 3, 15, 7, 15, AIR)
    st.fill(2, 8, 2, 16, 8, 16, dark)
    for i in range(3):
        st.fill(3 + i, 9 + i, 3 + i, 15 - i, 9 + i, 15 - i, pris)
    st.set(9, 12, 9, "minecraft:sea_lantern")
    # throne + altar
    st.fill(8, 2, 13, 10, 4, 13, dark)
    st.set(9, 3, 13, "minecraft:sea_lantern")
    st.set(9, 2, 9, "umdh:hero_forge")
    st.loot_chest(5, 2, 5, "loot_tables/chests/umdh/atlantis_vault.json")
    st.loot_chest(13, 2, 13, "loot_tables/chests/umdh/atlantis_vault.json")
    st.loot_chest(13, 2, 5, "loot_tables/chests/umdh/deep_cache.json")
    for pos in ((4, 4), (14, 4), (4, 14), (14, 14)):
        st.set(pos[0], 6, pos[1], "minecraft:sea_lantern")
    st.spawn(6, 2, 9, "umdh:atlantean_guard")
    st.spawn(12, 2, 9, "umdh:atlantean_guard")
    st.spawn(9, 2, 11, "umdh:atlantean_trident_guard")
    doorway(st, 9, 2, 2, w=1, h=3)
    st.sign(9, 3, 3, "ATLANTIS")
    return st


def hall_of_justice():
    sx, sy, sz = 23, 18, 23
    st = Structure(sx, sy, sz)
    stone, trim = "minecraft:smooth_quartz", "minecraft:gold_block"
    st.fill(0, 0, 0, 22, 1, 22, "minecraft:polished_andesite")
    st.fill(2, 2, 2, 20, 2, 20, stone)
    # grand columns across the front
    for x in range(3, 20, 3):
        pillar(st, x, 3, 3, 11, stone)
        st.set(x, 12, 3, trim)
    st.walls(3, 3, 3, 19, 10, 19, stone)
    st.fill(4, 3, 4, 18, 10, 18, AIR)
    st.fill(3, 11, 3, 19, 11, 19, stone)
    st.fill(3, 12, 3, 19, 12, 19, trim)
    # dome
    st.dome(11, 12, 11, 6, stone)
    st.set(11, 18 - 1, 11, "minecraft:sea_lantern")
    # entrance
    for i in range(3):
        st.fill(10, 3 + i, 3, 12, 3 + i, 3, AIR)
    st.fill(4, 3, 4, 18, 3, 18, "minecraft:smooth_stone")
    st.fill(9, 4, 16, 13, 6, 16, "minecraft:light_blue_stained_glass")
    st.set(11, 4, 10, "umdh:hero_forge")
    st.set(9, 4, 10, "minecraft:crafting_table")
    st.loot_chest(7, 4, 16, "loot_tables/chests/umdh/justice_vault.json")
    st.loot_chest(15, 4, 16, "loot_tables/chests/umdh/justice_vault.json")
    st.loot_chest(11, 4, 6, "loot_tables/chests/umdh/hero_supply.json")
    st.spawn(8, 4, 8, "umdh:justice_league_cadet")
    st.spawn(14, 4, 14, "umdh:justice_league_cadet")
    st.spawn(11, 4, 12, "umdh:metropolis_officer")
    st.spawn(6, 4, 12, "umdh:lantern_corps_member")
    st.spawn(16, 4, 12, "umdh:amazon_warrior")
    st.spawn(16, 4, 8, "umdh:amazon_archer")
    lights(st, [(6, 9, 6), (16, 9, 16), (6, 9, 16), (16, 9, 6)])
    st.sign(11, 5, 4, "HALL OF\nJUSTICE")
    return st


# ---------------------------------------------------------------------------
# VILLAIN
# ---------------------------------------------------------------------------


def hydra_base():
    sx, sy, sz = 19, 11, 19
    st = Structure(sx, sy, sz)
    wall = "minecraft:gray_concrete"
    st.fill(0, 0, 0, 18, 0, 18, "minecraft:polished_andesite")
    st.fill(1, 1, 1, 17, 1, 17, "minecraft:smooth_stone")
    st.walls(1, 2, 1, 17, 6, 17, wall)
    st.fill(2, 2, 2, 16, 6, 16, AIR)
    st.fill(1, 7, 1, 17, 7, 17, "minecraft:gray_concrete")
    # perimeter fence
    for x in range(0, 19, 2):
        st.set(x, 1, 0, "minecraft:iron_bars")
        st.set(x, 1, 18, "minecraft:iron_bars")
    # inner cells + armoury
    st.walls(6, 2, 6, 12, 5, 12, "minecraft:iron_block")
    st.fill(7, 2, 7, 11, 5, 11, AIR)
    doorway(st, 9, 2, 6)
    for i in range(3):
        st.fill(9, 2 + i, 1, 9, 2 + i, 1, AIR)
    st.loot_chest(8, 2, 10, "loot_tables/chests/umdh/hydra_armory.json")
    st.loot_chest(10, 2, 10, "loot_tables/chests/umdh/hydra_armory.json")
    st.loot_chest(3, 2, 15, "loot_tables/chests/umdh/villain_cache.json")
    st.fill(8, 2, 8, 10, 3, 8, "minecraft:black_concrete")
    st.set(9, 3, 8, "minecraft:redstone_block")
    for pos in ((4, 4), (14, 4), (4, 14), (14, 14)):
        st.spawn(pos[0], 2, pos[1], "umdh:hydra_soldier")
    st.spawn(9, 2, 9, "umdh:hydra_elite")
    st.spawn(12, 2, 6, "umdh:hydra_flamer")
    st.spawn(6, 2, 12, "umdh:aim_scientist")
    st.sign(9, 3, 2, "HYDRA\nCUT ONE HEAD OFF")
    lights(st, [(4, 5, 9), (14, 5, 9)], "minecraft:redstone_lamp")
    return st


def lexcorp_facility():
    sx, sy, sz = 19, 22, 19
    st = Structure(sx, sy, sz)
    wall, glass = "minecraft:light_gray_concrete", "minecraft:green_stained_glass"
    st.fill(0, 0, 0, 18, 1, 18, "minecraft:polished_andesite")
    for y in range(2, 18):
        st.walls(3, y, 3, 15, y, 15, wall if y % 3 == 0 else glass)
        st.fill(4, y, 4, 14, y, 14, AIR)
        if y % 5 == 2:
            st.fill(4, y, 4, 14, y, 14, "minecraft:smooth_stone")
            st.fill(8, y, 8, 10, y, 10, AIR)
    st.fill(3, 18, 3, 15, 18, 15, wall)
    st.fill(6, 19, 6, 12, 20, 12, wall)
    st.set(9, 21, 9, "minecraft:sea_lantern")
    doorway(st, 9, 2, 3, w=1, h=3)
    # kryptonite containment
    st.fill(8, 3, 8, 10, 5, 10, "minecraft:iron_block")
    st.fill(9, 4, 9, 9, 4, 9, "umdh:kryptonite_block")
    st.loot_chest(5, 3, 9, "loot_tables/chests/umdh/lexcorp_vault.json")
    st.loot_chest(13, 3, 9, "loot_tables/chests/umdh/lexcorp_vault.json")
    st.loot_chest(9, 8, 5, "loot_tables/chests/umdh/villain_cache.json")
    st.spawn(6, 3, 6, "umdh:lexcorp_robot")
    st.spawn(12, 3, 12, "umdh:lexcorp_robot")
    st.spawn(9, 8, 9, "umdh:lexcorp_enforcer")
    st.spawn(9, 3, 12, "umdh:kryptonite_thug")
    st.sign(9, 3, 4, "LEXCORP\nINDUSTRIES")
    return st


def apokolips_portal():
    sx, sy, sz = 17, 16, 17
    st = Structure(sx, sy, sz)
    rng = Rng("apokolips")
    st.fill(0, 0, 0, 16, 0, 16, "minecraft:blackstone")
    st.cylinder(8, 8, 7.4, 1, 1, "umdh:apokolips_stone")
    # the ring
    for a in range(0, 360, 6):
        import math
        rad = math.radians(a)
        x = 8 + int(round(math.cos(rad) * 6))
        y = 8 + int(round(math.sin(rad) * 6))
        st.set(x, max(1, y), 8, "minecraft:crying_obsidian")
        st.set(x, max(1, y), 7, "minecraft:obsidian")
        st.set(x, max(1, y), 9, "minecraft:obsidian")
    for a in range(0, 360, 12):
        import math
        rad = math.radians(a)
        x = 8 + int(round(math.cos(rad) * 4.6))
        y = 8 + int(round(math.sin(rad) * 4.6))
        if y >= 2:
            st.set(x, y, 8, "minecraft:purple_stained_glass")
    # braziers and rubble
    for (x, z) in ((3, 3), (13, 3), (3, 13), (13, 13)):
        pillar(st, x, z, 1, 4, "minecraft:polished_blackstone_bricks")
        st.set(x, 5, z, "minecraft:magma")
    for _ in range(30):
        st.set(rng.randint(1, 15), 1, rng.randint(1, 15),
               rng.pick(["minecraft:blackstone", "minecraft:basalt",
                         "umdh:apokolips_stone", "minecraft:magma"]))
    st.loot_chest(5, 2, 12, "loot_tables/chests/umdh/apokolips_cache.json")
    st.loot_chest(11, 2, 4, "loot_tables/chests/umdh/apokolips_cache.json")
    st.set(8, 2, 12, "umdh:cosmic_forge")
    st.spawn(6, 2, 6, "umdh:parademon")
    st.spawn(10, 2, 10, "umdh:parademon")
    st.spawn(8, 2, 5, "umdh:parademon_brute")
    st.spawn(12, 2, 8, "umdh:apokoliptian_hound")
    st.sign(8, 3, 13, "BOOM TUBE\nTERMINUS")
    return st


def joker_hideout():
    sx, sy, sz = 17, 12, 17
    st = Structure(sx, sy, sz)
    rng = Rng("joker")
    colors = ["minecraft:purple_concrete", "minecraft:green_concrete",
              "minecraft:magenta_concrete", "minecraft:lime_concrete"]
    st.fill(0, 0, 0, 16, 0, 16, "minecraft:polished_andesite")
    st.fill(1, 1, 1, 15, 1, 15, "minecraft:purple_concrete")
    for y in range(2, 8):
        st.walls(1, y, 1, 15, y, 15, colors[y % len(colors)])
        st.fill(2, y, 2, 14, y, 14, AIR)
    st.fill(1, 8, 1, 15, 8, 15, "minecraft:green_concrete")
    # big top roof
    for i in range(4):
        st.cylinder(8, 8, 7.0 - i * 1.6, 9 + i, 9 + i, colors[i % len(colors)])
    st.set(8, 13 - 1, 8, "minecraft:redstone_lamp")
    doorway(st, 8, 2, 1, w=1, h=3)
    # funhouse interior
    for _ in range(24):
        x, z = rng.randint(3, 13), rng.randint(3, 13)
        st.set(x, 2, z, rng.pick(colors))
        if rng.chance(0.3):
            st.set(x, 3, z, "minecraft:tnt")
    st.fill(6, 2, 12, 10, 4, 12, "minecraft:black_concrete")
    st.set(8, 3, 12, "minecraft:lime_stained_glass")
    st.loot_chest(4, 2, 4, "loot_tables/chests/umdh/joker_stash.json")
    st.loot_chest(12, 2, 12, "loot_tables/chests/umdh/joker_stash.json")
    st.loot_chest(12, 2, 4, "loot_tables/chests/umdh/villain_cache.json")
    st.spawn(5, 2, 8, "umdh:joker_thug")
    st.spawn(11, 2, 8, "umdh:joker_thug")
    st.spawn(8, 2, 6, "umdh:joker_bomber")
    st.spawn(8, 2, 10, "umdh:harley_goon")
    st.spawn(6, 2, 11, "umdh:hyena")
    st.sign(8, 3, 2, "HA HA HA\nHA HA HA")
    return st


# ---------------------------------------------------------------------------
# registry
# ---------------------------------------------------------------------------
# (id, builder, biome tags, rarity denominator, y-anchor, ally/villain)
STRUCTURES = [
    ("avengers_tower", avengers_tower, ["plains", "forest", "beach"], 340, "surface",
     "hero"),
    ("stark_lab", stark_lab, ["plains", "desert", "savanna"], 260, "surface", "hero"),
    ("shield_base", shield_base, ["plains", "taiga", "forest", "savanna"], 240, "surface",
     "hero"),
    ("sanctum_sanctorum", sanctum_sanctorum, ["forest", "swamp", "taiga"], 300, "surface",
     "hero"),
    ("wakanda_outpost", wakanda_outpost, ["jungle", "savanna", "forest"], 280, "surface",
     "hero"),
    ("batcave", batcave, ["mountains", "forest", "taiga", "extreme_hills"], 300,
     "underground", "hero"),
    ("wayne_manor", wayne_manor, ["forest", "taiga", "plains"], 360, "surface", "hero"),
    ("fortress_of_solitude", fortress_of_solitude, ["ice", "frozen_peaks", "cold"], 200,
     "surface", "hero"),
    ("atlantis_temple", atlantis_temple, ["ocean", "deep_ocean"], 220, "surface", "hero"),
    ("hall_of_justice", hall_of_justice, ["plains", "savanna", "beach"], 380, "surface",
     "hero"),
    ("hydra_base", hydra_base, ["forest", "taiga", "swamp", "plains"], 220, "surface",
     "villain"),
    ("lexcorp_facility", lexcorp_facility, ["plains", "desert", "savanna"], 280, "surface",
     "villain"),
    ("apokolips_portal", apokolips_portal, ["nether", "netherwastes"], 160, "surface",
     "villain"),
    ("joker_hideout", joker_hideout, ["swamp", "plains", "forest"], 240, "surface",
     "villain"),
]
