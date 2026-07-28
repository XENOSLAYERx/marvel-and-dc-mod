/**
 * Boss fights: phase transitions, telegraphed special attacks and rewards.
 *
 * Bosses are tracked by entity reference in a small registry rather than by
 * scanning the world every tick, so a fight costs almost nothing until it
 * actually starts.
 */

import { system } from "@minecraft/server";
import {
  NS,
  V,
  addEffect,
  applyEffects,
  hasFamily,
  healthOf,
  hurt,
  isAlive,
  knockback,
  particle,
  particleLine,
  particleRing,
  safe,
  sound,
  spawn,
  world,
} from "../core/compat.js";
import { BOSS_DATA } from "../data/heroes_data.js";

/** entityId -> { id, entity, phase, nextAttack } */
const activeBosses = new Map();

export function registerBosses() {
  world.afterEvents.entitySpawn.subscribe((ev) => {
    const e = ev.entity;
    if (!e) return;
    const key = e.typeId.startsWith(`${NS}:`) ? e.typeId.slice(NS.length + 1) : null;
    if (!key || !BOSS_DATA[key]) return;
    track(e, key);
  });

  world.afterEvents.entityDie.subscribe((ev) => {
    const dead = ev.deadEntity;
    if (!dead || !activeBosses.has(dead.id)) return;
    const record = activeBosses.get(dead.id);
    activeBosses.delete(dead.id);
    announce(dead.dimension, dead.location, `§6${record.data.title} §rhas fallen!`);
    sound(dead.dimension, "umdh.boss.death", dead.location, 1.2, 1);
    particleRing(dead.dimension, "umdh:boss_spawn", dead.location, 3, 26, 1);
  });
}

export function track(entity, key) {
  const data = BOSS_DATA[key];
  if (!data) return;
  activeBosses.set(entity.id, {
    key,
    data,
    entity,
    phase: -1,
    nextAttack: system.currentTick + 40,
  });
  announce(entity.dimension, entity.location, `§4§l${data.title} §r§4has arrived!`);
  sound(entity.dimension, "umdh.boss.spawn", entity.location, 1.4, 0.8);
  particleRing(entity.dimension, "umdh:boss_spawn", entity.location, 4, 30, 1.2);
}

export function bossCount() {
  return activeBosses.size;
}

function announce(dim, loc, message) {
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id !== dim.id) continue;
    if (V.dist(p.location, loc) > 90) continue;
    safe(() => p.sendMessage(message), "bossMsg");
  }
}

/** Called every 10 ticks from the main loop. */
export function tickBosses() {
  for (const [id, record] of [...activeBosses]) {
    const boss = record.entity;
    if (!isAlive(boss)) {
      activeBosses.delete(id);
      continue;
    }
    const hp = healthOf(boss);
    if (!hp) continue;
    const fraction = hp.currentValue / hp.effectiveMax;

    // phase transitions
    const phases = record.data.phases;
    let index = 0;
    for (let i = 0; i < phases.length; i++) {
      if (fraction <= phases[i].at) index = i;
    }
    if (index !== record.phase) {
      record.phase = index;
      const phase = phases[index];
      announce(boss.dimension, boss.location, phase.msg);
      sound(boss.dimension, "umdh.boss.phase", boss.location, 1.2, 1);
      particleRing(boss.dimension, "umdh:boss_spawn", boss.location, 3, 22, 1);
      if (phase.buff) addEffect(boss, phase.buff[0], 100000, phase.buff[1] - 1);
      if (index > 0) safe(() => boss.triggerEvent(`${NS}:enrage`), "enrage");
    }

    const phase = phases[record.phase] ?? phases[0];
    if (system.currentTick < record.nextAttack) continue;
    record.nextAttack = system.currentTick + (phase.interval ?? 50);

    const target = nearestPlayer(boss, 48);
    if (!target) continue;
    const attacks = phase.attacks ?? [];
    const attack = attacks[Math.floor(Math.random() * attacks.length)];
    runBossAttack(boss, record, target, attack);
  }
}

function nearestPlayer(boss, radius) {
  let best = null;
  let bestDist = radius;
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id !== boss.dimension.id) continue;
    const d = V.dist(p.location, boss.location);
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}

function victimsAround(boss, loc, radius) {
  const out = [];
  for (const p of world.getAllPlayers()) {
    if (p.dimension.id !== boss.dimension.id) continue;
    if (V.dist(p.location, loc) <= radius) out.push(p);
  }
  const others = safe(
    () =>
      boss.dimension.getEntities({
        location: loc,
        maxDistance: radius,
        excludeTypes: ["minecraft:item", "minecraft:xp_orb"],
      }),
    "bossVictims"
  );
  for (const e of others ?? []) {
    if (e.id === boss.id) continue;
    if (hasFamily(e, `${NS}_ally`)) out.push(e);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* attacks                                                             */
/* ------------------------------------------------------------------ */

function runBossAttack(boss, record, target, attack) {
  const dim = boss.dimension;
  const dmg = record.data.dmg;
  const loc = boss.location;

  switch (attack) {
    case "smash": {
      particleRing(dim, "umdh:impact_burst", loc, 3, 18, 0.3);
      sound(dim, "umdh.impact", loc, 1.3, 0.7);
      for (const v of victimsAround(boss, loc, 7)) {
        const away = V.norm(V.sub(v.location, loc));
        hurt(v, dmg * 1.1, boss);
        knockback(v, away.x, away.z, 2.0, 0.8);
      }
      break;
    }
    case "shock": {
      particleRing(dim, "umdh:shockwave", loc, 5, 24, 0.4);
      sound(dim, "umdh.sonic_clap", loc, 1.2, 0.8);
      for (const v of victimsAround(boss, loc, 11)) {
        const away = V.norm(V.sub(v.location, loc));
        hurt(v, dmg * 0.8, boss);
        knockback(v, away.x, away.z, 1.6, 0.5);
        addEffect(v, "slowness", 80, 1);
      }
      break;
    }
    case "charge": {
      const to = V.norm(V.sub(target.location, loc));
      knockback(boss, to.x, to.z, 2.6, 0.35);
      sound(dim, "umdh.beast_charge", loc, 1.2, 0.7);
      system.runTimeout(() => {
        if (!isAlive(boss)) return;
        for (const v of victimsAround(boss, boss.location, 4)) {
          hurt(v, dmg * 1.3, boss);
          const away = V.norm(V.sub(v.location, boss.location));
          knockback(v, away.x, away.z, 1.8, 0.6);
        }
      }, 10);
      break;
    }
    case "beam":
    case "omega": {
      const from = { x: loc.x, y: loc.y + 2, z: loc.z };
      const to = { x: target.location.x, y: target.location.y + 1, z: target.location.z };
      const id = attack === "omega" ? "umdh:omega_beam" : "umdh:martian_beam";
      particleLine(dim, id, from, to, 0.8);
      sound(dim, attack === "omega" ? "umdh.omega_beam" : "umdh.heat_vision", loc, 1.2, 0.9);
      hurt(target, dmg * (attack === "omega" ? 1.5 : 1.1), boss, "magic");
      if (attack === "omega") addEffect(target, "wither", 100, 1);
      break;
    }
    case "missiles": {
      for (let i = 0; i < 4; i++) {
        system.runTimeout(() => fireAt(boss, target, `${NS}:micro_missile`, 1.9), i * 5);
      }
      break;
    }
    case "daggers": {
      for (let i = 0; i < 3; i++) {
        system.runTimeout(() => fireAt(boss, target, `${NS}:asgard_dagger`, 2.6), i * 4);
      }
      break;
    }
    case "throw": {
      fireAt(boss, target, `${NS}:boulder`, 1.7);
      break;
    }
    case "spikes": {
      sound(dim, "umdh.symbiote", loc, 1.2, 0.7);
      for (let i = 0; i < 6; i++) {
        system.runTimeout(() => fireAt(boss, target, `${NS}:carnage_spike`, 2.4, 0.35), i * 3);
      }
      break;
    }
    case "blades": {
      const to = V.norm(V.sub(target.location, loc));
      particleLine(dim, "umdh:slash", loc, target.location, 0.6);
      sound(dim, "umdh.slash", loc, 1.2, 0.8);
      for (const v of victimsAround(boss, loc, 6)) {
        hurt(v, dmg * 1.2, boss);
        knockback(v, to.x, to.z, 1.1, 0.35);
      }
      break;
    }
    case "blink": {
      const behind = V.add(target.location, {
        x: (Math.random() - 0.5) * 4,
        y: 0,
        z: (Math.random() - 0.5) * 4,
      });
      particleRing(dim, "umdh:portal_burst", loc, 1.5, 12, 0.6);
      safe(() => boss.teleport(behind), "bossBlink");
      particleRing(dim, "umdh:portal_burst", behind, 1.5, 12, 0.6);
      sound(dim, "umdh.boom_tube", behind, 1.1, 0.9);
      break;
    }
    case "curse": {
      particleRing(dim, "umdh:dark_ring", loc, 6, 26, 0.6);
      for (const v of victimsAround(boss, loc, 14)) {
        applyEffects(v, [
          ["wither", 120, 1],
          ["weakness", 200, 1],
          ["slowness", 200, 1],
        ]);
      }
      break;
    }
    case "time_slow": {
      particleRing(dim, "umdh:time_ring", loc, 7, 26, 0.5);
      sound(dim, "umdh.time", loc, 1.1, 0.7);
      for (const v of victimsAround(boss, loc, 16)) {
        applyEffects(v, [
          ["slowness", 200, 3],
          ["mining_fatigue", 200, 2],
        ]);
      }
      break;
    }
    case "blitz": {
      let hits = 0;
      const step = () => {
        if (!isAlive(boss) || hits++ >= 6) return;
        const t = nearestPlayer(boss, 40) ?? target;
        const spot = V.add(t.location, { x: Math.random() * 2 - 1, y: 0, z: Math.random() * 2 - 1 });
        safe(() => boss.teleport(spot), "blitzTp");
        particleLine(dim, "umdh:negative_trail", spot, t.location, 0.5);
        hurt(t, dmg * 0.6, boss);
        system.runTimeout(step, 6);
      };
      step();
      break;
    }
    case "meteor": {
      const center = target.location;
      for (let i = 0; i < 8; i++) {
        system.runTimeout(() => {
          const at = {
            x: center.x + (Math.random() - 0.5) * 12,
            y: center.y + 14,
            z: center.z + (Math.random() - 0.5) * 12,
          };
          const proj = spawn(dim, `${NS}:boulder`, at);
          if (proj) {
            const comp = safe(() => proj.getComponent("minecraft:projectile"), "meteorComp");
            if (comp) safe(() => comp.shoot({ x: 0, y: -1.8, z: 0 }), "meteorShoot");
          }
        }, i * 6);
      }
      sound(dim, "umdh.cosmic", loc, 1.3, 0.8);
      break;
    }
    case "snap": {
      // a wide, slow, heavily telegraphed nuke
      announce(dim, loc, "§5The air goes still...");
      particleRing(dim, "umdh:omega_ring", loc, 8, 30, 0.4);
      system.runTimeout(() => {
        if (!isAlive(boss)) return;
        particleRing(dim, "umdh:omega_ring", boss.location, 12, 40, 1.2);
        sound(dim, "umdh.ultimate", boss.location, 1.6, 0.7);
        for (const v of victimsAround(boss, boss.location, 18)) {
          hurt(v, dmg * 1.8, boss, "magic");
          applyEffects(v, [
            ["weakness", 300, 2],
            ["slowness", 300, 2],
          ]);
        }
      }, 50);
      break;
    }
    default: {
      if (attack.startsWith("summon_")) {
        const kind = attack.slice("summon_".length);
        const map = {
          outriders: `${NS}:outrider`,
          drones: `${NS}:ultron_drone`,
          parademons: `${NS}:parademon`,
          illusions: `${NS}:loki_illusion`,
          wraiths: `${NS}:soul_wraith`,
          soldiers: `${NS}:chitauri_soldier`,
        };
        const typeId = map[kind];
        if (!typeId) break;
        sound(dim, "umdh.boom_tube", loc, 1.2, 1);
        for (let i = 0; i < 4; i++) {
          const a = (Math.PI * 2 * i) / 4;
          const at = { x: loc.x + Math.cos(a) * 3, y: loc.y, z: loc.z + Math.sin(a) * 3 };
          const minion = spawn(dim, typeId, at);
          if (minion) {
            particle(dim, "umdh:portal_burst", at);
            system.runTimeout(() => safe(() => minion.remove(), "minionExpire"), 3600);
          }
        }
      }
      break;
    }
  }
}

function fireAt(boss, target, typeId, speed, spread = 0.08) {
  const from = { x: boss.location.x, y: boss.location.y + 2, z: boss.location.z };
  const to = { x: target.location.x, y: target.location.y + 1, z: target.location.z };
  const dir = V.norm(V.sub(to, from));
  const proj = spawn(boss.dimension, typeId, from);
  if (!proj) return;
  safe(() => proj.setDynamicProperty(`${NS}:dmg`, 7), "bossProjDmg");
  const jitter = {
    x: dir.x + (Math.random() - 0.5) * spread,
    y: dir.y + (Math.random() - 0.5) * spread,
    z: dir.z + (Math.random() - 0.5) * spread,
  };
  const comp = safe(() => proj.getComponent("minecraft:projectile"), "bossProjComp");
  if (comp) safe(() => comp.shoot(V.mul(V.norm(jitter), speed)), "bossShoot");
  system.runTimeout(() => safe(() => proj.remove(), "bossProjExpire"), 160);
}
