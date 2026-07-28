"""Resource pack emitter: textures, models, attachables, particles, sounds."""

from __future__ import annotations

import json
import os

from data.heroes import HEROES, all_particles
from data.items import (BLOCKS, MATERIALS, ORES, PROJECTILES, RAW_MATERIALS,
                        SUMMON_ITEMS, WEAPONS)
from data.mobs import BOSSES, MOBS
from generators import art
from generators.bp import PIECES
from tools.png import Img, Rng, mix, rgba, shade

NS = "umdh"


def w(root, rel, obj):
    path = os.path.join(root, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf8") as fh:
        json.dump(obj, fh, indent=2)
        fh.write("\n")


def save_img(root, rel, img):
    path = os.path.join(root, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)


# ---------------------------------------------------------------------------
# textures
# ---------------------------------------------------------------------------


def item_textures(root):
    """Every 16x16 icon plus the item atlas manifest."""
    data = {}

    def reg(key, rel, img):
        save_img(root, rel + ".png", img)
        data[key] = {"textures": rel}

    for h in HEROES:
        for piece, _slot, _e in PIECES:
            reg("%s_%s_%s" % (NS, h["id"], piece),
                "textures/items/umdh/suits/%s_%s" % (h["id"], piece),
                art.armor_item_icon(h, piece))
        for ab in h["abilities"]:
            reg("%s_skill_%s_%d" % (NS, h["id"], ab["slot"]),
                "textures/items/umdh/skills/%s_%d" % (h["id"], ab["slot"]),
                art.skill_icon(ab["icon"], ab["tint"], ab["slot"],
                               h["id"] + str(ab["slot"])))

    for mid, name, glyph, colour, rarity, glint, lore in MATERIALS:
        reg("%s_%s" % (NS, mid), "textures/items/umdh/materials/%s" % mid,
            art.item_icon(glyph, (colour, shade(colour, 0.45),
                                  mix(colour, (255, 255, 255, 255), 0.45)),
                          glint, mid))
    for mid, name, glyph, colour in RAW_MATERIALS:
        reg("%s_%s" % (NS, mid), "textures/items/umdh/materials/%s" % mid,
            art.item_icon(glyph, (colour, shade(colour, 0.45),
                                  mix(colour, (255, 255, 255, 255), 0.4)), False, mid))
    for mid, name, glyph, colour, rarity, lore in SUMMON_ITEMS:
        reg("%s_%s" % (NS, mid), "textures/items/umdh/catalysts/%s" % mid,
            art.item_icon(glyph, (colour, shade(colour, 0.4),
                                  mix(colour, (255, 255, 255, 255), 0.5)), True, mid))
    for wp in WEAPONS:
        reg("%s_%s" % (NS, wp["id"]), "textures/items/umdh/weapons/%s" % wp["id"],
            art.item_icon(wp["glyph"], wp["colors"], wp["tier"] >= 4, wp["id"]))

    codex = art.item_icon("box", ("#c8a05a", "#5a3a20", "#f5d76e"), True, "codex")
    reg("%s_hero_codex" % NS, "textures/items/umdh/hero_codex", codex)

    # spawn eggs for every custom mob are handled by the client entity files,
    # but the projectiles still need a flat icon in the atlas for /give parity.
    for pid, name, model, colours, gravity, behaviour in PROJECTILES:
        reg("%s_%s" % (NS, pid), "textures/items/umdh/projectiles/%s" % pid,
            art.item_icon({"missile": "missile", "ball": "orb", "disc": "disc",
                           "hammer": "hammer", "rock": "rock", "orb": "orb",
                           "bullet": "bullet", "spike": "spike", "dagger": "dagger",
                           "moon": "moon", "batarang": "batarang", "arrow": "arrow",
                           "fist": "fist", "trident": "trident", "bomb": "bomb",
                           "baton": "baton"}.get(model, "orb"),
                          colours, False, pid))

    w(root, "textures/item_texture.json", {
        "resource_pack_name": "ultimate_marvel_dc_heroes",
        "texture_name": "atlas.items",
        "texture_data": data,
    })


def block_textures(root):
    data = {}

    def reg(key, rel, img):
        save_img(root, rel + ".png", img)
        data[key] = {"textures": rel}

    for bid, name, colours, light, craft_tag in BLOCKS:
        kind = "forge" if craft_tag else ("glow" if light else "metal")
        if bid == "apokolips_stone":
            kind = "stone"
        reg("%s_%s" % (NS, bid), "textures/blocks/umdh/%s" % bid,
            art.block_texture(colours, kind, bid))
    for bid, name, base, speck, tier, drop, xp, yrange, veins in ORES:
        reg("%s_%s" % (NS, bid), "textures/blocks/umdh/%s" % bid,
            art.ore_texture(base, speck, bid))

    w(root, "textures/terrain_texture.json", {
        "resource_pack_name": "ultimate_marvel_dc_heroes",
        "texture_name": "atlas.terrain",
        "padding": 8,
        "num_mip_levels": 4,
        "texture_data": data,
    })


def armor_textures(root):
    for h in HEROES:
        for layer in (1, 2):
            save_img(root, "textures/models/armor/umdh_%s_layer_%d.png" % (h["id"], layer),
                     art.armor_layer(h, layer))


def _mob_texture(m):
    model = m["model"]
    style = dict(art.MOB_STYLES.get(m["skin"], {}))
    if model == "drone":
        return art.drone_skin(m["colors"], m["id"])
    if model == "bug":
        return art.bug_skin(m["colors"], m["id"])
    if model == "beast":
        return art.beast_skin(m["colors"], m["id"])
    if model == "wraith":
        return art.wraith_skin(m["colors"], m["id"])
    if model == "construct":
        return art.construct_skin(m["colors"], m["id"])
    img = art.humanoid_skin(m["colors"], style, m["id"])
    if model == "winged":
        art.wing_patch(img, m["colors"])
    return img


def mob_textures(root):
    for m in MOBS + BOSSES:
        entry = dict(m)
        entry.setdefault("model", "humanoid")
        save_img(root, "textures/entity/umdh/%s.png" % m["id"], _mob_texture(entry))
    for pid, name, model, colours, gravity, behaviour in PROJECTILES:
        img = Img(16, 16)
        prim, sec, acc = [rgba(c) for c in colours]
        img.rect(0, 0, 16, 8, prim)
        img.rect(4, 0, 4, 4, shade(prim, 1.2))
        img.rect(4, 4, 4, 4, sec)
        img.rect(12, 4, 4, 4, shade(prim, 0.8))
        img.rect(0, 4, 4, 4, shade(sec, 0.9))
        img.rect(8, 4, 4, 4, acc)
        img.noise(0, 0, 16, 8, Rng(pid), 0.08)
        save_img(root, "textures/entity/umdh/projectiles/%s.png" % pid, img)


def particle_textures(root, particles):
    kinds = {
        "beam": "streak", "trail": "streak", "ring": "ring", "burst": "spark",
        "aura": "spark", "cone": "smoke", "cloud": "smoke", "web": "web",
        "slash": "shard", "fire": "spark", "arc": "shard",
    }
    for pid, colour in particles.items():
        short = pid.split(":")[1]
        kind = "spark"
        for key, val in kinds.items():
            if key in short:
                kind = val
                break
        save_img(root, "textures/particle/umdh/%s.png" % short,
                 art.particle_sprite(kind, colour, short))


def pack_icon(root, colours, glyph):
    img = Img(128, 128)
    prim, sec, acc = [rgba(c) for c in colours]
    for y in range(128):
        img.rect(0, y, 128, 1, mix(prim, sec, y / 127.0))
    tile = Img(16, 16)
    art.GLYPHS[glyph](tile, acc, mix(acc, (255, 255, 255, 255), 0.5), shade(prim, 0.4))
    img.blit(tile.scaled(7), 12, 12)
    img.outline(0, 0, 128, 128, shade(prim, 0.5))
    save_img(root, "pack_icon.png", img)


# ---------------------------------------------------------------------------
# models
# ---------------------------------------------------------------------------


def _geo(identifier, tw, th, bones, bw=2, bh=3):
    return {
        "description": {
            "identifier": identifier,
            "texture_width": tw,
            "texture_height": th,
            "visible_bounds_width": bw,
            "visible_bounds_height": bh,
            "visible_bounds_offset": [0, bh / 2.0, 0],
        },
        "bones": bones,
    }


def models(root):
    humanoid = _geo("geometry.umdh.humanoid", 64, 64, [
        {"name": "body", "pivot": [0, 24, 0],
         "cubes": [{"origin": [-4, 12, -2], "size": [8, 12, 4], "uv": [16, 16]}]},
        {"name": "head", "parent": "body", "pivot": [0, 24, 0],
         "cubes": [{"origin": [-4, 24, -4], "size": [8, 8, 8], "uv": [0, 0]}]},
        {"name": "hat", "parent": "head", "pivot": [0, 24, 0],
         "cubes": [{"origin": [-4, 24, -4], "size": [8, 8, 8], "uv": [32, 0],
                    "inflate": 0.5}]},
        {"name": "rightArm", "parent": "body", "pivot": [-5, 22, 0],
         "cubes": [{"origin": [-8, 12, -2], "size": [4, 12, 4], "uv": [40, 16]}]},
        {"name": "leftArm", "parent": "body", "pivot": [5, 22, 0],
         "cubes": [{"origin": [4, 12, -2], "size": [4, 12, 4], "uv": [32, 48]}]},
        {"name": "rightLeg", "pivot": [-1.9, 12, 0],
         "cubes": [{"origin": [-3.9, 0, -2], "size": [4, 12, 4], "uv": [0, 16]}]},
        {"name": "leftLeg", "pivot": [1.9, 12, 0],
         "cubes": [{"origin": [-0.1, 0, -2], "size": [4, 12, 4], "uv": [16, 48]}]},
    ])
    winged = json.loads(json.dumps(humanoid))
    winged["description"]["identifier"] = "geometry.umdh.winged"
    winged["description"]["visible_bounds_width"] = 3
    winged["bones"] += [
        {"name": "rightWing", "parent": "body", "pivot": [-2, 22, 2],
         "rotation": [0, 25, 0],
         "cubes": [{"origin": [-12, 12, 2], "size": [10, 10, 1], "uv": [0, 32]}]},
        {"name": "leftWing", "parent": "body", "pivot": [2, 22, 2],
         "rotation": [0, -25, 0],
         "cubes": [{"origin": [2, 12, 2], "size": [10, 10, 1], "uv": [0, 32],
                    "mirror": True}]},
    ]
    wraith = _geo("geometry.umdh.wraith", 64, 64, [
        {"name": "body", "pivot": [0, 24, 0],
         "cubes": [{"origin": [-5, 8, -3], "size": [10, 16, 6], "uv": [16, 16]}]},
        {"name": "head", "parent": "body", "pivot": [0, 24, 0],
         "cubes": [{"origin": [-4, 24, -4], "size": [8, 8, 8], "uv": [0, 0]}]},
        {"name": "rightArm", "parent": "body", "pivot": [-5, 22, 0],
         "cubes": [{"origin": [-8, 10, -2], "size": [3, 12, 3], "uv": [48, 16]}]},
        {"name": "leftArm", "parent": "body", "pivot": [5, 22, 0],
         "cubes": [{"origin": [5, 10, -2], "size": [3, 12, 3], "uv": [0, 16]}]},
    ], bw=2, bh=3)
    drone = _geo("geometry.umdh.drone", 32, 32, [
        {"name": "core", "pivot": [0, 14, 0],
         "cubes": [{"origin": [-3, 11, -3], "size": [6, 6, 6], "uv": [0, 0]}]},
    ] + [
        {"name": "rotor%d" % i, "parent": "core",
         "pivot": [dx * 5, 16, dz * 5],
         "cubes": [{"origin": [dx * 5 - 2, 16, dz * 5 - 2], "size": [4, 1, 4],
                    "uv": [0, 16]}]}
        for i, (dx, dz) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1)))
    ], bw=1.5, bh=1.5)
    bug = _geo("geometry.umdh.bug", 32, 32, [
        {"name": "body", "pivot": [0, 5, 0],
         "cubes": [{"origin": [-2, 3, -4], "size": [4, 4, 8], "uv": [0, 0]}]},
        {"name": "head", "parent": "body", "pivot": [0, 5, -4],
         "cubes": [{"origin": [-2, 3, -8], "size": [4, 4, 4], "uv": [0, 14]}]},
        {"name": "rightWing", "parent": "body", "pivot": [-1, 7, 0],
         "cubes": [{"origin": [-9, 7, -3], "size": [8, 1, 6], "uv": [0, 24]}]},
        {"name": "leftWing", "parent": "body", "pivot": [1, 7, 0],
         "cubes": [{"origin": [1, 7, -3], "size": [8, 1, 6], "uv": [0, 24],
                    "mirror": True}]},
    ], bw=1.5, bh=1.0)
    beast = _geo("geometry.umdh.beast", 64, 32, [
        {"name": "body", "pivot": [0, 14, 2],
         "cubes": [{"origin": [-3, 10, -7], "size": [6, 8, 14], "uv": [24, 0]}]},
        {"name": "head", "parent": "body", "pivot": [0, 16, -7],
         "cubes": [{"origin": [-3, 12, -13], "size": [6, 6, 6], "uv": [0, 0]}]},
    ] + [
        {"name": "leg%d" % i, "pivot": [dx * 2.5, 10, dz * 5],
         "cubes": [{"origin": [dx * 2.5 - 1.5, 2, dz * 5 - 1.5], "size": [3, 8, 3],
                    "uv": [0, 18]}]}
        for i, (dx, dz) in enumerate(((1, 1), (-1, 1), (1, -1), (-1, -1)))
    ], bw=2, bh=2)
    projectile = _geo("geometry.umdh.projectile", 16, 16, [
        {"name": "body", "pivot": [0, 2, 0],
         "cubes": [{"origin": [-2, 0, -2], "size": [4, 4, 4], "uv": [0, 0]}]},
    ], bw=0.6, bh=0.6)

    w(root, "models/entity/umdh_humanoid.geo.json",
      {"format_version": "1.12.0", "minecraft:geometry": [humanoid, winged, wraith]})
    w(root, "models/entity/umdh_creatures.geo.json",
      {"format_version": "1.12.0", "minecraft:geometry": [drone, bug, beast,
                                                          projectile]})


def animations(root):
    w(root, "animations/umdh.animation.json", {
        "format_version": "1.8.0",
        "animations": {
            "animation.umdh.humanoid.walk": {
                "loop": True,
                "anim_time_update": "query.modified_distance_moved",
                "bones": {
                    "rightLeg": {"rotation": [
                        "math.cos(query.anim_time * 38.17) * 42", 0, 0]},
                    "leftLeg": {"rotation": [
                        "math.cos(query.anim_time * 38.17 + 180) * 42", 0, 0]},
                    "rightArm": {"rotation": [
                        "math.cos(query.anim_time * 38.17 + 180) * 32", 0, 0]},
                    "leftArm": {"rotation": [
                        "math.cos(query.anim_time * 38.17) * 32", 0, 0]},
                },
            },
            "animation.umdh.humanoid.idle": {
                "loop": True,
                "bones": {
                    "rightArm": {"rotation": [
                        0, 0, "math.cos(query.life_time * 60) * 2.5 + 3"]},
                    "leftArm": {"rotation": [
                        0, 0, "-math.cos(query.life_time * 60) * 2.5 - 3"]},
                    "body": {"position": [
                        0, "math.cos(query.life_time * 90) * 0.12", 0]},
                },
            },
            "animation.umdh.humanoid.look": {
                "loop": True,
                "bones": {"head": {"rotation": [
                    "query.target_x_rotation", "query.target_y_rotation", 0]}},
            },
            "animation.umdh.humanoid.attack": {
                "loop": False,
                "animation_length": 0.5,
                "bones": {"rightArm": {"rotation": {
                    "0.0": [0, 0, 0], "0.15": [-135, 0, 0], "0.5": [0, 0, 0]}}},
            },
            "animation.umdh.wings.flap": {
                "loop": True,
                "bones": {
                    "rightWing": {"rotation": [
                        0, "25 + math.cos(query.life_time * 480) * 22", 0]},
                    "leftWing": {"rotation": [
                        0, "-25 - math.cos(query.life_time * 480) * 22", 0]},
                },
            },
            "animation.umdh.drone.hover": {
                "loop": True,
                "bones": {
                    "core": {"position": [
                        0, "math.cos(query.life_time * 180) * 0.8", 0]},
                    "rotor0": {"rotation": [0, "query.life_time * 1800", 0]},
                    "rotor1": {"rotation": [0, "query.life_time * -1800", 0]},
                    "rotor2": {"rotation": [0, "query.life_time * -1800", 0]},
                    "rotor3": {"rotation": [0, "query.life_time * 1800", 0]},
                },
            },
            "animation.umdh.bug.fly": {
                "loop": True,
                "bones": {
                    "rightWing": {"rotation": [
                        0, 0, "math.cos(query.life_time * 1400) * 45"]},
                    "leftWing": {"rotation": [
                        0, 0, "-math.cos(query.life_time * 1400) * 45"]},
                    "body": {"position": [
                        0, "math.cos(query.life_time * 300) * 0.5", 0]},
                },
            },
            "animation.umdh.beast.walk": {
                "loop": True,
                "anim_time_update": "query.modified_distance_moved",
                "bones": {
                    "leg0": {"rotation": [
                        "math.cos(query.anim_time * 38.17) * 45", 0, 0]},
                    "leg1": {"rotation": [
                        "math.cos(query.anim_time * 38.17 + 180) * 45", 0, 0]},
                    "leg2": {"rotation": [
                        "math.cos(query.anim_time * 38.17 + 180) * 45", 0, 0]},
                    "leg3": {"rotation": [
                        "math.cos(query.anim_time * 38.17) * 45", 0, 0]},
                },
            },
            "animation.umdh.wraith.float": {
                "loop": True,
                "bones": {
                    "body": {"position": [
                        0, "math.cos(query.life_time * 70) * 1.4", 0],
                        "rotation": [
                            "math.cos(query.life_time * 50) * 3", 0, 0]},
                    "rightArm": {"rotation": [
                        "-20 + math.cos(query.life_time * 60) * 6", 0, 0]},
                    "leftArm": {"rotation": [
                        "-20 - math.cos(query.life_time * 60) * 6", 0, 0]},
                },
            },
            "animation.umdh.projectile.spin": {
                "loop": True,
                "bones": {"body": {"rotation": [
                    "query.life_time * 620", "query.life_time * 420", 0]}},
            },
        }})

    w(root, "animation_controllers/umdh.controllers.json", {
        "format_version": "1.10.0",
        "animation_controllers": {
            "controller.animation.umdh.humanoid": {
                "initial_state": "default",
                "states": {"default": {"animations": ["look", "idle", "walk"]}},
            },
            "controller.animation.umdh.winged": {
                "initial_state": "default",
                "states": {"default": {"animations": ["look", "idle", "walk", "flap"]}},
            },
            "controller.animation.umdh.drone": {
                "initial_state": "default",
                "states": {"default": {"animations": ["hover"]}},
            },
            "controller.animation.umdh.bug": {
                "initial_state": "default",
                "states": {"default": {"animations": ["fly"]}},
            },
            "controller.animation.umdh.beast": {
                "initial_state": "default",
                "states": {"default": {"animations": ["walk"]}},
            },
            "controller.animation.umdh.wraith": {
                "initial_state": "default",
                "states": {"default": {"animations": ["float", "look"]}},
            },
            "controller.animation.umdh.projectile": {
                "initial_state": "default",
                "states": {"default": {"animations": ["spin"]}},
            },
        }})

    w(root, "render_controllers/umdh.render_controllers.json", {
        "format_version": "1.10.0",
        "render_controllers": {
            "controller.render.umdh_default": {
                "geometry": "Geometry.default",
                "materials": [{"*": "Material.default"}],
                "textures": ["Texture.default"],
            },
        }})


MODEL_SETUP = {
    "humanoid": ("geometry.umdh.humanoid", "controller.animation.umdh.humanoid",
                 {"walk": "animation.umdh.humanoid.walk",
                  "idle": "animation.umdh.humanoid.idle",
                  "look": "animation.umdh.humanoid.look"}),
    "construct": ("geometry.umdh.humanoid", "controller.animation.umdh.humanoid",
                  {"walk": "animation.umdh.humanoid.walk",
                   "idle": "animation.umdh.humanoid.idle",
                   "look": "animation.umdh.humanoid.look"}),
    "winged": ("geometry.umdh.winged", "controller.animation.umdh.winged",
               {"walk": "animation.umdh.humanoid.walk",
                "idle": "animation.umdh.humanoid.idle",
                "look": "animation.umdh.humanoid.look",
                "flap": "animation.umdh.wings.flap"}),
    "drone": ("geometry.umdh.drone", "controller.animation.umdh.drone",
              {"hover": "animation.umdh.drone.hover"}),
    "bug": ("geometry.umdh.bug", "controller.animation.umdh.bug",
            {"fly": "animation.umdh.bug.fly"}),
    "beast": ("geometry.umdh.beast", "controller.animation.umdh.beast",
              {"walk": "animation.umdh.beast.walk"}),
    "wraith": ("geometry.umdh.wraith", "controller.animation.umdh.wraith",
               {"float": "animation.umdh.wraith.float",
                "look": "animation.umdh.humanoid.look"}),
}


def client_entities(root):
    for m in MOBS:
        geo, ctrl, anims = MODEL_SETUP[m["model"]]
        _client_entity(root, m["id"], geo, ctrl, anims, m["colors"], spawn_egg=True)
    for b in BOSSES:
        geo, ctrl, anims = MODEL_SETUP[b["model"]]
        _client_entity(root, b["id"], geo, ctrl, anims, b["colors"], spawn_egg=True)
    for pid, name, model, colours, gravity, behaviour in PROJECTILES:
        w(root, "entity/umdh/projectiles/%s.entity.json" % pid, {
            "format_version": "1.10.0",
            "minecraft:client_entity": {
                "description": {
                    "identifier": "%s:%s" % (NS, pid),
                    "materials": {"default": "entity_alphatest"},
                    "textures": {"default":
                                 "textures/entity/umdh/projectiles/%s" % pid},
                    "geometry": {"default": "geometry.umdh.projectile"},
                    "render_controllers": ["controller.render.umdh_default"],
                    "animations": {"spin": "animation.umdh.projectile.spin",
                                   "controller":
                                   "controller.animation.umdh.projectile"},
                    "scripts": {"animate": ["controller"]},
                }}})


def _client_entity(root, eid, geo, ctrl, anims, colours, spawn_egg=False):
    animations_map = dict(anims)
    animations_map["controller"] = ctrl
    desc = {
        "identifier": "%s:%s" % (NS, eid),
        "materials": {"default": "entity_alphatest"},
        "textures": {"default": "textures/entity/umdh/%s" % eid},
        "geometry": {"default": geo},
        "render_controllers": ["controller.render.umdh_default"],
        "animations": animations_map,
        "scripts": {"animate": [k for k in anims.keys()]},
    }
    if spawn_egg:
        desc["spawn_egg"] = {"base_color": colours[0], "overlay_color": colours[1]}
    w(root, "entity/umdh/%s.entity.json" % eid, {
        "format_version": "1.10.0",
        "minecraft:client_entity": {"description": desc},
    })


def attachables(root):
    layer_var = {
        "helmet": "variable.helmet_layer_visible = 0.0;",
        "chestplate": "variable.chest_layer_visible = 0.0;",
        "leggings": "variable.leg_layer_visible = 0.0;",
        "boots": "variable.boot_layer_visible = 0.0;",
    }
    geo = {
        "helmet": "geometry.player.armor.helmet",
        "chestplate": "geometry.player.armor.chestplate",
        "leggings": "geometry.player.armor.leggings",
        "boots": "geometry.player.armor.boots",
    }
    for h in HEROES:
        for piece, _slot, _e in PIECES:
            layer = 2 if piece == "leggings" else 1
            w(root, "attachables/umdh/%s_%s.json" % (h["id"], piece), {
                "format_version": "1.10.0",
                "minecraft:attachable": {
                    "description": {
                        "identifier": "%s:%s_%s" % (NS, h["id"], piece),
                        "materials": {"default": "armor",
                                      "enchanted": "armor_enchanted"},
                        "textures": {
                            "default": "textures/models/armor/umdh_%s_layer_%d" % (
                                h["id"], layer),
                            "enchanted": "textures/misc/enchanted_item_glint"},
                        "geometry": {"default": geo[piece]},
                        "scripts": {"parent_setup": layer_var[piece]},
                        "render_controllers": ["controller.render.armor"],
                    }}})


# ---------------------------------------------------------------------------
# particles
# ---------------------------------------------------------------------------

PARTICLE_COLOURS = {
    "repulsor_beam": "#7fe8ff", "unibeam": "#bff4ff", "explosion_ring": "#ff9b3a",
    "impact_burst": "#ffe9a0", "web_burst": "#ffffff", "venom_arc": "#3ad6ff",
    "shockwave": "#dfe8ff", "lightning_aura": "#9fd8ff", "roar_ring": "#8bd18f",
    "rage_aura": "#2e7d32", "mandala": "#f0c419", "time_ring": "#12b886",
    "chaos_beam": "#ff3b5c", "hex_ring": "#e0454f", "chaos_aura": "#e0454f",
    "kinetic_ring": "#7b4fd8", "kinetic_trail": "#b9a6ff", "slash": "#e8e8e8",
    "tendril": "#3a2a4a", "carnage_slash": "#c1121f", "moon_ring": "#e8e8ff",
    "hellfire": "#ff7a1a", "hellfire_trail": "#ff9b3a", "magnetic_ring": "#b06ad8",
    "heat_beam": "#ff5a2b", "frost_cone": "#9fe8ff", "solar_aura": "#f5d76e",
    "solar_burst": "#ffd166", "bat_ring": "#3a3a55", "speed_trail": "#f5d76e",
    "speed_aura": "#ffe066", "speed_burst": "#ffd166", "tornado": "#dfe8ff",
    "divine_aura": "#f5d76e", "divine_burst": "#ffd166", "lantern_beam": "#6ef2a0",
    "lantern_burst": "#12a150", "lantern_aura": "#6ef2a0", "water_cone": "#3aa0d8",
    "water_burst": "#7fe8d0", "water_trail": "#3aa0d8", "tide_aura": "#12806a",
    "sonic_beam": "#5bc0eb", "boom_ring": "#5bc0eb", "martian_beam": "#c8102e",
    "martian_aura": "#12a150", "psychic_ring": "#12a150", "electric_slash": "#4a90e2",
    "dark_ring": "#4b2e83", "dark_aura": "#8f5be0", "star_beam": "#7b2ff2",
    "star_burst": "#f2762e", "star_aura": "#ffb36b", "beast_aura": "#8bc34a",
    "beast_trail": "#2e7d32", "negative_trail": "#c8102e", "negative_aura": "#f5d76e",
    "gas_cloud": "#12a150", "acid_cone": "#8bd18f", "confetti": "#c8102e",
    "omega_beam": "#f2a007", "omega_ring": "#6a1b9a", "omega_aura": "#f2a007",
    "apokolips_fire": "#ff7a1a", "sting_beam": "#ffe066", "pym_burst": "#5b8fd8",
    "kryptonite_beam": "#6ef2a0",
}

# Extra effects the runtime spawns directly (level-up, energy, portals, ...).
EXTRA_PARTICLES = {
    "levelup_ring": "#f5d76e", "energy_spark": "#5bc0eb", "portal_burst": "#8f5be0",
    "heal_sparkle": "#6ef2a0", "shield_dome": "#7fe8ff", "summon_ring": "#f0c419",
    "boss_spawn": "#c8102e", "event_beacon": "#ff9b3a", "flight_trail": "#bff4ff",
    "web_line": "#ffffff",
}


def _weapon_particles():
    found = set()

    def scan(p):
        if p.get("particle"):
            found.add(p["particle"])
        if p.get("trail"):
            found.add(p["trail"])
        for step in p.get("steps", []) or []:
            scan(step.get("p", {}))

    for wp in WEAPONS:
        scan(wp["ability"]["p"])
    return found


def particles(root):
    colours = {}
    for pid in set(all_particles()) | _weapon_particles():
        short = pid.split(":")[1]
        colours[pid] = PARTICLE_COLOURS.get(short, "#ffffff")
    for short, colour in EXTRA_PARTICLES.items():
        colours["%s:%s" % (NS, short)] = colour

    particle_textures(root, colours)

    for pid, colour in colours.items():
        short = pid.split(":")[1]
        burst = "ring" in short or "burst" in short or "shockwave" in short
        trail = "trail" in short or "beam" in short
        num = 26 if burst else (8 if trail else 16)
        speed = 4.0 if burst else (0.6 if trail else 1.6)
        size = 0.22 if trail else 0.3
        life = 0.5 if trail else 0.9
        shape = {"minecraft:emitter_shape_sphere": {
            "radius": 0.9 if burst else 0.2, "direction": "outwards"}}
        if trail:
            shape = {"minecraft:emitter_shape_point": {"direction": [0, 0.15, 0]}}
        comps = {
            "minecraft:emitter_rate_instant": {"num_particles": num},
            "minecraft:emitter_lifetime_once": {"active_time": 0.12},
            "minecraft:particle_lifetime_expression": {"max_lifetime": life},
            "minecraft:particle_initial_speed": speed,
            "minecraft:particle_motion_dynamic": {
                "linear_acceleration": [0, -1.2 if not trail else 0.4, 0],
                "linear_drag_coefficient": 2.2},
            "minecraft:particle_appearance_billboard": {
                "size": [size, size],
                "facing_camera_mode": "lookat_xyz",
                "uv": {"texture_width": 8, "texture_height": 8,
                       "uv": [0, 0], "uv_size": [8, 8]}},
            "minecraft:particle_appearance_lighting": {},
        }
        comps.update(shape)
        w(root, "particles/umdh/%s.particle.json" % short, {
            "format_version": "1.10.0",
            "particle_effect": {
                "description": {
                    "identifier": pid,
                    "basic_render_parameters": {
                        "material": "particles_alpha",
                        "texture": "textures/particle/umdh/%s" % short},
                },
                "components": comps,
            }})
    return colours


# ---------------------------------------------------------------------------
# sounds
# ---------------------------------------------------------------------------
# Custom sound *events*: each one layers/pitches a stock Bedrock sample so the
# ability has its own recognisable signature without shipping audio binaries.
SOUND_MAP = {
    "umdh.power.generic": [("random/orb", 0.8, 1.4)],
    "umdh.repulsor": [("mob/blaze/shoot", 0.9, 1.7)],
    "umdh.unibeam": [("mob/blaze/shoot", 1.0, 0.6), ("random/explode", 0.5, 1.6)],
    "umdh.missile": [("random/bow", 1.0, 0.7)],
    "umdh.thrusters": [("mob/ghast/fireball", 0.6, 1.9)],
    "umdh.web": [("random/bow", 0.7, 1.9)],
    "umdh.web_trap": [("random/glass", 0.6, 1.8)],
    "umdh.web_swing": [("random/bow", 0.5, 2.0)],
    "umdh.impact": [("random/explode", 0.8, 1.5), ("random/anvil_land", 0.5, 1.2)],
    "umdh.venom_blast": [("random/explode", 0.5, 1.9), ("random/click", 0.7, 2.0)],
    "umdh.shield_throw": [("random/anvil_land", 0.7, 1.8)],
    "umdh.shield_up": [("random/anvil_land", 0.6, 1.4)],
    "umdh.rally": [("random/levelup", 0.9, 1.1)],
    "umdh.leap": [("random/bow", 0.5, 1.4)],
    "umdh.hammer_throw": [("random/anvil_land", 0.9, 1.0)],
    "umdh.thunder": [("ambient/weather/thunder", 0.9, 1.4)],
    "umdh.thunder_clap": [("ambient/weather/thunder", 0.7, 1.9)],
    "umdh.storm": [("ambient/weather/thunder", 0.5, 2.0)],
    "umdh.throw": [("random/bow", 0.9, 1.0)],
    "umdh.roar": [("mob/enderdragon/growl", 0.9, 1.4)],
    "umdh.magic_cast": [("mob/evocation_illager/cast_spell", 0.9, 1.2)],
    "umdh.portal": [("mob/endermen/portal", 0.9, 1.0)],
    "umdh.hex": [("mob/evocation_illager/prepare_attack", 0.9, 1.3)],
    "umdh.kinetic": [("random/explode", 0.7, 1.8)],
    "umdh.claw": [("mob/cat/hiss", 0.7, 0.8), ("random/break", 0.5, 1.8)],
    "umdh.pounce": [("mob/cat/hiss", 0.6, 1.4)],
    "umdh.tech": [("random/click", 1.0, 1.6)],
    "umdh.berserk": [("mob/wolf/growl", 0.9, 0.8)],
    "umdh.slash": [("random/break", 0.7, 1.7)],
    "umdh.gunshot": [("random/explode", 0.5, 2.0)],
    "umdh.rifle": [("random/explode", 0.7, 1.8), ("random/click", 0.6, 1.6)],
    "umdh.eat": [("random/burp", 0.9, 1.2)],
    "umdh.pym": [("random/pop", 1.0, 1.8)],
    "umdh.swarm": [("mob/bee/loop", 0.8, 1.2)],
    "umdh.sting": [("random/bow", 0.6, 2.0)],
    "umdh.symbiote": [("mob/slime/attack", 0.9, 0.7)],
    "umdh.bite": [("mob/wolf/bark", 0.8, 0.6)],
    "umdh.stealth": [("random/fizz", 0.7, 1.6)],
    "umdh.smoke": [("random/fizz", 0.9, 1.2)],
    "umdh.wrap": [("random/glass", 0.5, 1.6)],
    "umdh.grapple": [("random/bow", 0.8, 1.3)],
    "umdh.hellfire": [("fire/ignite", 1.0, 0.7), ("mob/ghast/fireball", 0.6, 1.2)],
    "umdh.penance": [("mob/wither/spawn", 0.5, 1.6)],
    "umdh.engine": [("mob/ghast/fireball", 0.5, 0.6)],
    "umdh.radar": [("random/click", 0.8, 2.0)],
    "umdh.magnet": [("random/anvil_land", 0.5, 2.0)],
    "umdh.heat_vision": [("mob/blaze/shoot", 1.0, 1.2), ("fire/ignite", 0.6, 1.4)],
    "umdh.freeze_breath": [("random/glass", 0.6, 2.0), ("mob/blaze/breathe", 0.7, 1.8)],
    "umdh.sonic_clap": [("random/explode", 0.9, 1.3)],
    "umdh.whoosh": [("mob/enderdragon/flap", 0.8, 1.3)],
    "umdh.batarang": [("random/bow", 0.7, 1.6)],
    "umdh.explosion": [("random/explode", 1.0, 1.0)],
    "umdh.speed_dash": [("mob/enderdragon/flap", 0.6, 2.0)],
    "umdh.speed_punch": [("random/explode", 0.5, 2.0)],
    "umdh.speed_run": [("mob/enderdragon/flap", 0.4, 2.0)],
    "umdh.time": [("mob/endermen/portal", 0.6, 0.6)],
    "umdh.tornado": [("mob/enderdragon/flap", 0.9, 0.9)],
    "umdh.lasso": [("random/bow", 0.7, 1.1)],
    "umdh.construct": [("mob/guardian/curse", 0.8, 1.4)],
    "umdh.trident": [("random/bow", 0.9, 0.9)],
    "umdh.wave": [("random/splash", 1.0, 0.8)],
    "umdh.call_deep": [("mob/guardian/curse", 0.9, 0.7)],
    "umdh.sonic_cannon": [("mob/guardian/attack_loop", 0.9, 1.3)],
    "umdh.boom_tube": [("mob/endermen/portal", 1.0, 0.8), ("random/explode", 0.6, 1.4)],
    "umdh.martian_vision": [("mob/blaze/shoot", 0.9, 0.9)],
    "umdh.psychic": [("mob/evocation_illager/cast_spell", 0.8, 0.7)],
    "umdh.shift": [("random/fizz", 0.8, 0.9)],
    "umdh.wisdom": [("random/levelup", 0.7, 1.5)],
    "umdh.bow": [("random/bow", 1.0, 1.0)],
    "umdh.escrima": [("random/click", 0.9, 1.2), ("random/break", 0.5, 1.9)],
    "umdh.dark_magic": [("mob/wither/shoot", 0.8, 1.2)],
    "umdh.starbolt": [("mob/blaze/shoot", 0.8, 1.5)],
    "umdh.beast_roar": [("mob/wolf/growl", 1.0, 0.7)],
    "umdh.beast_charge": [("mob/wolf/bark", 0.9, 0.8)],
    "umdh.wings": [("mob/enderdragon/flap", 0.7, 1.6)],
    "umdh.hyena": [("mob/wolf/bark", 0.9, 1.6)],
    "umdh.mallet": [("random/anvil_land", 1.0, 1.1)],
    "umdh.buzzer": [("random/click", 1.0, 2.0)],
    "umdh.laugh": [("mob/villager/haggle", 0.9, 1.9)],
    "umdh.acid": [("random/fizz", 1.0, 0.9)],
    "umdh.omega_beam": [("mob/wither/shoot", 1.0, 0.7),
                        ("mob/enderdragon/growl", 0.4, 1.4)],
    "umdh.krypton": [("mob/guardian/curse", 0.9, 1.1)],
    "umdh.cosmic": [("mob/wither/spawn", 0.6, 1.3)],
    "umdh.ultimate": [("random/levelup", 1.0, 0.7), ("random/explode", 0.8, 0.9)],
    # runtime-only cues
    "umdh.ui.levelup": [("random/levelup", 1.0, 1.2)],
    "umdh.ui.suit_on": [("armor/equip_iron", 1.0, 1.0), ("random/orb", 0.6, 1.6)],
    "umdh.ui.suit_off": [("armor/equip_chain", 1.0, 0.9)],
    "umdh.ui.no_energy": [("random/click", 0.9, 0.6)],
    "umdh.ui.cooldown": [("random/click", 0.7, 1.0)],
    "umdh.event.alert": [("mob/wither/spawn", 0.7, 1.5)],
    "umdh.boss.spawn": [("mob/enderdragon/growl", 1.0, 0.7)],
    "umdh.boss.phase": [("mob/wither/spawn", 1.0, 1.0)],
    "umdh.boss.death": [("mob/enderdragon/end", 1.0, 1.0)],
}


def sounds(root):
    defs = {}
    for event, layers in SOUND_MAP.items():
        defs[event] = {
            "category": "player",
            "sounds": [{"name": name, "volume": vol, "pitch": pitch,
                        "load_on_low_memory": True}
                       for name, vol, pitch in layers[:1]],
        }
        # extra layers become their own events so the runtime can stack them
        for i, (name, vol, pitch) in enumerate(layers[1:], start=2):
            defs["%s.l%d" % (event, i)] = {
                "category": "player",
                "sounds": [{"name": name, "volume": vol, "pitch": pitch}],
            }
    w(root, "sounds/sound_definitions.json", {
        "format_version": "1.14.0",
        "sound_definitions": defs,
    })

    entity_sounds = {}
    for m in MOBS:
        base = {
            "volume": 1.0,
            "pitch": [0.85, 1.15],
            "events": {
                "hurt": "mob.villager.hurt",
                "death": "mob.villager.death",
                "ambient": "mob.villager.idle",
            },
        }
        if m["model"] in ("drone", "construct"):
            base["events"] = {"hurt": "random.break", "death": "random.explode",
                              "ambient": "random.click"}
            base["pitch"] = [0.7, 1.0]
        elif m["model"] == "beast":
            base["events"] = {"hurt": "mob.wolf.hurt", "death": "mob.wolf.death",
                              "ambient": "mob.wolf.growl"}
        elif m["model"] == "bug":
            base["events"] = {"hurt": "mob.bee.hurt", "death": "mob.bee.death",
                              "ambient": "mob.bee.loop"}
            base["pitch"] = [1.0, 1.4]
        elif m["model"] == "wraith":
            base["events"] = {"hurt": "mob.vex.hurt", "death": "mob.vex.death",
                              "ambient": "mob.vex.ambient"}
        elif m["faction"] == "villain":
            base["events"] = {"hurt": "mob.zombie.hurt", "death": "mob.zombie.death",
                              "ambient": "mob.zombie.say"}
        entity_sounds["%s:%s" % (NS, m["id"])] = base
    for b in BOSSES:
        entity_sounds["%s:%s" % (NS, b["id"])] = {
            "volume": 1.2,
            "pitch": [0.6, 0.8],
            "events": {"hurt": "mob.wither.hurt", "death": "mob.wither.death",
                       "ambient": "mob.wither.ambient"},
        }
    w(root, "sounds.json", {"entity_sounds": {"entities": entity_sounds}})
