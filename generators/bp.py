"""Behaviour pack emitter: items, blocks, entities, loot, recipes, world gen."""

from __future__ import annotations

import json
import os

from data.heroes import HEROES, TIER_COLORS, TIER_NAMES
from data.items import (BLOCKS, MATERIALS, ORES, PROJECTILES, RAW_MATERIALS,
                        SUMMON_ITEMS, WEAPONS)
from data.mobs import BOSSES, MOBS
from data.structures import STRUCTURES

NS = "umdh"
ITEM_FMT = "1.21.40"
BLOCK_FMT = "1.21.0"
ENTITY_FMT = "1.21.0"
RECIPE_FMT = "1.20.10"

PIECES = [
    ("helmet", "slot.armor.head", "armor_head"),
    ("chestplate", "slot.armor.chest", "armor_torso"),
    ("leggings", "slot.armor.legs", "armor_legs"),
    ("boots", "slot.armor.feet", "armor_feet"),
]

# Skill items share six cooldown categories, one per hotbar slot.  Only one suit
# can be worn at a time, so categories never collide between heroes and the
# vanilla cooldown sweep renders on the hotbar for free (and per-player, which is
# exactly what multiplayer needs).
SLOT_COOLDOWN = {s: "%s_slot%d" % (NS, s) for s in range(1, 7)}


def icon(key):
    """minecraft:icon payload for ITEM_FMT (1.21.40+ spelling)."""
    return {"textures": {"default": key}}


def stack(n):
    return {"value": n}


def w(root, rel, obj):
    path = os.path.join(root, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf8") as fh:
        json.dump(obj, fh, indent=2)
        fh.write("\n")


# ---------------------------------------------------------------------------
# items
# ---------------------------------------------------------------------------


def hero_armor_items(root, lang):
    for h in HEROES:
        colour = TIER_COLORS[h["tier"]]
        for piece, slot, ench in PIECES:
            ident = "%s:%s_%s" % (NS, h["id"], piece)
            name = "%s%s %s" % (colour, h["name"], piece.capitalize())
            durability = 420 + h["tier"] * 260
            comp = {
                "minecraft:display_name": {"value": name},
                "minecraft:icon": icon("%s_%s_%s" % (NS, h["id"], piece)),
                "minecraft:max_stack_size": stack(1),
                "minecraft:wearable": {"slot": slot,
                                       "protection": h["armor"][
                                           [p[0] for p in PIECES].index(piece)]},
                "minecraft:durability": {"max_durability": durability},
                "minecraft:enchantable": {"value": 8 + h["tier"] * 3, "slot": ench},
                "minecraft:repairable": {
                    "repair_items": [{"items": ["%s:suit_fragment" % NS],
                                      "repair_amount": durability // 4}]},
                "minecraft:tags": {"tags": ["%s:hero_armor" % NS,
                                            "%s:suit_%s" % (NS, h["id"])]},
                "minecraft:hand_equipped": False,
            }
            if h["tier"] >= 4:
                comp["minecraft:glint"] = True
            w(root, "items/suits/%s_%s.json" % (h["id"], piece), {
                "format_version": ITEM_FMT,
                "minecraft:item": {
                    "description": {
                        "identifier": ident,
                        "menu_category": {"category": "equipment",
                                          "group": "minecraft:itemGroup.name.%s" % (
                                              "helmet" if piece == "helmet" else
                                              "chestplate" if piece == "chestplate" else
                                              "leggings" if piece == "leggings" else
                                              "boots")},
                    },
                    "components": comp,
                }})
            lang["item.%s.name" % ident] = name


def skill_items(root, lang):
    for h in HEROES:
        for ab in h["abilities"]:
            ident = "%s:skill_%s_%d" % (NS, h["id"], ab["slot"])
            label = "%s%s" % (TIER_COLORS[h["tier"]], ab["name"])
            comp = {
                "minecraft:display_name": {"value": label},
                "minecraft:icon": icon("%s_skill_%s_%d" % (NS, h["id"], ab["slot"])),
                "minecraft:max_stack_size": stack(1),
                "minecraft:cooldown": {"category": SLOT_COOLDOWN[ab["slot"]],
                                       "duration": max(0.05, ab["cd"] / 20.0)},
                "minecraft:use_modifiers": {"use_duration": 0.0,
                                            "movement_modifier": 1.0},
                "minecraft:can_destroy_in_creative": False,
                "minecraft:should_despawn": False,
                "minecraft:allow_off_hand": False,
                "minecraft:hand_equipped": False,
                "minecraft:glint": ab["slot"] == 5,
                "minecraft:tags": {"tags": ["%s:skill" % NS,
                                            "%s:skill_%s" % (NS, h["id"])]},
            }
            w(root, "items/skills/%s_%d.json" % (h["id"], ab["slot"]), {
                "format_version": ITEM_FMT,
                "minecraft:item": {
                    "description": {"identifier": ident},
                    "components": comp,
                }})
            lang["item.%s.name" % ident] = label


def material_items(root, lang):
    def emit(ident, name, texture, stack_size, glint, group="items"):
        comp = {
            "minecraft:display_name": {"value": name},
            "minecraft:icon": icon(texture),
            "minecraft:max_stack_size": stack(stack_size),
            "minecraft:tags": {"tags": ["%s:material" % NS]},
        }
        if glint:
            comp["minecraft:glint"] = True
        w(root, "items/%s/%s.json" % (group, ident.split(":")[1]), {
            "format_version": ITEM_FMT,
            "minecraft:item": {
                "description": {"identifier": ident,
                                "menu_category": {"category": "items"}},
                "components": comp,
            }})
        lang["item.%s.name" % ident] = name

    rarity_colour = {1: "§7", 2: "§f", 3: "§b", 4: "§d", 5: "§6"}
    for mid, name, glyph, colour, rarity, glint, lore in MATERIALS:
        emit("%s:%s" % (NS, mid), rarity_colour[rarity] + name,
             "%s_%s" % (NS, mid), 64, glint, "materials")
    for mid, name, glyph, colour in RAW_MATERIALS:
        emit("%s:%s" % (NS, mid), "§f" + name, "%s_%s" % (NS, mid), 64, False,
             "materials")
    for mid, name, glyph, colour, rarity, lore in SUMMON_ITEMS:
        emit("%s:%s" % (NS, mid), "§6" + name, "%s_%s" % (NS, mid), 1, True,
             "catalysts")


def weapon_items(root, lang):
    for wp in WEAPONS:
        ident = "%s:%s" % (NS, wp["id"])
        name = "§6" + wp["name"] if wp["tier"] >= 5 else "§d" + wp["name"]
        comp = {
            "minecraft:display_name": {"value": name},
            "minecraft:icon": icon("%s_%s" % (NS, wp["id"])),
            "minecraft:max_stack_size": stack(1),
            "minecraft:damage": {"value": wp["dmg"]},
            "minecraft:durability": {"max_durability": wp["durability"]},
            "minecraft:hand_equipped": True,
            "minecraft:enchantable": {"value": 10 + wp["tier"] * 2, "slot": "sword"},
            "minecraft:use_modifiers": {"use_duration": 0.0, "movement_modifier": 1.0},
            "minecraft:cooldown": {"category": "%s_weapon" % NS,
                                   "duration": max(0.1, wp["ability"]["cd"] / 20.0)},
            "minecraft:repairable": {
                "repair_items": [{"items": ["%s:upgrade_core" % NS],
                                  "repair_amount": wp["durability"] // 3}]},
            "minecraft:tags": {"tags": ["%s:weapon" % NS, "minecraft:is_sword"]},
        }
        if wp["tier"] >= 4:
            comp["minecraft:glint"] = True
        w(root, "items/weapons/%s.json" % wp["id"], {
            "format_version": ITEM_FMT,
            "minecraft:item": {
                "description": {"identifier": ident,
                                "menu_category": {"category": "equipment",
                                                  "group": "minecraft:itemGroup.name.sword"}},
                "components": comp,
            }})
        lang["item.%s.name" % ident] = name


def utility_items(root, lang):
    """The codex is the player's progression screen; it is craftable turn one."""
    w(root, "items/codex.json", {
        "format_version": ITEM_FMT,
        "minecraft:item": {
            "description": {"identifier": "%s:hero_codex" % NS,
                            "menu_category": {"category": "items"}},
            "components": {
                "minecraft:display_name": {"value": "§eHero Codex"},
                "minecraft:icon": icon("%s_hero_codex" % NS),
                "minecraft:max_stack_size": stack(1),
                "minecraft:use_modifiers": {"use_duration": 0.0,
                                            "movement_modifier": 1.0},
                "minecraft:tags": {"tags": ["%s:utility" % NS]},
            }}})
    lang["item.%s:hero_codex.name" % NS] = "§eHero Codex"


# ---------------------------------------------------------------------------
# blocks
# ---------------------------------------------------------------------------


def blocks(root, lang):
    for bid, name, colours, light, craft_tag in BLOCKS:
        ident = "%s:%s" % (NS, bid)
        comp = {
            "minecraft:geometry": "minecraft:geometry.full_block",
            "minecraft:material_instances": {
                "*": {"texture": "%s_%s" % (NS, bid), "render_method": "opaque"}},
            "minecraft:destructible_by_mining": {"seconds_to_destroy": 3.5},
            "minecraft:destructible_by_explosion": {"explosion_resistance": 24},
            "minecraft:map_color": colours[0],
            "minecraft:light_dampening": 15,
            "minecraft:loot": "loot_tables/blocks/%s.json" % bid,
        }
        if light:
            comp["minecraft:light_emission"] = light
        if craft_tag:
            comp["minecraft:crafting_table"] = {
                "table_name": name,
                "crafting_tags": [craft_tag],
            }
        w(root, "blocks/%s.json" % bid, {
            "format_version": BLOCK_FMT,
            "minecraft:block": {
                "description": {"identifier": ident,
                                "menu_category": {"category": "construction"}},
                "components": comp,
            }})
        w(root, "loot_tables/blocks/%s.json" % bid, {
            "pools": [{"rolls": 1, "entries": [
                {"type": "item", "name": ident, "weight": 1}]}]})
        lang["tile.%s.name" % ident] = name

    for bid, name, base, speck, tier, drop, xp, yrange, veins in ORES:
        ident = "%s:%s" % (NS, bid)
        w(root, "blocks/%s.json" % bid, {
            "format_version": BLOCK_FMT,
            "minecraft:block": {
                "description": {"identifier": ident,
                                "menu_category": {"category": "nature"}},
                "components": {
                    "minecraft:geometry": "minecraft:geometry.full_block",
                    "minecraft:material_instances": {
                        "*": {"texture": "%s_%s" % (NS, bid),
                              "render_method": "opaque"}},
                    "minecraft:destructible_by_mining": {
                        "seconds_to_destroy": 3.0 + tier},
                    "minecraft:destructible_by_explosion": {
                        "explosion_resistance": 15},
                    "minecraft:map_color": speck,
                    "minecraft:loot": "loot_tables/blocks/%s.json" % bid,
                }}})
        w(root, "loot_tables/blocks/%s.json" % bid, {
            "pools": [{"rolls": 1, "entries": [{
                "type": "item", "name": drop, "weight": 1,
                "functions": [
                    {"function": "set_count", "count": {"min": 1, "max": 2}},
                    {"function": "looting_enchant", "count": {"min": 0, "max": 2}},
                ]}]}]})
        lang["tile.%s.name" % ident] = name


# ---------------------------------------------------------------------------
# entities
# ---------------------------------------------------------------------------


def _target_filter(families, max_dist=24):
    return [{
        "filters": {"any_of": [{"test": "is_family", "subject": "other", "value": f}
                               for f in families]},
        "max_dist": max_dist,
        "must_see": True,
        "must_see_forget_duration": 12.0,
    }]


def _base_components(m, families, hostile_to):
    speed = m["speed"]
    # plate armour is folded into effective health: one number, no schema risk
    hp = int(round(m["hp"] * (1 + m["armor"] * 0.06)))
    comp = {
        "minecraft:type_family": {"family": families},
        "minecraft:health": {"value": hp, "max": hp},
        "minecraft:attack": {"damage": m["dmg"]},
        "minecraft:movement": {"value": speed},
        "minecraft:knockback_resistance": {"value": m["kb_resist"]},
        "minecraft:physics": {},
        "minecraft:jump.static": {},
        "minecraft:can_climb": {},
        "minecraft:nameable": {},
        "minecraft:pushable": {"is_pushable": True, "is_pushable_by_piston": True},
        "minecraft:collision_box": {"width": 0.6 * m["scale"],
                                    "height": 1.9 * m["scale"]},
        "minecraft:loot": {"table": "loot_tables/entities/%s.json" % m["id"]},
        "minecraft:experience_reward": {
            "on_death": "query.last_hit_by_player ? %d : 0" % m["xp"]},
        "minecraft:scale": {"value": m["scale"]},
        "minecraft:conditional_bandwidth_optimization": {},
        "minecraft:behavior.hurt_by_target": {"priority": 1},
        "minecraft:behavior.nearest_attackable_target": {
            "priority": 2, "must_see": True, "reselect_targets": True,
            "within_radius": m["follow"],
            "entity_types": _target_filter(hostile_to, m["follow"])},
        "minecraft:behavior.melee_attack": {"priority": 4, "track_target": True,
                                            "speed_multiplier": 1.15},
        "minecraft:behavior.random_stroll": {"priority": 7, "speed_multiplier": 0.9},
        "minecraft:behavior.look_at_player": {"priority": 8, "look_distance": 8},
        "minecraft:behavior.random_look_around": {"priority": 9},
        "minecraft:despawn": {"despawn_from_distance": {
            "max_distance": 128, "min_distance": 96}},
    }
    if m["fire_immune"]:
        comp["minecraft:fire_immune"] = True
    if m["flying"]:
        comp["minecraft:movement.fly"] = {}
        comp["minecraft:navigation.hover"] = {
            "can_path_over_water": True, "can_sink": False, "can_pass_doors": False,
            "can_path_from_air": True, "avoid_water": True, "avoid_damage_blocks": True}
        comp["minecraft:behavior.float_wander"] = {
            "priority": 6, "xz_dist": 10, "y_dist": 7, "y_offset": -1,
            "random_reselect": True, "float_duration": [0.1, 0.9]}
        comp["minecraft:jump.static"] = {}
        comp["minecraft:collision_box"] = {"width": 0.7 * m["scale"],
                                           "height": 1.4 * m["scale"]}
    elif m["aquatic"]:
        comp["minecraft:movement.basic"] = {}
        comp["minecraft:navigation.generic"] = {
            "can_path_over_water": True, "can_swim": True, "can_walk": True,
            "can_breach": True, "is_amphibious": True, "avoid_damage_blocks": True}
        comp["minecraft:breathable"] = {"total_supply": 15, "suffocate_time": -1,
                                        "breathes_air": True, "breathes_water": True}
        comp["minecraft:behavior.swim_wander"] = {"priority": 6}
    else:
        comp["minecraft:movement.basic"] = {}
        comp["minecraft:navigation.walk"] = {
            "can_path_over_water": True, "avoid_water": True,
            "avoid_damage_blocks": True, "can_pass_doors": True,
            "can_open_doors": True}
        comp["minecraft:behavior.float"] = {"priority": 0}
    if not m["aquatic"]:
        comp.setdefault("minecraft:breathable", {"total_supply": 15,
                                                 "suffocate_time": -1})
    if m["ranged"]:
        r = m["ranged"]
        comp["minecraft:shooter"] = {"def": r["entity"], "power": r["power"]}
        comp["minecraft:behavior.ranged_attack"] = {
            "priority": 3, "burst_shots": 1,
            "attack_interval_min": r["interval"][0] / 20.0,
            "attack_interval_max": r["interval"][1] / 20.0,
            "attack_radius": 18.0, "attack_radius_min": 3.0,
            "speed_multiplier": 1.0, "charge_charged_trigger": 0.0}
    if m["extra"].get("healer"):
        comp["minecraft:behavior.random_stroll"]["priority"] = 5
    if m["extra"].get("ignite_attack"):
        comp["minecraft:attack"]["effect_name"] = "wither"
        comp["minecraft:attack"]["effect_duration"] = 3
    return comp


def mob_entities(root, lang):
    for m in MOBS:
        ident = "%s:%s" % (NS, m["id"])
        if m["faction"] == "villain":
            families = ["mob", "monster", "%s_villain" % NS, m["id"]]
            hostile = ["player", "%s_ally" % NS, "villager"]
        else:
            families = ["mob", "%s_ally" % NS, m["id"]]
            hostile = ["%s_villain" % NS, "monster"]
        if m["extra"].get("mechanical"):
            families.append("%s_machine" % NS)
        comp = _base_components(m, families, hostile)
        groups = {"%s:despawn" % NS: {"minecraft:instant_despawn": {}}}
        events = {"%s:despawn" % NS: {"add": {"component_groups":
                                              ["%s:despawn" % NS]}}}
        if m["faction"] == "villain":
            # Telepaths and hackers flip a villain onto the player's side; the
            # group swaps its family and retargets it at its former allies.
            groups["%s:charmed" % NS] = {
                "minecraft:type_family": {
                    "family": ["mob", "%s_ally" % NS, "%s_charmed" % NS, m["id"]]},
                "minecraft:behavior.nearest_attackable_target": {
                    "priority": 2, "must_see": True, "reselect_targets": True,
                    "within_radius": m["follow"],
                    "entity_types": _target_filter(["%s_villain" % NS, "monster"],
                                                   m["follow"])},
            }
            events["%s:charm" % NS] = {"add": {"component_groups":
                                               ["%s:charmed" % NS]}}
        w(root, "entities/mobs/%s.json" % m["id"], {
            "format_version": ENTITY_FMT,
            "minecraft:entity": {
                "description": {"identifier": ident, "is_spawnable": True,
                                "is_summonable": True, "is_experimental": False},
                "component_groups": groups,
                "events": events,
                "components": comp,
            }})
        _mob_loot(root, m)
        lang["entity.%s.name" % ident] = m["name"]
        if m["spawn"]:
            _spawn_rule(root, m)


def _mob_loot(root, m):
    pools = []
    for entry in m["loot"]:
        item, lo, hi, chance = entry
        pools.append({
            "rolls": 1,
            "conditions": [{"condition": "random_chance", "chance": chance}],
            "entries": [{"type": "item", "name": item, "weight": 1, "functions": [
                {"function": "set_count", "count": {"min": max(1, lo), "max": hi}},
                {"function": "looting_enchant", "count": {"min": 0, "max": 1}},
            ]}]})
    if not pools:
        pools.append({"rolls": 0, "entries": []})
    w(root, "loot_tables/entities/%s.json" % m["id"], {"pools": pools})


def _spawn_rule(root, m):
    sp = m["spawn"]
    conditions = {
        "minecraft:spawns_on_surface": {},
        "minecraft:difficulty_filter": {"min": "easy", "max": "hard"},
        "minecraft:weight": {"default": sp["weight"]},
        "minecraft:herd": {"min_size": sp["herd"][0], "max_size": sp["herd"][1]},
        "minecraft:biome_filter": {
            "any_of": [{"test": "has_biome_tag", "operator": "==", "value": b}
                       for b in sp["biomes"]]},
    }
    if sp.get("night"):
        conditions["minecraft:brightness_filter"] = {"min": 0, "max": 7,
                                                     "adjust_for_weather": True}
    w(root, "spawn_rules/%s.json" % m["id"], {
        "format_version": "1.8.0",
        "minecraft:spawn_rules": {
            "description": {"identifier": "%s:%s" % (NS, m["id"]),
                            "population_control": "monster"},
            "conditions": [conditions],
        }})


def boss_entities(root, lang):
    for b in BOSSES:
        ident = "%s:%s" % (NS, b["id"])
        fake = dict(b)
        fake.setdefault("ranged", None)
        fake.setdefault("extra", {})
        fake.setdefault("follow", 48)
        fake.setdefault("aquatic", False)
        fake.setdefault("flying", False)
        fake.setdefault("spawn", None)
        comp = _base_components(fake, ["mob", "monster", "%s_villain" % NS,
                                       "%s_boss" % NS, b["id"]],
                                ["player", "%s_ally" % NS])
        comp["minecraft:boss"] = {"should_darken_sky": True, "hud_range": 60,
                                  "name": b["title"]}
        comp["minecraft:persistent"] = {}
        comp.pop("minecraft:despawn", None)
        comp["minecraft:knockback_resistance"] = {"value": b["kb_resist"],
                                                  "max": b["kb_resist"]}
        comp["minecraft:damage_sensor"] = {"triggers": [
            {"cause": "fall", "deals_damage": False},
            {"cause": "drowning", "deals_damage": False},
        ]}
        comp["minecraft:behavior.nearest_attackable_target"]["within_radius"] = 48
        w(root, "entities/bosses/%s.json" % b["id"], {
            "format_version": ENTITY_FMT,
            "minecraft:entity": {
                "description": {"identifier": ident, "is_spawnable": False,
                                "is_summonable": True, "is_experimental": False},
                "component_groups": {
                    "%s:enrage" % NS: {
                        "minecraft:movement": {"value": b["speed"] * 1.35},
                        "minecraft:attack": {"damage": int(b["dmg"] * 1.4)},
                    }},
                "events": {
                    "%s:enrage" % NS: {"add": {"component_groups":
                                               ["%s:enrage" % NS]}}},
                "components": comp,
            }})
        pools = []
        for item, lo, hi, chance in b["loot"]:
            pools.append({"rolls": 1, "entries": [{
                "type": "item", "name": item, "weight": 1,
                "functions": [{"function": "set_count",
                               "count": {"min": lo, "max": hi}}]}]})
        w(root, "loot_tables/entities/%s.json" % b["id"], {"pools": pools})
        lang["entity.%s.name" % ident] = b["name"]


def projectile_entities(root, lang):
    for pid, name, model, colours, gravity, behaviour in PROJECTILES:
        ident = "%s:%s" % (NS, pid)
        on_hit = {
            "impact_damage": {"damage": 4, "knockback": True,
                              "destroy_on_hit": not behaviour.get("return"),
                              "semi_random_diff_damage": False},
            "remove_on_hit": {} if not behaviour.get("return") else {},
        }
        if behaviour.get("explode"):
            on_hit["definition_event"] = {"event_trigger": {
                "event": "%s:explode" % NS, "target": "self"}}
        comp = {
            "minecraft:projectile": {
                "on_hit": on_hit,
                "hit_sound": "bow.hit",
                "power": 2.0,
                "gravity": gravity,
                "uncertainty_base": 0,
                "uncertainty_multiplier": 0,
                "anchor": 1,
                "should_bounce": bool(behaviour.get("bounce")),
                "offset": [0, -0.1, 0],
                "reflect_on_hurt": False,
            },
            "minecraft:physics": {"has_gravity": gravity > 0.0},
            "minecraft:collision_box": {"width": 0.28, "height": 0.28},
            "minecraft:conditional_bandwidth_optimization": {},
            "minecraft:type_family": {"family": ["%s_projectile" % NS, pid]},
        }
        groups = {}
        events = {}
        if behaviour.get("explode"):
            groups["%s:exploded" % NS] = {
                "minecraft:explode": {
                    "fuse_length": 0, "fuse_lit": True,
                    "power": behaviour["explode"],
                    "causes_fire": bool(behaviour.get("fire")),
                    "destroy_affected_by_griefing": True,
                    "breaks_blocks": False},
            }
            events["%s:explode" % NS] = {"add": {"component_groups":
                                                 ["%s:exploded" % NS]}}
        w(root, "entities/projectiles/%s.json" % pid, {
            "format_version": ENTITY_FMT,
            "minecraft:entity": {
                "description": {"identifier": ident, "is_spawnable": False,
                                "is_summonable": True, "is_experimental": False},
                "component_groups": groups,
                "events": events,
                "components": comp,
            }})
        lang["entity.%s.name" % ident] = name


# ---------------------------------------------------------------------------
# recipes
# ---------------------------------------------------------------------------

TIER_PRIMARY = {
    1: "%s:bat_alloy" % NS,
    2: "%s:alien_alloy" % NS,
    3: "%s:vibranium_ingot" % NS,
    4: "%s:adamantium_ingot" % NS,
    5: "%s:dwarf_star_alloy" % NS,
}
TIER_CATALYST = {
    1: "%s:hero_token" % NS,
    2: "%s:upgrade_core" % NS,
    3: "%s:upgrade_core" % NS,
    4: "%s:cosmic_shard" % NS,
    5: "%s:infinity_fragment" % NS,
}
HERO_PRIMARY = {
    "thor": "%s:uru_ingot" % NS,
    "loki": "%s:uru_ingot" % NS,
    "wonder_woman": "%s:amazonium" % NS,
    "aquaman": "%s:atlantean_pearl" % NS,
    "black_panther": "%s:vibranium_ingot" % NS,
    "wolverine": "%s:adamantium_ingot" % NS,
    "green_lantern": "%s:dwarf_star_alloy" % NS,
    "darkseid": "%s:apokoliptian_ore" % NS,
    "flash": "%s:speed_force_shard" % NS,
    "reverse_flash": "%s:speed_force_shard" % NS,
    "venom": "%s:symbiote_sample" % NS,
    "carnage": "%s:symbiote_sample" % NS,
    "iron_man": "%s:arc_reactor" % NS,
    "batman": "%s:bat_alloy" % NS,
    "deathstroke": "%s:promethium" % NS,
    "ghost_rider": "%s:nth_metal" % NS,
    "moon_knight": "%s:nth_metal" % NS,
    "scarlet_witch": "%s:chaos_shard" % NS,
    "raven": "%s:chaos_shard" % NS,
    "doctor_strange": "%s:chaos_shard" % NS,
    "superman": "%s:cosmic_shard" % NS,
    "martian_manhunter": "%s:cosmic_shard" % NS,
}

PATTERNS = {
    "helmet": ["AAA", "ABA"],
    "chestplate": ["A A", "ABA", "AAA"],
    "leggings": ["AAA", "ABA", "A A"],
    "boots": ["ABA", "A A"],
}


def recipes(root):
    def shaped(rid, pattern, keys, result, count, tags, priority=0):
        w(root, "recipes/%s.json" % rid, {
            "format_version": RECIPE_FMT,
            "minecraft:recipe_shaped": {
                "description": {"identifier": "%s:%s" % (NS, rid)},
                "tags": tags,
                "priority": priority,
                "pattern": pattern,
                "key": {k: {"item": v} for k, v in keys.items()},
                "result": {"item": result, "count": count},
            }})

    def shapeless(rid, ingredients, result, count, tags):
        w(root, "recipes/%s.json" % rid, {
            "format_version": RECIPE_FMT,
            "minecraft:recipe_shapeless": {
                "description": {"identifier": "%s:%s" % (NS, rid)},
                "tags": tags,
                "ingredients": [{"item": i} for i in ingredients],
                "result": {"item": result, "count": count},
            }})

    def furnace(rid, inp, result, tags):
        w(root, "recipes/%s.json" % rid, {
            "format_version": RECIPE_FMT,
            "minecraft:recipe_furnace": {
                "description": {"identifier": "%s:%s" % (NS, rid)},
                "tags": tags,
                "input": inp,
                "output": result,
            }})

    # ---- suits -----------------------------------------------------------
    for h in HEROES:
        primary = HERO_PRIMARY.get(h["id"], TIER_PRIMARY[h["tier"]])
        catalyst = TIER_CATALYST[h["tier"]]
        station = ["cosmic_forge"] if h["tier"] >= 4 else ["hero_forge"]
        for piece, _slot, _e in PIECES:
            shaped("suit_%s_%s" % (h["id"], piece), PATTERNS[piece],
                   {"A": primary, "B": catalyst},
                   "%s:%s_%s" % (NS, h["id"], piece), 1, station)

    # ---- weapons ---------------------------------------------------------
    for wp in WEAPONS:
        mat = TIER_PRIMARY[min(5, wp["tier"])]
        if wp["owner"]:
            mat = HERO_PRIMARY.get(wp["owner"], mat)
        station = ["cosmic_forge"] if wp["tier"] >= 4 else ["hero_forge"]
        shaped("weapon_%s" % wp["id"], [" A ", " A ", " B "],
               {"A": mat, "B": "%s:upgrade_core" % NS},
               "%s:%s" % (NS, wp["id"]), 1, station)

    # ---- boss catalysts --------------------------------------------------
    catalyst_costs = {
        "sanctuary_beacon": ("%s:cosmic_shard" % NS, "%s:villain_token" % NS),
        "ultron_core": ("%s:upgrade_core" % NS, "%s:adamantium_ingot" % NS),
        "tesseract_key": ("%s:tesseract_shard" % NS, "%s:uru_ingot" % NS),
        "eternal_flame": ("%s:uru_ingot" % NS, "%s:nth_metal" % NS),
        "time_core": ("%s:cosmic_shard" % NS, "%s:upgrade_core" % NS),
        "mother_box": ("%s:mother_box_core" % NS, "%s:apokoliptian_ore" % NS),
        "doomsday_cocoon": ("%s:promethium" % NS, "%s:kryptonite_crystal" % NS),
        "brainiac_node": ("%s:alien_alloy" % NS, "%s:upgrade_core" % NS),
        "war_helm": ("%s:amazonium" % NS, "%s:nth_metal" % NS),
        "tachyon_device": ("%s:speed_force_shard" % NS, "%s:upgrade_core" % NS),
    }
    for cid, name, glyph, colour, rarity, lore in SUMMON_ITEMS:
        a, b = catalyst_costs[cid]
        shaped("catalyst_%s" % cid, ["ABA", "BCB", "ABA"],
               {"A": a, "B": b, "C": "%s:villain_token" % NS},
               "%s:%s" % (NS, cid), 1, ["cosmic_forge"])

    # ---- stations & economy ---------------------------------------------
    shaped("hero_forge", ["III", "ICI", "III"],
           {"I": "minecraft:iron_ingot", "C": "minecraft:crafting_table"},
           "%s:hero_forge" % NS, 1, ["crafting_table"])
    shaped("cosmic_forge", ["OUO", "UHU", "OUO"],
           {"O": "minecraft:obsidian", "U": "%s:upgrade_core" % NS,
            "H": "%s:hero_forge" % NS},
           "%s:cosmic_forge" % NS, 1, ["crafting_table"])
    shaped("hero_codex", ["PPP", "PBP", "PPP"],
           {"P": "minecraft:paper", "B": "minecraft:book"},
           "%s:hero_codex" % NS, 1, ["crafting_table"])
    shaped("upgrade_core", ["RTR", "TDT", "RTR"],
           {"R": "minecraft:redstone", "T": "%s:hero_token" % NS,
            "D": "minecraft:diamond"},
           "%s:upgrade_core" % NS, 2, ["crafting_table", "hero_forge"])
    shapeless("hero_token_from_villain", ["%s:villain_token" % NS,
                                          "%s:villain_token" % NS,
                                          "minecraft:gold_ingot"],
              "%s:hero_token" % NS, 1, ["crafting_table", "hero_forge"])
    shaped("suit_fragment", ["LL", "LL"], {"L": "minecraft:leather"},
           "%s:suit_fragment" % NS, 1, ["crafting_table"])
    shaped("bat_alloy", ["III", "ICI", "III"],
           {"I": "minecraft:iron_ingot", "C": "minecraft:coal"},
           "%s:bat_alloy" % NS, 2, ["crafting_table", "hero_forge"])
    shaped("arc_reactor", ["IRI", "RDR", "IRI"],
           {"I": "minecraft:iron_ingot", "R": "minecraft:redstone",
            "D": "minecraft:diamond"},
           "%s:arc_reactor" % NS, 1, ["hero_forge"])
    shaped("alien_alloy", ["AA", "AA"], {"A": "minecraft:amethyst_shard"},
           "%s:alien_alloy" % NS, 1, ["crafting_table", "hero_forge"])
    shaped("dwarf_star_alloy", ["GCG", "CSC", "GCG"],
           {"G": "minecraft:gold_ingot", "C": "%s:cosmic_shard" % NS,
            "S": "minecraft:nether_star"},
           "%s:dwarf_star_alloy" % NS, 2, ["cosmic_forge"])
    # Beating Darkseid opens a second route to the tier-5 catalyst, so the
    # endgame does not dead-end on a single boss.
    shapeless("infinity_from_antilife",
              ["%s:anti_life_shard" % NS] + ["%s:cosmic_shard" % NS] * 4,
              "%s:infinity_fragment" % NS, 1, ["cosmic_forge"])

    # smelting for raw ores
    for raw, ingot in (("vibranium_raw", "vibranium_ingot"),
                       ("uru_raw", "uru_ingot"),
                       ("adamantium_raw", "adamantium_ingot"),
                       ("promethium_raw", "promethium"),
                       ("nth_metal_raw", "nth_metal")):
        furnace("smelt_%s" % raw, "%s:%s" % (NS, raw), "%s:%s" % (NS, ingot),
                ["furnace", "blast_furnace"])

    # storage blocks both ways
    for block, ingot in (("vibranium_block", "vibranium_ingot"),
                         ("uru_block", "uru_ingot"),
                         ("adamantium_block", "adamantium_ingot"),
                         ("kryptonite_block", "kryptonite_crystal"),
                         ("nth_metal_block", "nth_metal"),
                         ("promethium_block", "promethium")):
        shaped("pack_%s" % block, ["III", "III", "III"],
               {"I": "%s:%s" % (NS, ingot)}, "%s:%s" % (NS, block), 1,
               ["crafting_table"])
        shapeless("unpack_%s" % block, ["%s:%s" % (NS, block)],
                  "%s:%s" % (NS, ingot), 9, ["crafting_table"])
    shaped("arc_reactor_block", ["III", "IAI", "III"],
           {"I": "minecraft:iron_block", "A": "%s:arc_reactor" % NS},
           "%s:arc_reactor_block" % NS, 1, ["crafting_table", "hero_forge"])
    shaped("apokolips_stone", ["BB", "BB"], {"B": "minecraft:blackstone"},
           "%s:apokolips_stone" % NS, 4, ["crafting_table"])


# ---------------------------------------------------------------------------
# chest loot & world generation
# ---------------------------------------------------------------------------

CHEST_TABLES = {
    "avengers_tower": [("%s:hero_token" % NS, 2, 5, 3), ("%s:upgrade_core" % NS, 1, 3, 3),
                       ("%s:arc_reactor" % NS, 1, 1, 1), ("minecraft:iron_ingot", 3, 8, 4),
                       ("%s:suit_fragment" % NS, 1, 4, 3)],
    "tech_cache": [("%s:upgrade_core" % NS, 1, 2, 4), ("%s:alien_alloy" % NS, 1, 3, 3),
                   ("minecraft:redstone", 4, 12, 4), ("%s:hero_token" % NS, 1, 2, 3),
                   ("%s:tesseract_shard" % NS, 1, 1, 1)],
    "shield_armory": [("%s:hero_token" % NS, 2, 4, 4), ("%s:bat_alloy" % NS, 2, 5, 3),
                      ("minecraft:iron_ingot", 4, 10, 4),
                      ("%s:suit_fragment" % NS, 1, 3, 3)],
    "shield_supply": [("minecraft:bread", 2, 6, 5), ("minecraft:iron_ingot", 1, 4, 4),
                      ("%s:hero_token" % NS, 1, 2, 3)],
    "sanctum_relics": [("%s:chaos_shard" % NS, 1, 3, 4), ("%s:hero_token" % NS, 2, 4, 3),
                       ("%s:tesseract_shard" % NS, 1, 1, 1),
                       ("minecraft:ender_pearl", 1, 3, 3),
                       ("%s:cosmic_shard" % NS, 1, 1, 1)],
    "mystic_cache": [("%s:chaos_shard" % NS, 1, 2, 4), ("minecraft:lapis_lazuli", 3, 9, 4),
                     ("%s:hero_token" % NS, 1, 2, 3)],
    "wakanda_vault": [("%s:vibranium_ingot" % NS, 1, 3, 4),
                      ("%s:hero_token" % NS, 2, 4, 3),
                      ("%s:upgrade_core" % NS, 1, 2, 3)],
    "batcave": [("%s:bat_alloy" % NS, 3, 6, 4), ("%s:hero_token" % NS, 2, 4, 4),
                ("%s:batarang_item" % NS, 1, 1, 2), ("%s:grapple_gun" % NS, 1, 1, 1)],
    "wayne_cache": [("minecraft:gold_ingot", 2, 6, 4), ("%s:hero_token" % NS, 1, 3, 4),
                    ("%s:bat_alloy" % NS, 1, 4, 3)],
    "manor_supply": [("minecraft:bread", 2, 5, 5), ("minecraft:gold_ingot", 1, 3, 4),
                     ("%s:suit_fragment" % NS, 1, 2, 3)],
    "fortress_vault": [("%s:cosmic_shard" % NS, 1, 2, 3),
                       ("%s:speed_force_shard" % NS, 1, 2, 2),
                       ("%s:kryptonite_crystal" % NS, 1, 2, 3),
                       ("%s:hero_token" % NS, 3, 6, 4),
                       ("%s:upgrade_core" % NS, 1, 3, 3)],
    "atlantis_vault": [("%s:atlantean_pearl" % NS, 1, 4, 4),
                       ("%s:hero_token" % NS, 2, 4, 3),
                       ("minecraft:prismarine_crystals", 2, 6, 4)],
    "deep_cache": [("%s:atlantean_pearl" % NS, 1, 2, 4), ("minecraft:heart_of_the_sea",
                                                          1, 1, 1),
                   ("%s:hero_token" % NS, 1, 2, 3)],
    "justice_vault": [("%s:hero_token" % NS, 3, 6, 4), ("%s:upgrade_core" % NS, 1, 3, 3),
                      ("%s:amazonium" % NS, 1, 2, 2), ("%s:nth_metal" % NS, 1, 2, 2),
                      ("%s:speed_force_shard" % NS, 1, 2, 1),
                      ("%s:dwarf_star_alloy" % NS, 1, 1, 1)],
    "hero_supply": [("minecraft:golden_apple", 1, 2, 3), ("%s:hero_token" % NS, 1, 3, 4),
                    ("minecraft:iron_ingot", 3, 8, 4)],
    "hydra_armory": [("%s:villain_token" % NS, 2, 5, 4), ("%s:suit_fragment" % NS, 1, 4, 3),
                     ("minecraft:tnt", 1, 3, 3), ("%s:upgrade_core" % NS, 1, 2, 2)],
    "villain_cache": [("%s:villain_token" % NS, 2, 4, 4), ("minecraft:gunpowder", 3, 8, 4),
                      ("%s:suit_fragment" % NS, 1, 3, 3)],
    "lexcorp_vault": [("%s:kryptonite_crystal" % NS, 1, 3, 4),
                      ("%s:upgrade_core" % NS, 2, 4, 3),
                      ("%s:villain_token" % NS, 2, 5, 3)],
    "apokolips_cache": [("%s:apokoliptian_ore" % NS, 2, 5, 4),
                        ("%s:villain_token" % NS, 3, 6, 3),
                        ("%s:mother_box_core" % NS, 1, 1, 1)],
    "joker_stash": [("%s:villain_token" % NS, 2, 5, 4), ("minecraft:tnt", 2, 4, 3),
                    ("minecraft:gunpowder", 4, 10, 4),
                    ("%s:suit_fragment" % NS, 1, 3, 3)],
}


def chest_loot(root):
    for name, entries in CHEST_TABLES.items():
        pools = [{
            "rolls": {"min": 2, "max": 4},
            "entries": [{
                "type": "item", "name": item, "weight": weight,
                "functions": [{"function": "set_count",
                               "count": {"min": lo, "max": hi}}],
            } for item, lo, hi, weight in entries],
        }]
        w(root, "loot_tables/chests/umdh/%s.json" % name, {"pools": pools})


def world_gen(root):
    # --- structures ---
    for sid, _builder, biomes, denom, anchor, side in STRUCTURES:
        w(root, "features/%s_feature.json" % sid, {
            "format_version": "1.13.0",
            "minecraft:structure_template_feature": {
                "description": {"identifier": "%s:%s_feature" % (NS, sid)},
                "structure_name": "%s:%s" % (NS, sid),
                "adjustment_radius": 8,
                "facing_direction": "random",
                "constraints": {"grounded": {}, "unburied": {}},
            }})
        conditions = {
            "placement_pass": "surface_pass",
            "minecraft:biome_filter": {
                "any_of": [{"test": "has_biome_tag", "operator": "==", "value": b}
                           for b in biomes]},
        }
        y_expr = "query.heightmap(variable.worldx, variable.worldz)"
        if anchor == "underground":
            conditions["placement_pass"] = "underground_pass"
            y_expr = {"distribution": "uniform", "extent": [12, 44]}
        w(root, "feature_rules/%s_rule.json" % sid, {
            "format_version": "1.13.0",
            "minecraft:feature_rules": {
                "description": {"identifier": "%s:%s_rule" % (NS, sid),
                                "places_feature": "%s:%s_feature" % (NS, sid)},
                "conditions": conditions,
                "distribution": {
                    "iterations": 1,
                    "scatter_chance": {"numerator": 1, "denominator": denom},
                    "x": {"distribution": "uniform", "extent": [0, 15]},
                    "z": {"distribution": "uniform", "extent": [0, 15]},
                    "y": y_expr,
                },
            }})

    # --- ores ---
    for bid, name, base, speck, tier, drop, xp, yrange, veins in ORES:
        w(root, "features/%s_feature.json" % bid, {
            "format_version": "1.13.0",
            "minecraft:ore_feature": {
                "description": {"identifier": "%s:%s_feature" % (NS, bid)},
                "count": 4 if tier <= 3 else 3,
                "replace_rules": [{
                    "places_block": "%s:%s" % (NS, bid),
                    "may_replace": ["minecraft:stone", "minecraft:deepslate",
                                    "minecraft:tuff", "minecraft:andesite",
                                    "minecraft:diorite", "minecraft:granite"],
                }],
            }})
        w(root, "features/%s_scatter.json" % bid, {
            "format_version": "1.13.0",
            "minecraft:scatter_feature": {
                "description": {"identifier": "%s:%s_scatter" % (NS, bid)},
                "places_feature": "%s:%s_feature" % (NS, bid),
                "iterations": veins,
                "scatter_chance": 60.0,
                "x": {"distribution": "uniform", "extent": [0, 15]},
                "y": {"distribution": "uniform", "extent": list(yrange)},
                "z": {"distribution": "uniform", "extent": [0, 15]},
            }})
        w(root, "feature_rules/%s_rule.json" % bid, {
            "format_version": "1.13.0",
            "minecraft:feature_rules": {
                "description": {"identifier": "%s:%s_rule" % (NS, bid),
                                "places_feature": "%s:%s_scatter" % (NS, bid)},
                "conditions": {
                    "placement_pass": "underground_pass",
                    "minecraft:biome_filter": {"test": "has_biome_tag",
                                               "operator": "==", "value": "overworld"},
                },
                "distribution": {
                    "iterations": 1,
                    "x": {"distribution": "uniform", "extent": [0, 15]},
                    "z": {"distribution": "uniform", "extent": [0, 15]},
                    "y": {"distribution": "uniform", "extent": list(yrange)},
                },
            }})


def emit_structures(root):
    from data import structures as S
    out = os.path.join(root, "structures", NS)
    os.makedirs(out, exist_ok=True)
    for sid, builder, *_rest in S.STRUCTURES:
        builder().save(os.path.join(out, "%s.mcstructure" % sid))
