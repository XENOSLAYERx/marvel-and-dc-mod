/**
 * Combat hooks: damage scaling, defensive passives, projectile impacts and the
 * XP that feeds hero progression.
 *
 * Bedrock only reports damage after it lands, so mitigation is applied by
 * healing the difference back. A re-entrancy guard keeps the extra applyDamage
 * calls from looping through this handler forever.
 */

import { system } from "@minecraft/server";
import {
  NS,
  V,
  addEffect,
  applyEffects,
  heal,
  hurt,
  isAlive,
  knockback,
  particle,
  safe,
  sound,
  velocityOf,
  world,
} from "../core/compat.js";
import { activeHero } from "./suit.js";
import {
  addKinetic,
  getCritWindow,
  getProjectileImmune,
  getReflect,
  getRetaliate,
  takeAmbush,
} from "./abilities.js";
import {
  deflectsProjectile,
  dodges,
  has,
  incomingMultiplier,
  noteCombat,
  outgoingBonus,
  trySecondWind,
} from "./passives.js";
import { damageMult, grantXp, levelOf, damageReduction } from "../core/state.js";
import { ignoresFall } from "./movement.js";

const reentrant = new Set();

function guarded(entity, fn) {
  if (reentrant.has(entity.id)) return;
  reentrant.add(entity.id);
  try {
    fn();
  } finally {
    system.run(() => reentrant.delete(entity.id));
  }
}

export function registerCombat() {
  world.afterEvents.entityHurt.subscribe(onHurt);
  world.afterEvents.entityDie.subscribe(onDie);
  world.afterEvents.projectileHitEntity.subscribe(onProjectileHitEntity);
  world.afterEvents.projectileHitBlock.subscribe(onProjectileHitBlock);
}

/* ------------------------------------------------------------------ */

function onHurt(ev) {
  const victim = ev.hurtEntity;
  const source = ev.damageSource;
  const attacker = source?.damagingEntity;
  const cause = source?.cause ?? "none";
  const amount = ev.damage;
  if (!victim || amount <= 0) return;

  if (attacker && attacker.typeId === "minecraft:player") {
    onPlayerDealtDamage(attacker, victim, amount, cause);
  }
  if (victim.typeId === "minecraft:player") {
    onPlayerTookDamage(victim, attacker, amount, cause);
  }
}

function onPlayerDealtDamage(player, victim, amount, cause) {
  const hero = activeHero(player);
  if (!hero) return;
  noteCombat(player.id);
  grantXp(player, hero.id, Math.min(12, Math.max(1, Math.round(amount * 0.35))));
  if (cause !== "entityAttack" && cause !== "projectile") return;

  const level = levelOf(player, hero.id);
  let bonus = hero.melee * damageMult(level);
  bonus *= outgoingBonus(hero, victim, cause);
  const crit = getCritWindow(player);
  if (crit) bonus *= crit;
  const ambush = takeAmbush(player);
  if (ambush) bonus += ambush;

  if (bonus > 0.5) {
    guarded(victim, () => hurt(victim, bonus, player, "entityAttack"));
  }
  if (has(hero, "hellfire")) safe(() => victim.setOnFire(4, true), "hellfireIgnite");
  if (has(hero, "god_of_thunder") && Math.random() < 0.14) {
    safe(() => player.dimension.spawnEntity("minecraft:lightning_bolt", victim.location), "critBolt");
  }
  if (has(hero, "madness") && Math.random() < 0.25) {
    addEffect(victim, "nausea", 120, 0);
    addEffect(victim, "weakness", 120, 1);
  }
  if (has(hero, "tactician")) addEffect(victim, "glowing", 200, 0);
  if (has(hero, "super_strength") || has(hero, "strength:2") || has(hero, "strength:3")) {
    const away = V.norm(V.sub(victim.location, player.location));
    knockback(victim, away.x, away.z, 0.5, 0.2);
  }
}

function onPlayerTookDamage(player, attacker, amount, cause) {
  const hero = activeHero(player);
  if (!hero) return;
  noteCombat(player.id);
  const level = levelOf(player, hero.id);

  if (cause === "fall" && (ignoresFall(player) || has(hero, "fall_immune"))) {
    guarded(player, () => heal(player, amount));
    return;
  }
  if ((cause === "projectile" || cause === "magic") && getProjectileImmune(player)) {
    guarded(player, () => heal(player, amount));
    return;
  }
  if (cause === "projectile" && deflectsProjectile(hero)) {
    guarded(player, () => heal(player, amount));
    particle(player.dimension, "umdh:impact_burst", player.location);
    sound(player.dimension, "umdh.shield_up", player.location, 0.6, 1.6);
    return;
  }
  if (dodges(hero)) {
    guarded(player, () => heal(player, amount));
    particle(player.dimension, "umdh:speed_trail", player.location);
    return;
  }

  let kept = incomingMultiplier(hero, cause);
  kept *= 1 - damageReduction(level);
  const mitigated = amount * (1 - Math.min(0.85, 1 - kept));
  const refund = amount - mitigated;
  if (refund > 0.1) guarded(player, () => heal(player, refund));

  if (has(hero, "kinetic_absorb")) addKinetic(player, amount);

  const reflect = getReflect(player);
  if (reflect && attacker && isAlive(attacker)) {
    guarded(attacker, () => hurt(attacker, amount * reflect, player, "magic"));
    particle(player.dimension, "umdh:shield_dome", player.location);
  }
  const retaliate = getRetaliate(player);
  if (retaliate && attacker && isAlive(attacker)) {
    guarded(attacker, () => hurt(attacker, retaliate, player, "lightning"));
    particle(player.dimension, "umdh:lightning_aura", attacker.location);
  }
  if (has(hero, "trickster") && Math.random() < 0.22) {
    addEffect(player, "invisibility", 60, 0);
    addEffect(player, "speed", 60, 1);
  }
  if (has(hero, "kb_resist")) {
    system.runTimeout(() => {
      if (!isAlive(player)) return;
      const v = velocityOf(player);
      if (Math.hypot(v.x, v.z) > 0.12) knockback(player, -v.x, -v.z, 0.55, 0);
    }, 1);
  }
  if (trySecondWind(player, hero)) {
    sound(player.dimension, "umdh.ui.levelup", player.location, 1, 0.8);
    particle(player.dimension, "umdh:levelup_ring", player.location);
  }
}

function onDie(ev) {
  const dead = ev.deadEntity;
  const killer = ev.damageSource?.damagingEntity;
  if (!killer || killer.typeId !== "minecraft:player") return;
  const hero = activeHero(killer);
  if (!hero) return;
  grantXp(killer, hero.id, 8);
  if (has(hero, "symbiote") || has(hero, "soul_touched")) heal(killer, 3);
  if (has(hero, "healing_factor")) heal(killer, 1.5);
}

/* ------------------------------------------------------------------ */
/* projectiles                                                         */
/* ------------------------------------------------------------------ */

function projectileData(projectile) {
  return {
    dmg: safe(() => projectile.getDynamicProperty(`${NS}:dmg`), "projDmg"),
    fx: safe(() => projectile.getDynamicProperty(`${NS}:fx`), "projFx"),
    freeze: safe(() => projectile.getDynamicProperty(`${NS}:freeze`), "projFreeze"),
    pierce: safe(() => projectile.getDynamicProperty(`${NS}:pierce`), "projPierce"),
  };
}

function onProjectileHitEntity(ev) {
  const projectile = ev.projectile;
  if (!projectile || !projectile.typeId.startsWith(`${NS}:`)) return;
  const hit = safe(() => ev.getEntityHit?.(), "entityHit");
  const target = hit?.entity;
  if (!target) return;
  const info = projectileData(projectile);
  const shooter = ev.source;
  if (typeof info.dmg === "number") {
    hurt(target, info.dmg, shooter, info.pierce ? "magic" : "projectile");
  }
  if (typeof info.fx === "string") {
    try {
      applyEffects(target, JSON.parse(info.fx));
    } catch (err) {
      /* ignore malformed payloads */
    }
  }
  if (info.freeze) addEffect(target, "slowness", 160, 3);
  particle(projectile.dimension, "umdh:impact_burst", target.location);
  applyProjectileFlavour(projectile, target.location);
}

function onProjectileHitBlock(ev) {
  const projectile = ev.projectile;
  if (!projectile || !projectile.typeId.startsWith(`${NS}:`)) return;
  applyProjectileFlavour(projectile, ev.location);
}

/** Web bolts leave webbing, ice arrows leave a frozen patch, and so on. */
function applyProjectileFlavour(projectile, location) {
  const type = projectile.typeId;
  const dim = projectile.dimension;
  if (type === `${NS}:web_bolt` || type === `${NS}:net_arrow`) {
    stickWeb(dim, location);
  } else if (type === `${NS}:ice_arrow`) {
    for (const e of safe(
      () => dim.getEntities({ location, maxDistance: 2.5, excludeTypes: ["minecraft:item"] }),
      "iceSplash"
    ) ?? []) {
      addEffect(e, "slowness", 180, 3);
    }
    particle(dim, "umdh:frost_cone", location);
  } else if (type === `${NS}:joker_bomb`) {
    for (const e of safe(
      () => dim.getEntities({ location, maxDistance: 4, excludeTypes: ["minecraft:item"] }),
      "gasSplash"
    ) ?? []) {
      addEffect(e, "poison", 180, 1);
      addEffect(e, "nausea", 180, 0);
    }
    particle(dim, "umdh:gas_cloud", location);
  } else if (type === `${NS}:mjolnir_thrown` || type === `${NS}:atlan_trident`) {
    safe(() => dim.spawnEntity("minecraft:lightning_bolt", location), "returnBolt");
  }
}

function stickWeb(dim, location) {
  const base = {
    x: Math.floor(location.x),
    y: Math.floor(location.y),
    z: Math.floor(location.z),
  };
  const block = safe(() => dim.getBlock(base), "webBlock");
  if (!block || block.typeId !== "minecraft:air") return;
  safe(() => block.setType("minecraft:web"), "setWeb");
  system.runTimeout(() => {
    safe(() => {
      const b = dim.getBlock(base);
      if (b && b.typeId === "minecraft:web") b.setType("minecraft:air");
    }, "clearWeb");
  }, 200);
}
