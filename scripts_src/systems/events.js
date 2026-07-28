/**
 * Random world events.
 *
 * An event picks a player, drops a wave of hostiles nearby and pays out when
 * the wave is cleared.  Each event tracks its own spawns so rewards are exact
 * and nothing is left wandering the world forever.
 */

import { ItemStack, system } from "@minecraft/server";
import {
  NS,
  V,
  isAlive,
  particle,
  particleRing,
  safe,
  sound,
  spawn,
  title,
  world,
} from "../core/compat.js";

const EVENT_TYPES = [
  {
    id: "alien_invasion",
    name: "§aAlien Invasion",
    blurb: "Something came down out of the sky.",
    mobs: [`${NS}:alien_invader`, `${NS}:alien_invader`, `${NS}:meteor_horror`],
    count: [6, 9],
    reward: [[`${NS}:alien_alloy`, 2, 5], [`${NS}:hero_token`, 1, 3]],
    night: false,
  },
  {
    id: "hydra_attack",
    name: "§2Hydra Attack",
    blurb: "Cut off one head...",
    mobs: [`${NS}:hydra_soldier`, `${NS}:hydra_soldier`, `${NS}:hydra_elite`, `${NS}:hydra_flamer`],
    count: [6, 10],
    reward: [[`${NS}:villain_token`, 2, 4], [`${NS}:suit_fragment`, 1, 3]],
    night: false,
  },
  {
    id: "parademon_assault",
    name: "§6Parademon Assault",
    blurb: "Boom tubes are opening.",
    mobs: [`${NS}:parademon`, `${NS}:parademon`, `${NS}:parademon_brute`, `${NS}:apokoliptian_hound`],
    count: [5, 8],
    reward: [[`${NS}:apokoliptian_ore`, 2, 4], [`${NS}:villain_token`, 2, 4]],
    night: false,
  },
  {
    id: "chitauri_invasion",
    name: "§bChitauri Invasion",
    blurb: "The portal is open.",
    mobs: [`${NS}:chitauri_soldier`, `${NS}:chitauri_gunner`, `${NS}:chitauri_commander`],
    count: [6, 10],
    reward: [[`${NS}:alien_alloy`, 3, 6], [`${NS}:upgrade_core`, 1, 2]],
    night: false,
  },
  {
    id: "villain_ambush",
    name: "§5Villain Ambush",
    blurb: "You were followed.",
    mobs: [`${NS}:joker_thug`, `${NS}:harley_goon`, `${NS}:joker_bomber`, `${NS}:hand_ninja`],
    count: [5, 8],
    reward: [[`${NS}:villain_token`, 2, 5], [`${NS}:hero_token`, 1, 2]],
    night: true,
  },
  {
    id: "lexcorp_raid",
    name: "§aLexCorp Raid",
    blurb: "Corporate security, armed and unfriendly.",
    mobs: [`${NS}:lexcorp_robot`, `${NS}:lexcorp_robot`, `${NS}:lexcorp_enforcer`, `${NS}:kryptonite_thug`],
    count: [4, 7],
    reward: [[`${NS}:upgrade_core`, 2, 4], [`${NS}:kryptonite_crystal`, 1, 2]],
    night: false,
  },
  {
    id: "ultron_swarm",
    name: "§7Ultron Swarm",
    blurb: "There are no strings on them.",
    mobs: [`${NS}:ultron_drone`, `${NS}:ultron_swarmer`, `${NS}:ultron_swarmer`, `${NS}:ultron_sentry`],
    count: [7, 11],
    reward: [[`${NS}:upgrade_core`, 2, 4], [`${NS}:adamantium_ingot`, 1, 2]],
    night: false,
  },
  {
    id: "meteor_crash",
    name: "§dMeteor Crash",
    blurb: "Something rode it down.",
    mobs: [`${NS}:meteor_horror`, `${NS}:symbiote_spawn`],
    count: [3, 5],
    reward: [[`${NS}:cosmic_shard`, 1, 2], [`${NS}:villain_token`, 2, 4]],
    night: true,
    meteor: true,
  },
];

const running = [];
let lastEventTick = 0;

const MAX_CONCURRENT = 2;
const MIN_GAP_TICKS = 2400; // two minutes of quiet between events
const EVENT_TIMEOUT = 12000; // ten minutes

export function tickEvents() {
  // clean up finished events first
  for (let i = running.length - 1; i >= 0; i--) {
    const evt = running[i];
    evt.mobs = evt.mobs.filter((m) => isAlive(m));
    if (evt.mobs.length === 0) {
      payout(evt);
      running.splice(i, 1);
    } else if (system.currentTick > evt.expires) {
      for (const m of evt.mobs) safe(() => m.remove(), "eventCleanup");
      running.splice(i, 1);
      broadcastNear(evt.center, evt.dim, `§7${evt.type.name} §7faded away.`);
    }
  }

  if (running.length >= MAX_CONCURRENT) return;
  if (system.currentTick - lastEventTick < MIN_GAP_TICKS) return;

  const players = world.getAllPlayers();
  if (!players.length) return;
  if (Math.random() > 0.35) return;

  const host = players[Math.floor(Math.random() * players.length)];
  const dim = host.dimension;
  const isNight = nightTime(dim);
  const pool = EVENT_TYPES.filter((t) => !t.night || isNight);
  if (!pool.length) return;
  const type = pool[Math.floor(Math.random() * pool.length)];
  startEvent(type, host);
}

export function startEvent(type, host) {
  const dim = host.dimension;
  const base = host.location;
  const angle = Math.random() * Math.PI * 2;
  const distance = 18 + Math.random() * 10;
  const center = {
    x: base.x + Math.cos(angle) * distance,
    y: base.y,
    z: base.z + Math.sin(angle) * distance,
  };
  const top = safe(() => dim.getTopmostBlock({ x: center.x, z: center.z }), "eventTop");
  if (top) center.y = top.location.y + 1;

  const count = type.count[0] + Math.floor(Math.random() * (type.count[1] - type.count[0] + 1));
  const mobs = [];
  for (let i = 0; i < count; i++) {
    const typeId = type.mobs[Math.floor(Math.random() * type.mobs.length)];
    const at = {
      x: center.x + (Math.random() - 0.5) * 8,
      y: center.y + (type.meteor ? 6 : 1),
      z: center.z + (Math.random() - 0.5) * 8,
    };
    const mob = spawn(dim, typeId, at);
    if (mob) {
      safe(() => mob.addTag(`${NS}_event`), "eventTag");
      mobs.push(mob);
      particle(dim, "umdh:portal_burst", at);
    }
  }
  if (!mobs.length) return;

  if (type.meteor) {
    particleRing(dim, "umdh:explosion_ring", center, 3, 22, 0.5);
    sound(dim, "umdh.explosion", center, 1.6, 0.6);
  }
  sound(dim, "umdh.event.alert", host.location, 1.2, 1);

  running.push({
    type,
    dim,
    center,
    mobs,
    expires: system.currentTick + EVENT_TIMEOUT,
    total: mobs.length,
  });
  lastEventTick = system.currentTick;

  for (const p of world.getAllPlayers()) {
    if (p.dimension.id !== dim.id) continue;
    if (V.dist(p.location, center) > 96) continue;
    title(p, type.name, `§7${type.blurb}`, 5, 40, 12);
    safe(
      () => p.sendMessage(`${type.name} §7- clear it out for salvage. (${mobs.length} hostiles)`),
      "eventMsg"
    );
  }
}

function payout(evt) {
  broadcastNear(evt.center, evt.dim, `${evt.type.name} §aneutralised!`);
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id !== evt.dim.id) continue;
    if (V.dist(p.location, evt.center) > 96) continue;
    const container = safe(() => p.getComponent("minecraft:inventory")?.container, "payoutInv");
    if (!container) continue;
    for (const [itemId, lo, hi] of evt.type.reward) {
      const amount = lo + Math.floor(Math.random() * (hi - lo + 1));
      safe(() => container.addItem(new ItemStack(itemId, amount)), "payoutItem");
    }
    safe(() => p.sendMessage("§6Salvage recovered."), "payoutMsg");
    sound(p.dimension, "umdh.ui.levelup", p.location, 1, 1.2);
  }
}

function broadcastNear(center, dim, message) {
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id !== dim.id) continue;
    if (V.dist(p.location, center) > 96) continue;
    safe(() => p.sendMessage(message), "eventBroadcast");
  }
}

function nightTime(dim) {
  const t = safe(() => dim.getTimeOfDay?.(), "eventTime");
  if (typeof t !== "number") return false;
  return t > 13000 && t < 23000;
}

export function activeEventCount() {
  return running.length;
}
