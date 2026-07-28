/**
 * Movement powers: flight, super speed, wall crawling and swing lines.
 *
 * Flight and speed are toggles (tap once to switch on, tap again to switch
 * off) because that is what works on a touch screen -- there is no key to
 * hold.  While a toggle is on, the jump button thrusts and sneak descends, so
 * everything stays on the controls a phone already has.
 */

import { system } from "@minecraft/server";
import {
  V,
  addEffect,
  knockback,
  particle,
  particleLine,
  safe,
  sound,
  velocityOf,
  viewBlock,
  viewDirection,
  actionBar,
} from "../core/compat.js";
import { KINDS } from "./abilities.js";

/** playerId -> { mode, params, since } */
const toggles = new Map();

export function movementState(player) {
  return toggles.get(player.id) ?? null;
}

export function clearMovement(playerId) {
  toggles.delete(playerId);
}

export function isFlying(player) {
  const s = toggles.get(player.id);
  return !!s && s.mode === "flight";
}

export function isSpeeding(player) {
  const s = toggles.get(player.id);
  return !!s && s.mode === "sprint";
}

/** Returns true when the ability was a toggle (so no energy is charged). */
export function useMovement(ctx, ability) {
  const p = ability.p ?? {};
  const player = ctx.player;
  switch (ability.kind) {
    case "flight":
    case "sprint": {
      const current = toggles.get(player.id);
      if (current && current.mode === ability.kind) {
        toggles.delete(player.id);
        actionBar(player, `§7${ability.name} §cdisengaged`);
        sound(player.dimension, "umdh.ui.suit_off", player.location, 0.6, 1.4);
      } else {
        toggles.set(player.id, {
          mode: ability.kind,
          params: p,
          since: system.currentTick,
        });
        actionBar(player, `§a${ability.name} §fengaged`);
        sound(player.dimension, ability.sfx, player.location, 0.9, 1);
      }
      return true;
    }
    case "swing":
      swing(ctx, p);
      return false;
    default: {
      const handler = KINDS[ability.kind];
      if (handler) safe(() => handler(ctx, p), `movement:${ability.kind}`);
      return false;
    }
  }
}

/** Web/grapple line: yank the player toward whatever they are aiming at. */
function swing(ctx, p) {
  const player = ctx.player;
  const hit = viewBlock(player, p.range ?? 40);
  const from = player.location;
  if (!hit) {
    const dir = viewDirection(player);
    knockback(player, dir.x, dir.z, (p.power ?? 1.8) * 0.5, 0.45);
    return;
  }
  const anchor = hit.block.location;
  const target = { x: anchor.x + 0.5, y: anchor.y + 0.5, z: anchor.z + 0.5 };
  particleLine(player.dimension, "umdh:web_line", V.up(from, 1.4), target, 1.0);
  const delta = V.sub(target, from);
  const flat = V.norm({ x: delta.x, y: 0, z: delta.z });
  const rise = Math.max(0, delta.y) * 0.06;
  knockback(player, flat.x, flat.z, p.power ?? 1.8, (p.up ?? 0.55) + rise);
  addEffect(player, "slow_falling", 40, 0);
  sound(player.dimension, "umdh.web_swing", from, 0.8, 1.2);
}

/* ------------------------------------------------------------------ */
/* per-tick handling                                                   */
/* ------------------------------------------------------------------ */

/**
 * Runs once per tick for a suited player.
 * Returns the energy consumed this tick.
 */
export function tickMovement(player, hero, energyAvailable) {
  const state = toggles.get(player.id);
  if (hero.passives.includes("wall_climb")) wallCrawl(player);
  if (!state) return 0;
  const p = state.params ?? {};
  const drain = (p.drain ?? 1.0) / 20;
  if (energyAvailable < drain) {
    toggles.delete(player.id);
    actionBar(player, "§cOut of energy");
    return 0;
  }
  if (state.mode === "flight") tickFlight(player, p);
  else tickSprint(player, p);
  return drain;
}

function tickFlight(player, p) {
  const speed = p.speed ?? 1.0;
  addEffect(player, "slow_falling", 30, 0);
  const dir = viewDirection(player);
  const jumping = safe(() => player.isJumping, "isJumping");
  const sneaking = safe(() => player.isSneaking, "isSneaking");
  const sprinting = safe(() => player.isSprinting, "isSprinting");

  if (sneaking) {
    knockback(player, dir.x, dir.z, speed * 0.25, -0.55);
  } else if (jumping || sprinting) {
    const lift = dir.y * speed * 0.9 + 0.42;
    knockback(player, dir.x, dir.z, speed * 0.95, lift);
  } else {
    // idle hover: bleed off the slow-falling descent without killing steering
    const vy = velocityOf(player).y;
    if (vy < -0.08) knockback(player, dir.x * 0.05, dir.z * 0.05, 0.05, 0.12);
  }
  if (system.currentTick % 3 === 0) {
    particle(player.dimension, "umdh:flight_trail", player.location);
  }
}

function tickSprint(player, p) {
  const amp = Math.max(0, (p.speed ?? 2) - 1);
  addEffect(player, "speed", 30, amp);
  addEffect(player, "haste", 30, 1);
  addEffect(player, "jump_boost", 30, 1);
  if (p.aquatic) addEffect(player, "conduit_power", 30, 0);
  if (p.trail && system.currentTick % 2 === 0) {
    particle(player.dimension, p.trail, player.location);
  }
  if (p.water_walk) skimWater(player);
  if (p.ignite_path && system.currentTick % 4 === 0) {
    particle(player.dimension, "umdh:hellfire_trail", player.location);
  }
}

/** Speedsters run across water instead of sinking into it. */
function skimWater(player) {
  const below = safe(
    () => player.dimension.getBlock({ x: player.location.x, y: player.location.y - 1, z: player.location.z }),
    "skimBlock"
  );
  if (!below) return;
  if (below.typeId === "minecraft:water" || below.typeId === "minecraft:flowing_water") {
    const vy = velocityOf(player).y;
    if (vy < 0.0) knockback(player, 0, 0, 0, 0.22);
  }
}

/** Spider heroes stick to and climb sheer walls. */
function wallCrawl(player) {
  if (safe(() => player.isOnGround, "onGround")) return;
  const dir = viewDirection(player);
  const loc = player.location;
  const ahead = {
    x: loc.x + Math.sign(dir.x) * (Math.abs(dir.x) > 0.35 ? 0.9 : 0),
    y: loc.y + 1,
    z: loc.z + Math.sign(dir.z) * (Math.abs(dir.z) > 0.35 ? 0.9 : 0),
  };
  const block = safe(() => player.dimension.getBlock(ahead), "crawlBlock");
  if (!block || !block.isSolid) return;
  const jumping = safe(() => player.isJumping, "isJumping");
  if (jumping) {
    knockback(player, dir.x * 0.1, dir.z * 0.1, 0.12, 0.34);
  } else {
    const vy = velocityOf(player).y;
    if (vy < -0.08) knockback(player, dir.x * 0.05, dir.z * 0.05, 0.05, -0.02);
  }
  if (system.currentTick % 6 === 0) particle(player.dimension, "umdh:web_line", loc);
}

/** Speedsters and fliers ignore fall damage while their toggle is live. */
export function ignoresFall(player) {
  const s = toggles.get(player.id);
  if (!s) return false;
  if (s.mode === "flight") return true;
  return !!(s.params && s.params.no_fall);
}
