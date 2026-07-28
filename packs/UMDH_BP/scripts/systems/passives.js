/**
 * Passive abilities.
 *
 * Effect-shaped passives ("strength:2") are parsed generically; the rest are
 * small behaviours run once per second while a suit is worn, or consulted from
 * the combat handlers in combat.js.
 */

import { system } from "@minecraft/server";
import {
  NS,
  addEffect,
  hasFamily,
  heal,
  healthOf,
  isAlive,
  safe,
} from "../core/compat.js";
import { addEnergy } from "../core/state.js";

const EFFECT_TOKENS = {
  strength: "strength",
  resistance: "resistance",
  speed: "speed",
  haste: "haste",
  regen: "regeneration",
  jump: "jump_boost",
  absorption: "absorption",
};

const DURATION = 60; // refreshed every second, so effects never visibly blink

const lastCombat = new Map(); // playerId -> tick
const secondWind = new Map(); // playerId -> tick it may trigger again

export function noteCombat(playerId) {
  lastCombat.set(playerId, system.currentTick);
}

export function outOfCombat(playerId, ticks = 100) {
  const t = lastCombat.get(playerId) ?? -99999;
  return system.currentTick - t > ticks;
}

export function has(hero, token) {
  return hero.passives.includes(token);
}

export function passiveLevel(hero, prefix) {
  for (const token of hero.passives) {
    if (token.startsWith(prefix + ":")) return parseInt(token.split(":")[1], 10) || 0;
  }
  return 0;
}

/** Once per second for every player wearing a full set. */
export function applyPassives(player, hero, level) {
  const dim = player.dimension;

  for (const token of hero.passives) {
    const [name, argRaw] = token.split(":");
    const arg = argRaw ? parseInt(argRaw, 10) : 0;
    const mapped = EFFECT_TOKENS[name];
    if (mapped) {
      addEffect(player, mapped, DURATION, Math.max(0, arg - 1));
      continue;
    }
    switch (name) {
      case "fire_immune":
      case "fire_resist":
        addEffect(player, "fire_resistance", DURATION, 0);
        break;
      case "water_breath":
      case "aquatic":
        addEffect(player, "water_breathing", DURATION, 0);
        if (name === "aquatic") addEffect(player, "conduit_power", DURATION, 0);
        break;
      case "night_vision":
      case "mystic_sight":
        addEffect(player, "night_vision", 400, 0);
        break;
      case "quantum":
        addEffect(player, "slow_falling", DURATION, 0);
        break;
      case "martial_master":
      case "quick_hands":
        addEffect(player, "haste", DURATION, name === "quick_hands" ? 2 : 1);
        break;
      case "no_armor_slow":
        addEffect(player, "speed", DURATION, 0);
        break;
      case "healing_factor":
      case "self_repair":
        if (outOfCombat(player.id, 100)) addEffect(player, "regeneration", DURATION, 1);
        break;
      case "berserk": {
        const hp = healthOf(player);
        if (hp && hp.currentValue / hp.effectiveMax < 0.4) {
          addEffect(player, "strength", DURATION, 1);
          addEffect(player, "speed", DURATION, 0);
        }
        break;
      }
      case "warrior_born": {
        const hp = healthOf(player);
        if (hp && hp.currentValue / hp.effectiveMax < 0.6) {
          addEffect(player, "strength", DURATION, 0);
        }
        break;
      }
      case "solar_charge":
        if (isDay(dim) && seesSky(player)) {
          addEnergy(player, hero, 3);
          addEffect(player, "strength", DURATION, 0);
        }
        break;
      case "moon_power":
        if (!isDay(dim)) addEffect(player, "strength", DURATION, 0);
        break;
      case "storm_sight":
        if (safe(() => dim.getWeather?.(), "weather") === "Thunder") {
          addEnergy(player, hero, 4);
          addEffect(player, "strength", DURATION, 1);
        }
        break;
      case "lantern_will": {
        const hp = healthOf(player);
        if (hp && hp.currentValue / hp.effectiveMax < 0.5) addEnergy(player, hero, 4);
        break;
      }
      case "negative_force":
        if (safe(() => player.isSprinting, "sprinting")) addEnergy(player, hero, 2);
        break;
      case "tide_born":
        if (safe(() => player.isInWater, "inWater")) {
          addEffect(player, "strength", DURATION, 1);
          addEffect(player, "speed", DURATION, 1);
        }
        break;
      case "stealth_master":
        if (safe(() => player.isSneaking, "sneaking")) {
          addEffect(player, "invisibility", 40, 0);
          addEffect(player, "speed", 40, 0);
        }
        break;
      case "phase_master":
        if (safe(() => player.isSneaking, "sneaking")) addEffect(player, "resistance", 40, 2);
        break;
      case "spider_sense":
      case "sixth_sense":
      case "beast_sense":
      case "detective":
      case "tech_hud":
        markNearby(player, name === "detective" || name === "tech_hud" ? 20 : 12);
        break;
      case "dread":
        for (const e of nearbyHostiles(player, 9)) addEffect(e, "weakness", 60, 1);
        break;
      case "leader":
        for (const e of nearbyAllies(player, 12)) addEffect(e, "strength", 80, 0);
        break;
      case "chaos":
        if (Math.random() < 0.12) {
          const pool = ["speed", "strength", "regeneration", "resistance", "jump_boost"];
          addEffect(player, pool[Math.floor(Math.random() * pool.length)], 120, 1);
        }
        break;
      case "poison_immune":
        safe(() => player.removeEffect("poison"), "curePoison");
        break;
      case "trickster":
        break; // handled on hit
      case "weak_kryptonite":
        if (nearKryptonite(player)) {
          addEffect(player, "weakness", 60, 1);
          addEffect(player, "slowness", 60, 0);
        }
        break;
      default:
        break; // combat-time passives are resolved in combat.js
    }
  }
}

/* ------------------------------------------------------------------ */

function isDay(dim) {
  const t = safe(() => dim.getTimeOfDay?.(), "time");
  if (typeof t !== "number") return true;
  return t < 12500 || t > 23000;
}

function seesSky(player) {
  const loc = player.location;
  const top = safe(
    () => player.dimension.getTopmostBlock({ x: loc.x, z: loc.z }),
    "topmost"
  );
  if (!top) return true;
  return top.location.y <= loc.y + 1;
}

function markNearby(player, radius) {
  for (const e of nearbyHostiles(player, radius)) addEffect(e, "glowing", 60, 0);
}

function nearbyHostiles(player, radius) {
  const found = safe(
    () =>
      player.dimension.getEntities({
        location: player.location,
        maxDistance: radius,
        excludeTypes: ["minecraft:item", "minecraft:xp_orb", "minecraft:player"],
      }),
    "nearbyHostiles"
  );
  if (!found) return [];
  return found.filter(
    (e) => isAlive(e) && (hasFamily(e, "monster") || hasFamily(e, `${NS}_villain`))
  );
}

function nearbyAllies(player, radius) {
  const found = safe(
    () =>
      player.dimension.getEntities({
        location: player.location,
        maxDistance: radius,
        excludeTypes: ["minecraft:item", "minecraft:xp_orb"],
      }),
    "nearbyAllies"
  );
  if (!found) return [];
  return found.filter((e) => isAlive(e) && hasFamily(e, `${NS}_ally`));
}

function nearKryptonite(player) {
  const found = safe(
    () =>
      player.dimension.getEntities({
        location: player.location,
        maxDistance: 8,
        excludeTypes: ["minecraft:xp_orb"],
      }),
    "kryptonite"
  );
  if (!found) return false;
  for (const e of found) {
    if (e.typeId === `${NS}:kryptonite_thug`) return true;
    if (e.typeId === "minecraft:item") {
      const stack = safe(() => e.getComponent("minecraft:item")?.itemStack, "kItem");
      if (stack && stack.typeId.includes("kryptonite")) return true;
    }
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* combat-time passives                                                */
/* ------------------------------------------------------------------ */

/** Multiplier applied to damage the suited player takes. */
export function incomingMultiplier(hero, cause) {
  let mult = 1.0;
  if (has(hero, "omega")) mult -= 0.2;
  if (has(hero, "magic_ward") && (cause === "magic" || cause === "wither")) mult -= 0.4;
  if (has(hero, "weak_fire") && (cause === "fire" || cause === "fireTick" || cause === "lava")) {
    mult += 0.45;
  }
  if (has(hero, "fall_reduce") && cause === "fall") mult -= 0.6;
  if (has(hero, "fall_immune") && cause === "fall") mult -= 1.0;
  if (has(hero, "speed_force") && cause === "fall") mult -= 1.0;
  if (has(hero, "kb_resist") && cause === "entityExplosion") mult -= 0.25;
  return Math.max(0, mult);
}

export function dodges(hero) {
  if (has(hero, "dodge") && Math.random() < 0.15) return true;
  if (has(hero, "spider_sense") && Math.random() < 0.18) return true;
  if (has(hero, "sixth_sense") && Math.random() < 0.12) return true;
  return false;
}

export function deflectsProjectile(hero) {
  if (has(hero, "magnetic")) return true;
  if (has(hero, "bullet_deflect") && Math.random() < 0.5) return true;
  return false;
}

/** Bonus melee damage multipliers from passives. */
export function outgoingBonus(hero, target, cause) {
  let bonus = 1.0;
  if (has(hero, "sharpshooter") && cause === "projectile") bonus += 0.4;
  if (has(hero, "tactician")) bonus += 0.1;
  if (has(hero, "berserk")) bonus += 0.1;
  return bonus;
}

/** One free "second wind" every five minutes for undying heroes. */
export function trySecondWind(player, hero) {
  if (!has(hero, "undying")) return false;
  const ready = secondWind.get(player.id) ?? 0;
  if (system.currentTick < ready) return false;
  const hp = healthOf(player);
  if (!hp || hp.currentValue / hp.effectiveMax > 0.25) return false;
  secondWind.set(player.id, system.currentTick + 6000);
  heal(player, hp.effectiveMax * 0.45);
  addEffect(player, "absorption", 400, 3);
  addEffect(player, "resistance", 200, 2);
  addEffect(player, "regeneration", 200, 2);
  return true;
}

export function dropPassiveState(playerId) {
  lastCombat.delete(playerId);
  secondWind.delete(playerId);
}
