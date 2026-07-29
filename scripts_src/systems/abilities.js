/**
 * The ability engine.
 *
 * Every power in the add-on is one of the ~34 `kind` handlers below, driven by
 * per-hero parameters from data/heroes.py.  Ultimates use the `composite` kind
 * to chain several handlers with delays, which is what gives each one a shape
 * instead of a single number.
 */

import { system } from "@minecraft/server";
import {
  NS,
  V,
  addEffect,
  applyEffects,
  hasFamily,
  heal,
  headLocation,
  healthOf,
  hurt,
  impulse,
  isAlive,
  knockback,
  particle,
  particleLine,
  particleRing,
  safe,
  sound,
  spawn,
  targetsAround,
  viewBlock,
  viewDirection,
  viewTarget,
} from "../core/compat.js";
import { damageMult } from "../core/state.js";

/* ------------------------------------------------------------------ */
/* shared helpers                                                      */
/* ------------------------------------------------------------------ */

export function makeContext(player, hero, level) {
  return {
    player,
    hero,
    level,
    dim: player.dimension,
    mult: damageMult(level),
    get origin() {
      return headLocation(player);
    },
    get dir() {
      return viewDirection(player);
    },
  };
}

function dmg(ctx, entity, base, cause = "entityAttack") {
  hurt(entity, base * ctx.mult, ctx.player, cause);
}

function ignite(entity, ticks) {
  safe(() => entity.setOnFire(Math.max(1, Math.floor(ticks / 20)), true), "ignite");
}

function fx(ctx, id, loc) {
  if (id) particle(ctx.dim, id, loc);
}

/** Temporary blocks (webs, ice walls, constructs) restore themselves. */
const RESTORE_CAP = 700;
let pendingRestores = 0;

function placeTemp(dim, loc, typeId, durTicks) {
  if (pendingRestores > RESTORE_CAP) return;
  const block = safe(() => dim.getBlock(loc), "getBlock");
  if (!block) return;
  const previous = block.typeId;
  if (previous !== "minecraft:air" && !previous.includes("water")) return;
  if (!safe(() => block.setType(typeId), "setTemp")) return;
  pendingRestores++;
  system.runTimeout(() => {
    pendingRestores--;
    safe(() => {
      const b = dim.getBlock(loc);
      if (b && b.typeId === typeId) b.setType(previous);
    }, "restoreTemp");
  }, durTicks);
}

/** Where the player is aiming, capped at `range`. */
function aimPoint(ctx, range) {
  const hit = viewBlock(ctx.player, range);
  if (hit) {
    const l = hit.block.location;
    return { x: l.x + 0.5, y: l.y + 1, z: l.z + 0.5 };
  }
  const o = ctx.origin;
  const d = ctx.dir;
  return { x: o.x + d.x * range, y: o.y + d.y * range, z: o.z + d.z * range };
}

function summonAlly(ctx, typeId, loc, durTicks) {
  const e = spawn(ctx.dim, typeId, loc);
  if (!e) return null;
  // Villain-family mobs called in as allies (Joker's thugs, for one) keep the
  // player in their target list unless they are flipped onto our side first.
  // Every villain entity ships a `umdh:charm` event for exactly this; the call
  // is a harmless no-op for mobs that are already allies.
  safe(() => e.triggerEvent(`${NS}:charm`), "summonCharm");
  safe(() => e.setDynamicProperty(`${NS}:owner`, ctx.player.id), "owner");
  safe(() => e.addTag(`${NS}_summon`), "tag");
  if (durTicks > 0) {
    system.runTimeout(() => safe(() => e.remove(), "despawnSummon"), durTicks);
  }
  return e;
}

function ringOfPoints(center, radius, count) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count;
    out.push({
      x: center.x + Math.cos(a) * radius,
      y: center.y,
      z: center.z + Math.sin(a) * radius,
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* kinds                                                               */
/* ------------------------------------------------------------------ */

export const KINDS = {
  /* ---- direct damage ------------------------------------------- */

  beam(ctx, p) {
    const origin = ctx.origin;
    const dir = ctx.dir;
    const range = p.range ?? 24;
    const width = p.width ?? 0.8;
    const hitOnce = new Set();
    let hits = 0;
    for (let step = 1; step <= range; step++) {
      const point = V.add(origin, V.mul(dir, step));
      if (step % 2 === 1) fx(ctx, p.particle, point);
      const block = safe(() => ctx.dim.getBlock(point), "beamBlock");
      if (block && block.isSolid && !p.pierce) break;
      for (const e of targetsAround(ctx.dim, point, width + 0.9, ctx.player, {
        hitPlayers: true,
      })) {
        if (hitOnce.has(e.id)) continue;
        hitOnce.add(e.id);
        dmg(ctx, e, p.dmg ?? 8, "entityAttack");
        if (p.ignite) ignite(e, p.ignite);
        if (p.knock) knockback(e, dir.x, dir.z, p.knock, 0.25);
        applyEffects(e, p.effects);
        hits++;
        if (!p.pierce && hits >= 1) return;
      }
    }
    if (p.homing) {
      const t = viewTarget(ctx.player, range);
      if (t && !hitOnce.has(t.id)) dmg(ctx, t, (p.dmg ?? 8) * 0.6);
    }
  },

  cone(ctx, p) {
    const origin = ctx.origin;
    const dir = ctx.dir;
    const range = p.range ?? 6;
    const cos = Math.cos(((p.angle ?? 70) * Math.PI) / 180 / 2);
    for (let i = 1; i <= Math.ceil(range); i += 1) {
      fx(ctx, p.particle, V.add(origin, V.mul(dir, i)));
      if (p.particle && i % 2 === 0) {
        particleRing(ctx.dim, p.particle, V.add(origin, V.mul(dir, i)), i * 0.22, 5, 0);
      }
    }
    for (const e of targetsAround(ctx.dim, origin, range, ctx.player, {
      hitPlayers: true,
    })) {
      const to = V.norm(V.sub(e.location, origin));
      if (V.dot(to, dir) < cos) continue;
      dmg(ctx, e, p.dmg ?? 8);
      if (p.kb) knockback(e, to.x, to.z, p.kb, 0.35);
      if (p.ignite) ignite(e, p.ignite);
      if (p.freeze) addEffect(e, "slowness", 120, 3);
      applyEffects(e, p.effects);
      if (p.bleed) applyBleed(ctx, e, p.bleed);
      if (p.wet) safe(() => e.extinguishFire(true), "wet");
    }
  },

  shock(ctx, p) {
    const loc = ctx.player.location;
    const radius = p.radius ?? 6;
    particleRing(ctx.dim, p.particle, loc, radius * 0.45, 14, 0.5);
    particleRing(ctx.dim, p.particle, loc, radius * 0.8, 20, 0.3);
    let bonus = 0;
    if (p.kinetic) bonus = consumeKinetic(ctx.player);
    for (const e of targetsAround(ctx.dim, loc, radius, ctx.player, {
      hitPlayers: true,
    })) {
      const away = V.norm(V.sub(e.location, loc));
      dmg(ctx, e, (p.dmg ?? 10) + bonus);
      if (p.kb) knockback(e, away.x, away.z, p.kb, p.up ?? 0.5);
      if (p.ignite) ignite(e, p.ignite);
      applyEffects(e, p.effects);
    }
  },

  explode(ctx, p) {
    const point = aimPoint(ctx, p.range ?? 18);
    const radius = p.radius ?? 4;
    particleRing(ctx.dim, p.particle, point, radius * 0.4, 12, 0.3);
    particleRing(ctx.dim, p.particle, point, radius * 0.8, 18, 0.6);
    sound(ctx.dim, "umdh.explosion", point, 1, 1);
    for (const e of targetsAround(ctx.dim, point, radius, ctx.player, {
      hitPlayers: true,
    })) {
      const away = V.norm(V.sub(e.location, point));
      dmg(ctx, e, p.dmg ?? 14, "entityExplosion");
      knockback(e, away.x, away.z, 1.4, 0.6);
      if (p.fire) ignite(e, 100);
    }
  },

  strike(ctx, p) {
    const point = aimPoint(ctx, p.range ?? 28);
    if (p.lightning) {
      safe(() => ctx.dim.spawnEntity("minecraft:lightning_bolt", point), "bolt");
    }
    particleRing(ctx.dim, "umdh:lightning_aura", point, 1.5, 10, 0.2);
    for (const e of targetsAround(ctx.dim, point, p.radius ?? 3, ctx.player, {
      hitPlayers: true,
    })) {
      dmg(ctx, e, p.dmg ?? 14, "lightning");
    }
  },

  storm(ctx, p) {
    const bolts = p.bolts ?? 8;
    const radius = p.radius ?? 12;
    for (let i = 0; i < bolts; i++) {
      system.runTimeout(() => {
        if (!isAlive(ctx.player)) return;
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * radius;
        const base = ctx.player.location;
        const point = { x: base.x + Math.cos(a) * r, y: base.y, z: base.z + Math.sin(a) * r };
        safe(() => ctx.dim.spawnEntity("minecraft:lightning_bolt", point), "stormBolt");
        for (const e of targetsAround(ctx.dim, point, 3.2, ctx.player, {
          hitPlayers: true,
        })) {
          dmg(ctx, e, p.dmg ?? 12, "lightning");
        }
      }, i * (p.interval ?? 8));
    }
  },

  chain(ctx, p) {
    let from = ctx.origin;
    const hitIds = new Set();
    let remaining = p.targets ?? 5;
    const step = () => {
      if (remaining-- <= 0) return;
      const pool = targetsAround(ctx.dim, from, p.range ?? 12, ctx.player, {
        hitPlayers: true,
      }).filter((e) => !hitIds.has(e.id));
      if (!pool.length) return;
      pool.sort((a, b) => V.dist(a.location, from) - V.dist(b.location, from));
      const target = pool[0];
      hitIds.add(target.id);
      particleLine(ctx.dim, p.particle ?? "umdh:lightning_aura", from, target.location, 0.7);
      dmg(ctx, target, p.dmg ?? 9, "lightning");
      from = target.location;
      system.runTimeout(step, 3);
    };
    step();
  },

  drain(ctx, p) {
    const targets = p.aoe
      ? targetsAround(ctx.dim, ctx.player.location, p.range ?? 6, ctx.player, {
          hitPlayers: true,
        })
      : [viewTarget(ctx.player, p.range ?? 4)].filter(Boolean);
    let healed = 0;
    for (const e of targets) {
      const amount = (p.dmg ?? 10) * ctx.mult;
      hurt(e, amount, ctx.player, "magic");
      applyEffects(e, p.effects);
      healed += amount * (p.heal_ratio ?? 0.5);
      particleLine(ctx.dim, "umdh:dark_aura", e.location, ctx.player.location, 0.8);
    }
    if (healed > 0) heal(ctx.player, Math.min(12, healed));
    applyEffects(ctx.player, p.self_effects);
  },

  mark(ctx, p) {
    const target = p.ranged
      ? viewTarget(ctx.player, p.range ?? 16)
      : viewTarget(ctx.player, p.range ?? 4.5);
    if (!target) {
      // still reward a swing: hit whatever is directly in front
      const near = targetsAround(ctx.dim, ctx.origin, p.range ?? 4.5, ctx.player, {
        hitPlayers: true,
      });
      if (!near.length) return;
      near.sort((a, b) => V.dist(a.location, ctx.origin) - V.dist(b.location, ctx.origin));
      return strikeTarget(ctx, near[0], p);
    }
    strikeTarget(ctx, target, p);
  },

  /* ---- movement-flavoured offence ------------------------------ */

  dash(ctx, p) {
    const dir = ctx.dir;
    knockback(ctx.player, dir.x, dir.z, p.power ?? 1.6, p.up ?? 0.4);
    if (p.invuln) addEffect(ctx.player, "resistance", p.invuln, 4);
    const hitIds = new Set();
    let ticks = 0;
    const sweep = () => {
      if (!isAlive(ctx.player) || ticks++ > 10) return;
      const loc = ctx.player.location;
      fx(ctx, p.particle, loc);
      for (const e of targetsAround(ctx.dim, loc, p.radius ?? 2.4, ctx.player, {
        hitPlayers: true,
      })) {
        if (hitIds.has(e.id)) continue;
        hitIds.add(e.id);
        if (p.dmg) dmg(ctx, e, p.dmg);
        applyEffects(e, p.effects);
        if (p.bleed) applyBleed(ctx, e, p.bleed);
        if (!p.pierce) {
          knockback(e, dir.x, dir.z, 0.8, 0.35);
          return;
        }
      }
      system.runTimeout(sweep, 1);
    };
    sweep();
  },

  leap(ctx, p) {
    const dir = ctx.dir;
    knockback(ctx.player, dir.x, dir.z, p.power ?? 1.4, p.up ?? 1.0);
    if (!p.slam) return;
    let ticks = 0;
    const watch = () => {
      if (!isAlive(ctx.player)) return;
      ticks++;
      const grounded = safe(() => ctx.player.isOnGround, "onGround");
      if ((grounded && ticks > 6) || ticks > 90) {
        const loc = ctx.player.location;
        particleRing(ctx.dim, "umdh:impact_burst", loc, (p.radius ?? 4) * 0.6, 16, 0.2);
        sound(ctx.dim, "umdh.impact", loc, 1, 0.9);
        for (const e of targetsAround(ctx.dim, loc, p.radius ?? 4, ctx.player, {
          hitPlayers: true,
        })) {
          const away = V.norm(V.sub(e.location, loc));
          dmg(ctx, e, p.dmg ?? 8);
          knockback(e, away.x, away.z, 1.2, 0.7);
        }
        return;
      }
      system.runTimeout(watch, 1);
    };
    system.runTimeout(watch, 4);
  },

  blitz(ctx, p) {
    // Speedster ultimate: blink between targets landing hit after hit.
    let done = 0;
    const total = p.hits ?? 10;
    const step = () => {
      if (!isAlive(ctx.player) || done++ >= total) return;
      const pool = targetsAround(ctx.dim, ctx.player.location, p.radius ?? 10, ctx.player, {
        hitPlayers: true,
      });
      if (pool.length) {
        const target = pool[Math.floor(Math.random() * pool.length)];
        const behind = V.add(target.location, { x: Math.random() - 0.5, y: 0, z: Math.random() - 0.5 });
        safe(() => ctx.player.teleport(behind, { keepVelocity: false }), "blitzTp");
        particleLine(ctx.dim, p.particle ?? "umdh:speed_trail", ctx.player.location, target.location, 0.5);
        dmg(ctx, target, p.dmg ?? 10);
        sound(ctx.dim, "umdh.speed_punch", target.location, 0.7, 1.6);
      }
      system.runTimeout(step, Math.max(3, Math.floor((p.dur ?? 200) / total)));
    };
    step();
  },

  /* ---- projectiles --------------------------------------------- */

  projectile(ctx, p) {
    const origin = V.add(ctx.origin, V.mul(ctx.dir, 0.8));
    const count = p.count ?? 1;
    for (let i = 0; i < count; i++) {
      const spread = p.spread ?? 0;
      const dir = V.norm({
        x: ctx.dir.x + (Math.random() - 0.5) * spread * 2,
        y: ctx.dir.y + (Math.random() - 0.5) * spread * 2,
        z: ctx.dir.z + (Math.random() - 0.5) * spread * 2,
      });
      const proj = spawn(ctx.dim, p.entity, origin);
      if (!proj) continue;
      tagProjectile(proj, ctx, p);
      const velocity = V.mul(dir, p.speed ?? 2.2);
      const comp = safe(() => proj.getComponent("minecraft:projectile"), "projComp");
      if (comp) safe(() => comp.shoot(velocity), "shoot");
      else impulse(proj, velocity);
    }
  },

  rain(ctx, p) {
    const center = aimPoint(ctx, 24);
    for (let i = 0; i < (p.count ?? 8); i++) {
      system.runTimeout(() => {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * (p.radius ?? 6);
        const from = {
          x: center.x + Math.cos(a) * r,
          y: center.y + (p.height ?? 12),
          z: center.z + Math.sin(a) * r,
        };
        const proj = spawn(ctx.dim, p.entity, from);
        if (!proj) return;
        tagProjectile(proj, ctx, p);
        const comp = safe(() => proj.getComponent("minecraft:projectile"), "projComp");
        if (comp) safe(() => comp.shoot({ x: 0, y: -1.6, z: 0 }), "shoot");
      }, i * 2);
    }
  },

  /* ---- support -------------------------------------------------- */

  buff(ctx, p) {
    applyEffects(ctx.player, p.effects, true);
    fx(ctx, p.particle, ctx.player.location);
    particleRing(ctx.dim, p.particle ?? "umdh:summon_ring", ctx.player.location, 1.4, 12, 0.4);
    if (p.share) {
      for (const e of ctx.dim.getEntities({
        location: ctx.player.location,
        maxDistance: p.radius ?? 12,
      })) {
        if (e.id === ctx.player.id) continue;
        if (e.typeId === "minecraft:player" || hasFamily(e, `${NS}_ally`)) {
          applyEffects(e, p.effects, true);
        }
      }
    }
    if (p.reveal) revealAround(ctx, p.reveal);
    if (p.crit) setCritWindow(ctx.player, p.crit, p.dur ?? 200);
    if (p.retaliate) setRetaliate(ctx.player, p.retaliate, p.dur ?? 200);
  },

  heal(ctx, p) {
    heal(ctx.player, p.hp ?? 8);
    if (p.absorption) addEffect(ctx.player, "absorption", 400, Math.max(0, p.absorption / 4 - 1));
    applyEffects(ctx.player, p.effects, true);
    particleRing(ctx.dim, "umdh:heal_sparkle", ctx.player.location, 1.2, 12, 0.5);
  },

  shield(ctx, p) {
    addEffect(ctx.player, "absorption", p.dur ?? 200, Math.max(0, Math.round(p.absorption / 4) - 1));
    if (p.resist) addEffect(ctx.player, "resistance", p.dur ?? 200, p.resist - 1);
    particleRing(ctx.dim, "umdh:shield_dome", ctx.player.location, 1.6, 16, 0.9);
    if (p.reflect) setReflect(ctx.player, p.reflect, p.dur ?? 200);
    if (p.projectile_immune) setProjectileImmune(ctx.player, p.dur ?? 200);
    if (p.retaliate) setRetaliate(ctx.player, p.retaliate, p.dur ?? 200);
  },

  summon(ctx, p) {
    const base = ctx.player.location;
    const points = ringOfPoints(base, p.radius ?? 3, p.count ?? 3);
    for (const point of points) {
      summonAlly(ctx, p.entity, point, p.dur ?? 600);
      particleRing(ctx.dim, "umdh:summon_ring", point, 0.8, 8, 0.2);
    }
    if (p.fear) KINDS.curse(ctx, { radius: 10, effects: [["weakness", 200, 1]], fear: true });
  },

  clone(ctx, p) {
    const base = ctx.player.location;
    for (const point of ringOfPoints(base, 2.2, p.count ?? 3)) {
      summonAlly(ctx, p.entity, point, p.dur ?? 400);
      particle(ctx.dim, "umdh:portal_burst", point);
    }
  },

  stealth(ctx, p) {
    addEffect(ctx.player, "invisibility", p.dur ?? 160, 0);
    if (p.speed) addEffect(ctx.player, "speed", p.dur ?? 160, p.speed - 1);
    if (p.jump) addEffect(ctx.player, "jump_boost", p.dur ?? 160, p.jump - 1);
    if (p.next_hit_bonus) setAmbush(ctx.player, p.next_hit_bonus, p.dur ?? 160);
    particleRing(ctx.dim, "umdh:portal_burst", ctx.player.location, 1.0, 10, 0.5);
    if (p.blind_radius) {
      for (const e of targetsAround(ctx.dim, ctx.player.location, p.blind_radius, ctx.player, {
        hitPlayers: false,
      })) {
        addEffect(e, "blindness", 120, 0);
      }
    }
  },

  phase(ctx, p) {
    addEffect(ctx.player, "resistance", p.dur ?? 160, 4);
    addEffect(ctx.player, "invisibility", p.dur ?? 160, 0);
    addEffect(ctx.player, "slow_falling", p.dur ?? 160, 0);
    particleRing(ctx.dim, "umdh:martian_aura", ctx.player.location, 1.2, 12, 0.6);
  },

  /* ---- control -------------------------------------------------- */

  trap(ctx, p) {
    const point = aimPoint(ctx, p.range ?? 16);
    const radius = p.radius ?? 2;
    if (p.block) {
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          for (let dy = 0; dy <= 1; dy++) {
            if (dx * dx + dz * dz > radius * radius) continue;
            placeTemp(
              ctx.dim,
              { x: point.x + dx, y: point.y + dy, z: point.z + dz },
              p.block,
              p.dur ?? 160
            );
          }
        }
      }
    }
    for (const e of targetsAround(ctx.dim, point, radius + 1.5, ctx.player, {
      hitPlayers: true,
    })) {
      applyEffects(e, p.effects);
      if (p.vortex) {
        const to = V.norm(V.sub(point, e.location));
        knockback(e, to.x, to.z, 1.2, 0.25);
      }
    }
    particleRing(ctx.dim, "umdh:web_line", point, radius, 14, 0.2);
  },

  wall(ctx, p) {
    const dir = ctx.dir;
    const right = V.norm({ x: -dir.z, y: 0, z: dir.x });
    const base = aimPoint(ctx, p.range ?? 8);
    const half = Math.floor((p.length ?? 6) / 2);
    for (let i = -half; i <= half; i++) {
      for (let h = 0; h < (p.height ?? 3); h++) {
        placeTemp(
          ctx.dim,
          { x: base.x + right.x * i, y: base.y + h, z: base.z + right.z * i },
          p.block ?? "minecraft:green_stained_glass",
          p.dur ?? 240
        );
      }
    }
  },

  pull(ctx, p) {
    const loc = ctx.player.location;
    for (const e of targetsAround(ctx.dim, loc, p.radius ?? 12, ctx.player, {
      hitPlayers: true,
    })) {
      const to = V.norm(V.sub(loc, e.location));
      knockback(e, to.x, to.z, p.power ?? 1.4, 0.35);
      if (p.dmg) dmg(ctx, e, p.dmg);
      if (p.ignite) ignite(e, p.ignite);
      applyEffects(e, p.effects);
      particleLine(ctx.dim, "umdh:kinetic_trail", e.location, loc, 1.0);
    }
  },

  push(ctx, p) {
    const loc = ctx.player.location;
    particleRing(ctx.dim, "umdh:magnetic_ring", loc, 2.0, 16, 0.4);
    for (const e of targetsAround(ctx.dim, loc, p.radius ?? 8, ctx.player, {
      hitPlayers: true,
    })) {
      const away = V.norm(V.sub(e.location, loc));
      knockback(e, away.x, away.z, p.power ?? 2.0, p.up ?? 0.5);
      if (p.dmg) dmg(ctx, e, p.dmg);
    }
  },

  curse(ctx, p) {
    const loc = ctx.player.location;
    particleRing(ctx.dim, p.particle, loc, (p.radius ?? 10) * 0.5, 18, 0.5);
    particleRing(ctx.dim, p.particle, loc, (p.radius ?? 10) * 0.85, 22, 0.9);
    for (const e of targetsAround(ctx.dim, loc, p.radius ?? 10, ctx.player, {
      hitPlayers: true,
    })) {
      applyEffects(e, p.effects);
      if (p.fear) {
        const away = V.norm(V.sub(e.location, loc));
        knockback(e, away.x, away.z, 1.1, 0.3);
        addEffect(e, "slowness", 100, 1);
      }
    }
    applyEffects(ctx.player, p.self_effects, true);
  },

  mind(ctx, p) {
    const loc = ctx.player.location;
    particleRing(ctx.dim, "umdh:psychic_ring", loc, 2.5, 20, 0.6);
    for (const e of targetsAround(ctx.dim, loc, p.radius ?? 12, ctx.player, {
      hitPlayers: false,
    })) {
      if (p.mechanical_only && !hasFamily(e, `${NS}_machine`)) continue;
      // our own villains flip sides outright; vanilla mobs get pacified
      const charmed = safe(() => e.triggerEvent(`${NS}:charm`), "charm");
      if (charmed === undefined) {
        addEffect(e, "weakness", p.dur ?? 400, 3);
        addEffect(e, "slowness", p.dur ?? 400, 2);
      }
      addEffect(e, "glowing", p.dur ?? 400, 0);
    }
  },

  /* ---- utility -------------------------------------------------- */

  blink(ctx, p) {
    const target = aimPoint(ctx, p.range ?? 32);
    const dest = { x: target.x, y: target.y, z: target.z };
    particleRing(ctx.dim, "umdh:portal_burst", ctx.player.location, 1.0, 12, 0.6);
    safe(() => ctx.player.teleport(dest, { keepVelocity: false }), "blink");
    particleRing(ctx.dim, "umdh:portal_burst", dest, 1.0, 12, 0.6);
  },

  swap(ctx, p) {
    const target = viewTarget(ctx.player, p.range ?? 20);
    if (!target) return;
    const mine = ctx.player.location;
    const theirs = target.location;
    particleRing(ctx.dim, "umdh:portal_burst", mine, 1.0, 10, 0.5);
    safe(() => ctx.player.teleport(theirs, { keepVelocity: false }), "swapA");
    safe(() => target.teleport(mine, { keepVelocity: false }), "swapB");
    if (p.dmg) dmg(ctx, target, p.dmg);
  },

  aura(ctx, p) {
    applyEffects(ctx.player, p.effects, true);
    const totalTicks = p.dur ?? 200;
    const period = p.tick ?? 10;
    let elapsed = 0;
    const pulse = () => {
      if (!isAlive(ctx.player) || elapsed >= totalTicks) return;
      elapsed += period;
      const loc = ctx.player.location;
      particleRing(ctx.dim, p.particle, loc, (p.radius ?? 5) * 0.6, 10, 0.4);
      let drained = 0;
      for (const e of targetsAround(ctx.dim, loc, p.radius ?? 5, ctx.player, {
        hitPlayers: true,
      })) {
        const amount = (p.dps ?? 5) * ctx.mult * (period / 20);
        hurt(e, amount, ctx.player, "magic");
        if (p.ignite) ignite(e, p.ignite);
        applyEffects(e, p.enemy_effects);
        drained += amount;
      }
      if (p.lifesteal && drained > 0) heal(ctx.player, Math.min(6, drained * p.lifesteal));
      if (p.heal_self) heal(ctx.player, p.heal_self);
      system.runTimeout(pulse, period);
    };
    pulse();
  },

  composite(ctx, p) {
    for (const stepDef of p.steps ?? []) {
      const run = () => {
        if (!isAlive(ctx.player)) return;
        const handler = KINDS[stepDef.kind];
        if (handler) safe(() => handler(ctx, stepDef.p ?? {}), `composite:${stepDef.kind}`);
      };
      if (stepDef.delay > 0) system.runTimeout(run, stepDef.delay);
      else run();
    }
  },
};

/* ------------------------------------------------------------------ */
/* single-target strike, shared by mark and melee passives             */
/* ------------------------------------------------------------------ */

function strikeTarget(ctx, target, p) {
  const hits = p.hits ?? 1;
  let base = p.dmg ?? 12;
  if (p.undead_bonus && hasFamily(target, "undead")) base += p.undead_bonus;
  if (p.moon_bonus && isNight(ctx)) base += p.moon_bonus;
  if (p.execute) {
    const hp = healthOf(target);
    if (hp && hp.currentValue / hp.effectiveMax < p.execute) base *= 2.2;
  }
  const per = base / hits;
  for (let i = 0; i < hits; i++) {
    system.runTimeout(() => {
      if (!isAlive(target)) return;
      hurt(target, per * ctx.mult, ctx.player, p.armor_pierce ? "magic" : "entityAttack");
      particle(ctx.dim, "umdh:impact_burst", target.location);
    }, i * 3);
  }
  if (p.stun) {
    addEffect(target, "slowness", p.stun, 5);
    addEffect(target, "weakness", p.stun, 3);
  }
  applyEffects(target, p.effects);
  if (p.bleed) applyBleed(ctx, target, p.bleed);
  sound(ctx.dim, "umdh.impact", target.location, 0.8, 1.2);
}

function applyBleed(ctx, target, ticks) {
  let left = Math.floor(ticks / 20);
  const tick = () => {
    if (left-- <= 0 || !isAlive(target)) return;
    hurt(target, 1.5, ctx.player, "magic");
    particle(ctx.dim, "umdh:carnage_slash", target.location);
    system.runTimeout(tick, 20);
  };
  system.runTimeout(tick, 20);
}

function isNight(ctx) {
  const t = safe(() => ctx.dim.getTimeOfDay?.(), "time");
  if (typeof t === "number") return t > 13000 && t < 23000;
  return false;
}

function revealAround(ctx, radius) {
  for (const e of ctx.dim.getEntities({ location: ctx.player.location, maxDistance: radius })) {
    if (e.id === ctx.player.id) continue;
    addEffect(e, "glowing", 300, 0);
  }
}

function tagProjectile(proj, ctx, p) {
  safe(() => proj.setDynamicProperty(`${NS}:owner`, ctx.player.id), "projOwner");
  safe(() => proj.setDynamicProperty(`${NS}:dmg`, (p.dmg ?? 6) * ctx.mult), "projDmg");
  if (p.effects) {
    safe(() => proj.setDynamicProperty(`${NS}:fx`, JSON.stringify(p.effects)), "projFx");
  }
  if (p.freeze) safe(() => proj.setDynamicProperty(`${NS}:freeze`, 1), "projFreeze");
  if (p.armor_pierce) safe(() => proj.setDynamicProperty(`${NS}:pierce`, 1), "projPierce");
  system.runTimeout(() => safe(() => proj.remove(), "projExpire"), 200);
}

/* ------------------------------------------------------------------ */
/* transient combat states (reflect, crit windows, kinetic charge, ...) */
/* ------------------------------------------------------------------ */

const reflect = new Map();
const projImmune = new Map();
const critWindow = new Map();
const ambush = new Map();
const retaliate = new Map();
const kinetic = new Map();

function stamp(map, playerId, value, ticks) {
  map.set(playerId, { value, until: system.currentTick + ticks });
}

function peek(map, playerId) {
  const entry = map.get(playerId);
  if (!entry) return 0;
  if (entry.until < system.currentTick) {
    map.delete(playerId);
    return 0;
  }
  return entry.value;
}

export function setReflect(player, value, ticks) {
  stamp(reflect, player.id, value, ticks);
}
export function getReflect(player) {
  return peek(reflect, player.id);
}
export function setProjectileImmune(player, ticks) {
  stamp(projImmune, player.id, 1, ticks);
}
export function getProjectileImmune(player) {
  return peek(projImmune, player.id);
}
export function setCritWindow(player, value, ticks) {
  stamp(critWindow, player.id, value, ticks);
}
export function getCritWindow(player) {
  return peek(critWindow, player.id);
}
export function setAmbush(player, value, ticks) {
  stamp(ambush, player.id, value, ticks);
}
export function takeAmbush(player) {
  const v = peek(ambush, player.id);
  if (v) ambush.delete(player.id);
  return v;
}
export function setRetaliate(player, value, ticks) {
  stamp(retaliate, player.id, value, ticks);
}
export function getRetaliate(player) {
  return peek(retaliate, player.id);
}

/** Black Panther stores incoming damage and spends it on Kinetic Release. */
export function addKinetic(player, amount) {
  const current = kinetic.get(player.id) ?? 0;
  kinetic.set(player.id, Math.min(40, current + amount));
}
export function consumeKinetic(player) {
  const v = kinetic.get(player.id) ?? 0;
  kinetic.set(player.id, 0);
  return v;
}
export function peekKinetic(player) {
  return kinetic.get(player.id) ?? 0;
}

export function dropCombatState(playerId) {
  reflect.delete(playerId);
  projImmune.delete(playerId);
  critWindow.delete(playerId);
  ambush.delete(playerId);
  retaliate.delete(playerId);
  kinetic.delete(playerId);
}

export function runAbility(ctx, ability) {
  const handler = KINDS[ability.kind];
  if (!handler) return false;
  safe(() => handler(ctx, ability.p ?? {}), `ability:${ability.id}`);
  return true;
}
