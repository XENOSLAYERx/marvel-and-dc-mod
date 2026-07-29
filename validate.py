#!/usr/bin/env python3
"""Cross-reference validator for the generated packs.

Checks every identifier that one file uses and another file has to define:
textures, particles, sounds, geometries, animations, entities, items, recipes,
loot tables and the block palette inside every .mcstructure.

    python3 validate.py            # exits non-zero on any error
"""

from __future__ import annotations

import json
import os
import re
import struct
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
BP = os.path.join(ROOT, "packs", "UMDH_BP")
RP = os.path.join(ROOT, "packs", "UMDH_RP")

errors = []
warnings = []


def err(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


def load_json(path):
    with open(path, encoding="utf8") as fh:
        return json.load(fh)


def walk_json(root):
    for folder, _dirs, files in os.walk(root):
        for name in files:
            if name.endswith(".json"):
                yield os.path.join(folder, name)


# ---------------------------------------------------------------------------
# collect definitions
# ---------------------------------------------------------------------------


def collect():
    reg = {
        "items": set(),
        "blocks": set(),
        "entities": set(),
        "client_entities": set(),
        "attachables": set(),
        "item_textures": set(),
        "terrain_textures": set(),
        "particles": set(),
        "sounds": set(),
        "geometries": set(),
        "animations": set(),
        "anim_controllers": set(),
        "render_controllers": set(),
        "loot_tables": set(),
        "recipes": set(),
        "features": set(),
        "structures": set(),
        "item_texture_paths": {},
    }

    for path in walk_json(BP):
        rel = os.path.relpath(path, BP)
        data = load_json(path)
        if rel.startswith("items" + os.sep):
            reg["items"].add(data["minecraft:item"]["description"]["identifier"])
        elif rel.startswith("blocks" + os.sep):
            reg["blocks"].add(data["minecraft:block"]["description"]["identifier"])
        elif rel.startswith("entities" + os.sep):
            reg["entities"].add(data["minecraft:entity"]["description"]["identifier"])
        elif rel.startswith("loot_tables" + os.sep):
            reg["loot_tables"].add(rel.replace(os.sep, "/"))
        elif rel.startswith("recipes" + os.sep):
            for key in data:
                if key.startswith("minecraft:recipe"):
                    reg["recipes"].add(data[key]["description"]["identifier"])
        elif rel.startswith("features" + os.sep):
            for key in data:
                if key.startswith("minecraft:"):
                    reg["features"].add(data[key]["description"]["identifier"])

    for name in os.listdir(os.path.join(BP, "structures", "umdh")):
        if name.endswith(".mcstructure"):
            reg["structures"].add("umdh:" + name[: -len(".mcstructure")])

    item_tex = load_json(os.path.join(RP, "textures", "item_texture.json"))
    reg["item_textures"] = set(item_tex["texture_data"].keys())
    reg["item_texture_paths"] = {
        k: v["textures"] for k, v in item_tex["texture_data"].items()}
    terrain_tex = load_json(os.path.join(RP, "textures", "terrain_texture.json"))
    reg["terrain_textures"] = set(terrain_tex["texture_data"].keys())

    for path in walk_json(RP):
        rel = os.path.relpath(path, RP)
        data = load_json(path)
        if rel.startswith("entity" + os.sep):
            reg["client_entities"].add(
                data["minecraft:client_entity"]["description"]["identifier"])
        elif rel.startswith("attachables" + os.sep):
            reg["attachables"].add(
                data["minecraft:attachable"]["description"]["identifier"])
        elif rel.startswith("particles" + os.sep):
            reg["particles"].add(data["particle_effect"]["description"]["identifier"])
        elif rel.startswith("models" + os.sep):
            for geo in data.get("minecraft:geometry", []):
                reg["geometries"].add(geo["description"]["identifier"])
        elif rel.startswith("animations" + os.sep):
            reg["animations"].update(data.get("animations", {}).keys())
        elif rel.startswith("animation_controllers" + os.sep):
            reg["anim_controllers"].update(data.get("animation_controllers", {}).keys())
        elif rel.startswith("render_controllers" + os.sep):
            reg["render_controllers"].update(data.get("render_controllers", {}).keys())

    sound_defs = load_json(os.path.join(RP, "sounds", "sound_definitions.json"))
    reg["sounds"] = set(sound_defs["sound_definitions"].keys())
    return reg


# ---------------------------------------------------------------------------
# checks
# ---------------------------------------------------------------------------


def check_items(reg):
    """Icons must use the 1.21.40+ spelling.

    The legacy `{"texture": ...}` form parses without complaint on modern
    clients but yields no icon at all, so every item silently renders as the
    missing-texture checkerboard. Reject it outright rather than let it ship.
    """
    for path in walk_json(os.path.join(BP, "items")):
        raw = load_json(path)
        data = raw["minecraft:item"]
        ident = data["description"]["identifier"]
        icon = data["components"].get("minecraft:icon")
        if not icon:
            err(f"item {ident}: no icon component")
            continue
        if not isinstance(icon, dict) or "textures" not in icon:
            err(f"item {ident}: minecraft:icon must be "
                f'{{"textures": {{"default": ...}}}} on 1.21.40+, got {icon!r}')
            continue
        if "texture" in icon:
            err(f"item {ident}: minecraft:icon still carries the legacy "
                "'texture' key, which renders nothing on modern clients")
        if raw["format_version"] < "1.21.40":
            err(f"item {ident}: format_version {raw['format_version']} predates "
                "the textures.default icon schema")
        key = icon["textures"].get("default")
        if key not in reg["item_textures"]:
            err(f"item {ident}: icon '{key}' missing from item_texture.json")
        rel = reg["item_texture_paths"].get(key)
        if rel and not os.path.exists(os.path.join(RP, rel + ".png")):
            err(f"item {ident}: icon file '{rel}.png' does not exist")


def check_blocks(reg):
    for path in walk_json(os.path.join(BP, "blocks")):
        data = load_json(path)["minecraft:block"]
        ident = data["description"]["identifier"]
        mats = data["components"].get("minecraft:material_instances", {})
        for face, spec in mats.items():
            tex = spec.get("texture")
            if tex and tex not in reg["terrain_textures"]:
                err(f"block {ident}: texture '{tex}' missing from terrain_texture.json")
        loot = data["components"].get("minecraft:loot")
        if loot and loot not in reg["loot_tables"]:
            err(f"block {ident}: loot table '{loot}' missing")


def check_entities(reg):
    for path in walk_json(os.path.join(BP, "entities")):
        data = load_json(path)["minecraft:entity"]
        ident = data["description"]["identifier"]
        if ident not in reg["client_entities"]:
            err(f"entity {ident}: no client entity definition")
        comps = data.get("components", {})
        loot = comps.get("minecraft:loot", {}).get("table")
        if loot and loot not in reg["loot_tables"]:
            err(f"entity {ident}: loot table '{loot}' missing")
        shooter = comps.get("minecraft:shooter", {}).get("def")
        if shooter and shooter not in reg["entities"]:
            err(f"entity {ident}: shooter projectile '{shooter}' is not defined")

    for path in walk_json(os.path.join(RP, "entity")):
        desc = load_json(path)["minecraft:client_entity"]["description"]
        ident = desc["identifier"]
        if ident not in reg["entities"]:
            err(f"client entity {ident}: no behaviour definition")
        for geo in desc.get("geometry", {}).values():
            if geo not in reg["geometries"]:
                err(f"client entity {ident}: geometry '{geo}' missing")
        for anim in desc.get("animations", {}).values():
            if anim.startswith("controller."):
                if anim not in reg["anim_controllers"]:
                    err(f"client entity {ident}: controller '{anim}' missing")
            elif anim not in reg["animations"]:
                err(f"client entity {ident}: animation '{anim}' missing")
        for rc in desc.get("render_controllers", []):
            name = rc if isinstance(rc, str) else list(rc.keys())[0]
            if name not in reg["render_controllers"]:
                err(f"client entity {ident}: render controller '{name}' missing")
        for tex in desc.get("textures", {}).values():
            if not os.path.exists(os.path.join(RP, tex + ".png")):
                err(f"client entity {ident}: texture file '{tex}.png' missing")


def check_attachables(reg):
    for path in walk_json(os.path.join(RP, "attachables")):
        desc = load_json(path)["minecraft:attachable"]["description"]
        ident = desc["identifier"]
        if ident not in reg["items"]:
            err(f"attachable {ident}: no matching item")
        for name, tex in desc.get("textures", {}).items():
            if tex.startswith("textures/misc/"):
                continue  # vanilla glint
            if not os.path.exists(os.path.join(RP, tex + ".png")):
                err(f"attachable {ident}: texture '{tex}.png' missing")
    for ident in reg["items"]:
        if any(ident.endswith("_" + p) for p in
               ("helmet", "chestplate", "leggings", "boots")):
            if ident not in reg["attachables"]:
                err(f"armour item {ident}: no attachable, it would render invisible")


def _flatten_items(node, out):
    if isinstance(node, dict):
        if node.get("type") == "item" and "name" in node:
            out.add(node["name"])
        for v in node.values():
            _flatten_items(v, out)
    elif isinstance(node, list):
        for v in node:
            _flatten_items(v, out)


def check_loot(reg):
    known = reg["items"] | reg["blocks"]
    for path in walk_json(os.path.join(BP, "loot_tables")):
        names = set()
        _flatten_items(load_json(path), names)
        for name in names:
            if name.startswith("umdh:") and name not in known:
                err(f"loot {os.path.relpath(path, BP)}: unknown item '{name}'")


def check_recipes(reg):
    known = reg["items"] | reg["blocks"]
    for path in walk_json(os.path.join(BP, "recipes")):
        data = load_json(path)
        for key, body in data.items():
            if not key.startswith("minecraft:recipe"):
                continue
            refs = set()
            result = body.get("result")
            if isinstance(result, dict):
                refs.add(result.get("item"))
            elif isinstance(result, str):
                refs.add(result)
            elif isinstance(result, list):
                for r in result:
                    refs.add(r.get("item") if isinstance(r, dict) else r)
            for spec in (body.get("key") or {}).values():
                refs.add(spec.get("item") if isinstance(spec, dict) else spec)
            for spec in body.get("ingredients", []) or []:
                refs.add(spec.get("item") if isinstance(spec, dict) else spec)
            if isinstance(body.get("input"), str):
                refs.add(body["input"])
            if isinstance(body.get("output"), str):
                refs.add(body["output"])
            for name in refs:
                if isinstance(name, str) and name.startswith("umdh:") and name not in known:
                    err(f"recipe {os.path.relpath(path, BP)}: unknown item '{name}'")


def check_worldgen(reg):
    for path in walk_json(os.path.join(BP, "features")):
        data = load_json(path)
        for key, body in data.items():
            if key == "minecraft:structure_template_feature":
                name = body["structure_name"]
                if name not in reg["structures"]:
                    err(f"feature {key}: structure '{name}' missing")
            if key == "minecraft:ore_feature":
                for rule in body["replace_rules"]:
                    block = rule["places_block"]
                    if block.startswith("umdh:") and block not in reg["blocks"]:
                        err(f"ore feature: places unknown block '{block}'")
            if key == "minecraft:scatter_feature":
                if body["places_feature"] not in reg["features"]:
                    err(f"scatter feature: '{body['places_feature']}' missing")
    for path in walk_json(os.path.join(BP, "feature_rules")):
        body = load_json(path)["minecraft:feature_rules"]
        target = body["description"]["places_feature"]
        if target not in reg["features"]:
            err(f"feature rule {body['description']['identifier']}: "
                f"'{target}' is not a defined feature")


def check_spawn_rules(reg):
    folder = os.path.join(BP, "spawn_rules")
    if not os.path.isdir(folder):
        return
    for path in walk_json(folder):
        ident = load_json(path)["minecraft:spawn_rules"]["description"]["identifier"]
        if ident not in reg["entities"]:
            err(f"spawn rule {ident}: no such entity")


# ---------------------------------------------------------------------------
# script references
# ---------------------------------------------------------------------------


def check_scripts(reg):
    sources = []
    for folder, _dirs, files in os.walk(os.path.join(BP, "scripts")):
        for name in files:
            if name.endswith(".js"):
                with open(os.path.join(folder, name), encoding="utf8") as fh:
                    sources.append((os.path.join(folder, name), fh.read()))

    particle_re = re.compile(r'"(umdh:[a-z0-9_]+)"')
    sound_re = re.compile(r'"(umdh\.[a-z0-9_.]+)"')

    for path, text in sources:
        rel = os.path.relpath(path, BP)
        for match in sound_re.finditer(text):
            name = match.group(1)
            if name not in reg["sounds"]:
                err(f"script {rel}: sound event '{name}' is not defined")
        for match in particle_re.finditer(text):
            name = match.group(1)
            if name in reg["particles"] or name in reg["entities"] or name in reg["items"]:
                continue
            if name in reg["blocks"]:
                continue
            # template strings and dynamic property keys are not identifiers
            if name.startswith("umdh:") and (
                    "_" not in name or name.endswith(":owner")):
                continue
            warn(f"script {rel}: '{name}' matches no particle/entity/item")

    # every particle and sound referenced from generated hero data must exist
    data_path = os.path.join(BP, "scripts", "data", "heroes_data.js")
    with open(data_path, encoding="utf8") as fh:
        raw = fh.read()
    for match in re.finditer(r'"particle":\s*"([^"]+)"', raw):
        if match.group(1) not in reg["particles"]:
            err(f"hero data: particle '{match.group(1)}' missing")
    for match in re.finditer(r'"trail":\s*"([^"]+)"', raw):
        if match.group(1) not in reg["particles"]:
            err(f"hero data: trail particle '{match.group(1)}' missing")
    for match in re.finditer(r'"sfx":\s*"([^"]+)"', raw):
        if match.group(1) not in reg["sounds"]:
            err(f"hero data: sound '{match.group(1)}' missing")
    for match in re.finditer(r'"entity":\s*"([^"]+)"', raw):
        if match.group(1) not in reg["entities"]:
            err(f"hero data: entity '{match.group(1)}' missing")
    for match in re.finditer(r'"spawnItem":\s*"([^"]+)"', raw):
        if match.group(1) not in reg["items"]:
            err(f"hero data: boss catalyst item '{match.group(1)}' missing")
    for match in re.finditer(r'"block":\s*"([^"]+)"', raw):
        name = match.group(1)
        if name.startswith("umdh:") and name not in reg["blocks"]:
            err(f"hero data: block '{name}' missing")


def check_particle_textures():
    for path in walk_json(os.path.join(RP, "particles")):
        desc = load_json(path)["particle_effect"]["description"]
        tex = desc["basic_render_parameters"]["texture"]
        if not os.path.exists(os.path.join(RP, tex + ".png")):
            err(f"particle {desc['identifier']}: texture '{tex}.png' missing")


def check_armor_textures():
    for path in walk_json(os.path.join(RP, "attachables")):
        desc = load_json(path)["minecraft:attachable"]["description"]
        for geo in desc.get("geometry", {}).values():
            if not geo.startswith("geometry.player.armor."):
                err(f"attachable {desc['identifier']}: unexpected geometry '{geo}'")


# ---------------------------------------------------------------------------
# .mcstructure integrity
# ---------------------------------------------------------------------------

TAG_END, TAG_BYTE, TAG_SHORT, TAG_INT, TAG_LONG = 0, 1, 2, 3, 4
TAG_FLOAT, TAG_DOUBLE, TAG_BYTE_ARRAY, TAG_STRING = 5, 6, 7, 8
TAG_LIST, TAG_COMPOUND, TAG_INT_ARRAY = 9, 10, 11


class Reader:
    def __init__(self, data):
        self.d = data
        self.i = 0

    def take(self, n):
        out = self.d[self.i:self.i + n]
        if len(out) != n:
            raise ValueError("truncated nbt")
        self.i += n
        return out

    def u(self, fmt, size):
        return struct.unpack("<" + fmt, self.take(size))[0]

    def string(self):
        n = self.u("H", 2)
        return self.take(n).decode("utf8")

    def payload(self, tag):
        if tag == TAG_BYTE:
            return self.u("b", 1)
        if tag == TAG_SHORT:
            return self.u("h", 2)
        if tag == TAG_INT:
            return self.u("i", 4)
        if tag == TAG_LONG:
            return self.u("q", 8)
        if tag == TAG_FLOAT:
            return self.u("f", 4)
        if tag == TAG_DOUBLE:
            return self.u("d", 8)
        if tag == TAG_BYTE_ARRAY:
            return self.take(self.u("i", 4))
        if tag == TAG_STRING:
            return self.string()
        if tag == TAG_INT_ARRAY:
            return [self.u("i", 4) for _ in range(self.u("i", 4))]
        if tag == TAG_LIST:
            elem = self.u("b", 1)
            count = self.u("i", 4)
            return [self.payload(elem) for _ in range(count)]
        if tag == TAG_COMPOUND:
            out = {}
            while True:
                t = self.u("b", 1)
                if t == TAG_END:
                    return out
                key = self.string()
                out[key] = self.payload(t)
        raise ValueError("unknown tag %d" % tag)


def check_structures(reg):
    folder = os.path.join(BP, "structures", "umdh")
    for name in sorted(os.listdir(folder)):
        if not name.endswith(".mcstructure"):
            continue
        path = os.path.join(folder, name)
        with open(path, "rb") as fh:
            raw = fh.read()
        try:
            r = Reader(raw)
            tag = r.u("b", 1)
            assert tag == TAG_COMPOUND
            r.string()
            root = r.payload(TAG_COMPOUND)
        except Exception as exc:  # noqa: BLE001
            err(f"structure {name}: unreadable ({exc})")
            continue
        size = root["size"]
        expected = size[0] * size[1] * size[2]
        layers = root["structure"]["block_indices"]
        if len(layers) != 2:
            err(f"structure {name}: expected 2 block layers, got {len(layers)}")
        for i, layer in enumerate(layers):
            if len(layer) != expected:
                err(f"structure {name}: layer {i} has {len(layer)} entries, "
                    f"expected {expected}")
        palette = root["structure"]["palette"]["default"]["block_palette"]
        max_index = max(max(layers[0]), max(layers[1]))
        if max_index >= len(palette):
            err(f"structure {name}: palette index {max_index} out of range "
                f"({len(palette)} entries)")
        for entry in palette:
            block = entry["name"]
            if block.startswith("umdh:") and block not in reg["blocks"]:
                err(f"structure {name}: uses undefined block '{block}'")
            if not block.startswith(("minecraft:", "umdh:")):
                err(f"structure {name}: suspicious block name '{block}'")
        for spawned in root["structure"].get("entities", []):
            ident = spawned.get("identifier")
            if ident and ident.startswith("umdh:") and ident not in reg["entities"]:
                err(f"structure {name}: spawns undefined entity '{ident}'")
        pos_data = root["structure"]["palette"]["default"].get("block_position_data", {})
        for key, body in pos_data.items():
            table = body.get("block_entity_data", {}).get("LootTable")
            if table and table not in reg["loot_tables"]:
                err(f"structure {name}: chest references missing loot table '{table}'")
        if not (0 < len(raw) < 2_500_000):
            warn(f"structure {name}: unusual file size {len(raw)} bytes")


def check_lang(reg):
    path = os.path.join(RP, "texts", "en_US.lang")
    keys = set()
    with open(path, encoding="utf8") as fh:
        for line in fh:
            if "=" in line and not line.startswith("#"):
                keys.add(line.split("=", 1)[0])
    for ident in reg["entities"]:
        if f"entity.{ident}.name" not in keys:
            warn(f"lang: no display name for entity {ident}")
    for ident in reg["blocks"]:
        if f"tile.{ident}.name" not in keys:
            warn(f"lang: no display name for block {ident}")


def check_manifest():
    bp = load_json(os.path.join(BP, "manifest.json"))
    rp = load_json(os.path.join(RP, "manifest.json"))
    rp_uuid = rp["header"]["uuid"]
    deps = [d.get("uuid") for d in bp.get("dependencies", [])]
    if rp_uuid not in deps:
        err("manifest: behaviour pack does not depend on the resource pack")
    uuids = {bp["header"]["uuid"], rp["header"]["uuid"]}
    for m in bp["modules"] + rp["modules"]:
        if m["uuid"] in uuids:
            err(f"manifest: duplicate uuid {m['uuid']}")
        uuids.add(m["uuid"])
    entry = [m for m in bp["modules"] if m["type"] == "script"][0]["entry"]
    if not os.path.exists(os.path.join(BP, entry)):
        err(f"manifest: script entry '{entry}' does not exist")
    for pack, root in ((bp, BP), (rp, RP)):
        if not os.path.exists(os.path.join(root, "pack_icon.png")):
            warn(f"manifest: {pack['header']['name']} has no pack_icon.png")


def main():
    reg = collect()
    check_manifest()
    check_items(reg)
    check_blocks(reg)
    check_entities(reg)
    check_attachables(reg)
    check_loot(reg)
    check_recipes(reg)
    check_worldgen(reg)
    check_spawn_rules(reg)
    check_scripts(reg)
    check_particle_textures()
    check_armor_textures()
    check_structures(reg)
    check_lang(reg)

    print("registry:")
    for key in sorted(reg):
        print("  %-18s %d" % (key, len(reg[key])))
    print()
    for w in warnings[:40]:
        print("WARN  " + w)
    if len(warnings) > 40:
        print("...and %d more warnings" % (len(warnings) - 40))
    for e in errors[:60]:
        print("ERROR " + e)
    if len(errors) > 60:
        print("...and %d more errors" % (len(errors) - 60))
    print("\n%d error(s), %d warning(s)" % (len(errors), len(warnings)))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
