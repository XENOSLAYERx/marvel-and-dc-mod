/**
 * Per-player persistent state: hero levels, XP and Hero Energy.
 *
 * Everything lives in one JSON dynamic property per player, which keeps the
 * property count flat no matter how many heroes exist and makes the whole
 * system automatically multiplayer-safe -- nothing is stored world-side, so two
 * players wearing the same suit never share cooldowns, energy or progression.
 */

import { safe } from "./compat.js";
import { HEROES } from "../data/heroes_data.js";

const PROP = "umdh:save";
const VERSION = 1;
export const MAX_LEVEL = 100;

const cache = new Map(); // playerId -> state
const dirty = new Set();

function blank() {
  return { v: VERSION, h: {}, e: 0, cur: "", seen: 0, evt: 0 };
}

export function load(player) {
  const cached = cache.get(player.id);
  if (cached) return cached;
  let data = blank();
  const raw = safe(() => player.getDynamicProperty(PROP), "load");
  if (typeof raw === "string" && raw.length) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        data = Object.assign(blank(), parsed);
        if (!data.h || typeof data.h !== "object") data.h = {};
      }
    } catch (err) {
      /* corrupt save -> start clean rather than break the player's session */
    }
  }
  cache.set(player.id, data);
  return data;
}

export function markDirty(player) {
  dirty.add(player.id);
}

export function flush(player) {
  const data = cache.get(player.id);
  if (!data) return;
  safe(() => player.setDynamicProperty(PROP, JSON.stringify(data)), "flush");
  dirty.delete(player.id);
}

export function flushAll(players) {
  for (const p of players) {
    if (dirty.has(p.id)) flush(p);
  }
}

export function forget(playerId) {
  cache.delete(playerId);
  dirty.delete(playerId);
}

/* ------------------------------------------------------------------ */
/* progression                                                         */
/* ------------------------------------------------------------------ */

export function xpForLevel(level) {
  // Smooth curve: ~60 xp for the first level, ~5.8k for the hundredth.
  return Math.floor(55 + level * 42 + Math.pow(level, 1.65) * 7);
}

export function heroEntry(data, heroId) {
  let e = data.h[heroId];
  if (!e) {
    e = { l: 1, x: 0 };
    data.h[heroId] = e;
  }
  return e;
}

export function levelOf(player, heroId) {
  return heroEntry(load(player), heroId).l;
}

/** Returns the number of levels gained (0 or more). */
export function grantXp(player, heroId, amount) {
  if (amount <= 0) return 0;
  const data = load(player);
  const entry = heroEntry(data, heroId);
  if (entry.l >= MAX_LEVEL) return 0;
  entry.x += amount;
  let gained = 0;
  while (entry.l < MAX_LEVEL && entry.x >= xpForLevel(entry.l)) {
    entry.x -= xpForLevel(entry.l);
    entry.l += 1;
    gained += 1;
  }
  if (entry.l >= MAX_LEVEL) entry.x = 0;
  markDirty(player);
  return gained;
}

/* ------------------------------------------------------------------ */
/* level scaling                                                       */
/* ------------------------------------------------------------------ */
// Level 1 -> 100 roughly doubles damage, adds 60% energy, cuts cooldowns 35%
// and grants a quarter damage reduction.  Deliberately steady rather than
// explosive, so a fresh suit is still usable and a maxed one is not invincible.

export function damageMult(level) {
  return 1 + 0.011 * (level - 1);
}

export function energyMax(hero, level) {
  return Math.floor(hero.energy * (1 + 0.006 * (level - 1)));
}

export function regenRate(hero, level) {
  return hero.regen * (1 + 0.012 * (level - 1));
}

export function cooldownMult(level) {
  return Math.max(0.6, 1 - 0.0035 * (level - 1));
}

export function costMult(level) {
  return Math.max(0.7, 1 - 0.003 * (level - 1));
}

export function damageReduction(level) {
  return Math.min(0.25, 0.0025 * (level - 1));
}

export function bonusHealth(level) {
  return Math.floor(level / 12); // up to +8 hearts of health boost
}

/* ------------------------------------------------------------------ */
/* energy                                                              */
/* ------------------------------------------------------------------ */

export function getEnergy(player) {
  return load(player).e;
}

export function setEnergy(player, value) {
  const data = load(player);
  data.e = value;
  markDirty(player);
}

export function spendEnergy(player, hero, amount) {
  const data = load(player);
  if (data.e < amount) return false;
  data.e -= amount;
  markDirty(player);
  return true;
}

export function addEnergy(player, hero, amount) {
  const data = load(player);
  const entry = heroEntry(data, hero.id);
  const max = energyMax(hero, entry.l);
  data.e = Math.min(max, data.e + amount);
  markDirty(player);
}

export function heroById(id) {
  return HEROES[id];
}
