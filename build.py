#!/usr/bin/env python3
"""Builds the Ultimate Marvel & DC Heroes add-on.

    python3 build.py            # regenerate packs/ and dist/*.mcaddon
    python3 build.py --no-zip   # packs only

Everything under packs/ is generated -- edit data/ and generators/ instead.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import sys
import uuid
import zipfile

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ROOT)

from data.heroes import HEROES, TIER_COLORS  # noqa: E402
from data.items import SUMMON_ITEMS, WEAPONS  # noqa: E402
from data.mobs import BOSSES  # noqa: E402
from generators import bp, rp  # noqa: E402

NAME = "Ultimate Marvel & DC Heroes"
VERSION = [1, 0, 1]
MIN_ENGINE = [1, 21, 80]
SERVER_API = "2.0.0"
UI_API = "2.0.0"

PACKS = os.path.join(ROOT, "packs")
BP_DIR = os.path.join(PACKS, "UMDH_BP")
RP_DIR = os.path.join(PACKS, "UMDH_RP")
DIST = os.path.join(ROOT, "dist")

# Deterministic UUIDs so re-running the build never orphans an installed pack.
NS_UUID = uuid.UUID("6f0f1a2e-6f2b-5f9a-9f21-7c4a0d1e9b30")


def stable_uuid(label):
    return str(uuid.uuid5(NS_UUID, "umdh:" + label))


BP_UUID = stable_uuid("bp.header")
BP_MODULE = stable_uuid("bp.data")
BP_SCRIPT = stable_uuid("bp.script")
RP_UUID = stable_uuid("rp.header")
RP_MODULE = stable_uuid("rp.resources")


def write_json(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf8") as fh:
        json.dump(obj, fh, indent=2)
        fh.write("\n")


# ---------------------------------------------------------------------------
# manifests
# ---------------------------------------------------------------------------


def manifests():
    write_json(os.path.join(BP_DIR, "manifest.json"), {
        "format_version": 2,
        "header": {
            "name": NAME,
            "description": (
                "40 playable heroes and villains, 58 mobs, 10 bosses, 14 natural "
                "structures and a full progression system. Built for Bedrock mobile."
            ),
            "uuid": BP_UUID,
            "version": VERSION,
            "min_engine_version": MIN_ENGINE,
        },
        "modules": [
            {"type": "data", "uuid": BP_MODULE, "version": VERSION},
            {
                "type": "script",
                "language": "javascript",
                "uuid": BP_SCRIPT,
                "entry": "scripts/main.js",
                "version": VERSION,
            },
        ],
        "dependencies": [
            {"uuid": RP_UUID, "version": VERSION},
            {"module_name": "@minecraft/server", "version": SERVER_API},
            {"module_name": "@minecraft/server-ui", "version": UI_API},
        ],
        "metadata": {
            "authors": ["Ultimate Marvel & DC Heroes"],
            "generated_with": {"umdh_build": ["1.0.0"]},
        },
    })
    write_json(os.path.join(RP_DIR, "manifest.json"), {
        "format_version": 2,
        "header": {
            "name": NAME + " Resources",
            "description": "Suit textures, mob models, particles and sound events.",
            "uuid": RP_UUID,
            "version": VERSION,
            "min_engine_version": MIN_ENGINE,
        },
        "modules": [
            {"type": "resources", "uuid": RP_MODULE, "version": VERSION},
        ],
        "metadata": {"authors": ["Ultimate Marvel & DC Heroes"]},
    })


# ---------------------------------------------------------------------------
# runtime data module
# ---------------------------------------------------------------------------


def js_heroes():
    """Emit the hero/weapon/boss tables the scripts import."""
    heroes = {}
    for h in HEROES:
        heroes[h["id"]] = {
            "id": h["id"],
            "name": h["name"],
            "nameColored": TIER_COLORS[h["tier"]] + h["name"],
            "universe": h["universe"],
            "role": h["role"],
            "tier": h["tier"],
            "lore": h["lore"],
            "energy": h["energy"],
            "regen": h["regen"],
            "melee": h["melee"],
            "passives": h["passives"],
            "abilities": [
                {
                    "slot": a["slot"],
                    "id": a["id"],
                    "name": a["name"],
                    "kind": a["kind"],
                    "cost": a["cost"],
                    "cd": a["cd"],
                    "desc": a["desc"],
                    "sfx": a["sfx"],
                    "p": a["p"],
                }
                for a in sorted(h["abilities"], key=lambda a: a["slot"])
            ],
        }
    weapons = {
        w["id"]: {
            "id": w["id"],
            "name": w["name"],
            "owner": w["owner"],
            "ability": {
                "id": w["ability"]["id"],
                "name": w["ability"]["name"],
                "kind": w["ability"]["kind"],
                "cd": w["ability"]["cd"],
                "sfx": w["ability"]["sfx"],
                "p": w["ability"]["p"],
            },
        }
        for w in WEAPONS
    }
    bosses = {
        b["id"]: {
            "id": b["id"],
            "title": b["title"],
            "hp": b["hp"],
            "dmg": b["dmg"],
            "phases": b["phases"],
            "spawnItem": "umdh:" + b["spawn_item"].split(":")[-1],
        }
        for b in BOSSES
    }
    order = [h["id"] for h in HEROES]

    body = [
        "// GENERATED FILE - edit data/heroes.py and re-run build.py instead.",
        "",
        "export const HEROES = " + json.dumps(heroes, indent=1) + ";",
        "",
        "export const HERO_ORDER = " + json.dumps(order) + ";",
        "",
        "export const WEAPONS = " + json.dumps(weapons, indent=1) + ";",
        "",
        "export const BOSS_DATA = " + json.dumps(bosses, indent=1) + ";",
        "",
    ]
    path = os.path.join(BP_DIR, "scripts", "data", "heroes_data.js")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf8") as fh:
        fh.write("\n".join(body))


def copy_scripts():
    src = os.path.join(ROOT, "scripts_src")
    dst = os.path.join(BP_DIR, "scripts")
    for folder, _dirs, files in os.walk(src):
        rel = os.path.relpath(folder, src)
        target = os.path.join(dst, rel) if rel != "." else dst
        os.makedirs(target, exist_ok=True)
        for name in files:
            if not name.endswith(".js"):
                continue
            shutil.copy2(os.path.join(folder, name), os.path.join(target, name))


# ---------------------------------------------------------------------------
# language files
# ---------------------------------------------------------------------------


def write_lang(lang):
    lines = ["## %s - generated" % NAME, ""]
    for key in sorted(lang):
        lines.append("%s=%s" % (key, lang[key]))
    lines.append("")
    for pack in (BP_DIR, RP_DIR):
        path = os.path.join(pack, "texts", "en_US.lang")
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf8") as fh:
            fh.write("\n".join(lines))
        write_json(os.path.join(pack, "texts", "languages.json"), ["en_US"])


# ---------------------------------------------------------------------------
# packaging
# ---------------------------------------------------------------------------


def zip_addon():
    os.makedirs(DIST, exist_ok=True)
    out = os.path.join(DIST, "UltimateMarvelDCHeroes.mcaddon")
    if os.path.exists(out):
        os.remove(out)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
        for pack_dir, prefix in ((BP_DIR, "UMDH_BP"), (RP_DIR, "UMDH_RP")):
            for folder, _dirs, files in os.walk(pack_dir):
                for name in sorted(files):
                    full = os.path.join(folder, name)
                    rel = os.path.relpath(full, pack_dir)
                    zf.write(full, os.path.join(prefix, rel))
    return out


def count_files(path):
    total = 0
    size = 0
    for folder, _dirs, files in os.walk(path):
        for name in files:
            total += 1
            size += os.path.getsize(os.path.join(folder, name))
    return total, size


# ---------------------------------------------------------------------------


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--no-zip", action="store_true")
    ap.add_argument("--keep", action="store_true",
                    help="do not wipe packs/ first (faster incremental art runs)")
    args = ap.parse_args()

    if not args.keep:
        for path in (BP_DIR, RP_DIR):
            if os.path.isdir(path):
                shutil.rmtree(path)

    lang = {}
    print("manifests...")
    manifests()

    print("behaviour pack: items...")
    bp.hero_armor_items(BP_DIR, lang)
    bp.skill_items(BP_DIR, lang)
    bp.material_items(BP_DIR, lang)
    bp.weapon_items(BP_DIR, lang)
    bp.utility_items(BP_DIR, lang)
    print("behaviour pack: blocks...")
    bp.blocks(BP_DIR, lang)
    print("behaviour pack: entities...")
    bp.mob_entities(BP_DIR, lang)
    bp.boss_entities(BP_DIR, lang)
    bp.projectile_entities(BP_DIR, lang)
    print("behaviour pack: recipes and loot...")
    bp.recipes(BP_DIR)
    bp.chest_loot(BP_DIR)
    print("behaviour pack: world generation...")
    bp.world_gen(BP_DIR)
    bp.emit_structures(BP_DIR)
    print("behaviour pack: scripts...")
    copy_scripts()
    js_heroes()

    print("resource pack: textures...")
    rp.item_textures(RP_DIR)
    rp.block_textures(RP_DIR)
    rp.armor_textures(RP_DIR)
    rp.mob_textures(RP_DIR)
    print("resource pack: models and entities...")
    rp.models(RP_DIR)
    rp.animations(RP_DIR)
    rp.client_entities(RP_DIR)
    rp.attachables(RP_DIR)
    print("resource pack: particles and sounds...")
    rp.particles(RP_DIR)
    rp.sounds(RP_DIR)
    rp.pack_icon(RP_DIR, ("#1a1a2e", "#8e1616", "#f5d76e"), "star")
    rp.pack_icon(BP_DIR, ("#1a1a2e", "#0b3fbd", "#f5d76e"), "bolt")

    lang["pack.name"] = NAME
    lang["pack.description"] = "Marvel and DC heroes, villains, bosses and gear."
    write_lang(lang)

    bp_files, bp_size = count_files(BP_DIR)
    rp_files, rp_size = count_files(RP_DIR)
    print("\nbehaviour pack: %4d files, %6.1f KiB" % (bp_files, bp_size / 1024))
    print("resource pack:  %4d files, %6.1f KiB" % (rp_files, rp_size / 1024))
    print("lang keys:      %4d" % len(lang))

    if not args.no_zip:
        out = zip_addon()
        print("packaged:       %s (%.1f KiB)" % (
            os.path.relpath(out, ROOT), os.path.getsize(out) / 1024))


if __name__ == "__main__":
    main()
