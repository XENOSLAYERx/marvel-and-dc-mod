/**
 * Thin compatibility layer over @minecraft/server.
 *
 * Bedrock changed a handful of signatures between script API 1.x and 2.x
 * (applyKnockback in particular).  Everything the add-on calls that has ever
 * moved goes through here, so a single try/catch keeps the pack running on both
 * without sprinkling defensive code through the gameplay logic.
 */

import { world, system } from "@minecraft/server";

export const NS = "umdh";

/** Never let one bad call take down a whole tick loop. */
export function safe(fn, label) {
  try {
    return fn();
  } catch (err) {
    if (DEBUG) console.warn(`[${NS}] ${label ?? "safe"}: ${err}`);
    return undefined;
  }
}

export const DEBUG = false;

/* ------------------------------------------------------------------ */
/* vectors                                                             */
/* ------------------------------------------------------------------ */

export const V = {
  add: (a, b) => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z }),
  sub: (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }),
  mul: (a, s) => ({ x: a.x * s, y: a.y * s, z: a.z * s }),
  len: (a) => Math.hypot(a.x, a.y, a.z),
  dist: (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z),
  norm: (a) => {
    const l = Math.hypot(a.x, a.y, a.z) || 1;
    return { x: a.x / l, y: a.y / l, z: a.z / l };
  },
  dot: (a, b) => a.x * b.x + a.y * b.y + a.z * b.z,
  up: (a, dy) => ({ x: a.x, y: a.y + dy, z: a.z }),
};

/* ------------------------------------------------------------------ */
/* movement                                                            */
/* ------------------------------------------------------------------ */

let knockbackStyle = 0; // 0 = untested, 1 = 2.x object form, 2 = 1.x scalar form

/**
 * Push an entity. `hx`/`hz` are a direction, `power` its strength, `vy` the
 * vertical component. Works on both API generations.
 */
export function knockback(entity, hx, hz, power, vy) {
  const dx = hx * power;
  const dz = hz * power;
  if (knockbackStyle !== 2) {
    try {
      entity.applyKnockback({ x: dx, z: dz }, vy);
      knockbackStyle = 1;
      return true;
    } catch (err) {
      if (knockbackStyle === 1) return false;
      knockbackStyle = 2;
    }
  }
  try {
    entity.applyKnockback(hx, hz, power, vy);
    return true;
  } catch (err) {
    return false;
  }
}

/** Players reject applyImpulse; everything else prefers it. */
export function impulse(entity, vec) {
  if (entity.typeId === "minecraft:player") {
    return knockback(entity, vec.x, vec.z, 1, vec.y);
  }
  try {
    entity.applyImpulse(vec);
    return true;
  } catch (err) {
    return knockback(entity, vec.x, vec.z, 1, vec.y);
  }
}

export function velocityOf(entity) {
  return safe(() => entity.getVelocity(), "velocity") ?? { x: 0, y: 0, z: 0 };
}

/* ------------------------------------------------------------------ */
/* presentation                                                        */
/* ------------------------------------------------------------------ */

const missingParticles = new Set();

export function particle(dim, id, loc) {
  if (missingParticles.has(id)) return;
  try {
    dim.spawnParticle(id, loc);
  } catch (err) {
    missingParticles.add(id);
  }
}

export function particleRing(dim, id, loc, radius, count = 12, dy = 0.4) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count;
    particle(dim, id, {
      x: loc.x + Math.cos(a) * radius,
      y: loc.y + dy,
      z: loc.z + Math.sin(a) * radius,
    });
  }
}

export function particleLine(dim, id, from, to, step = 1.0) {
  const d = V.sub(to, from);
  const len = V.len(d);
  const n = Math.max(1, Math.floor(len / step));
  const dir = V.mul(d, 1 / n);
  for (let i = 0; i <= n; i++) {
    particle(dim, id, V.add(from, V.mul(dir, i)));
  }
}

const missingSounds = new Set();

export function sound(dim, id, loc, volume = 1, pitch = 1) {
  if (missingSounds.has(id)) return;
  try {
    dim.playSound(id, loc, { volume, pitch });
  } catch (err) {
    missingSounds.add(id);
  }
}

export function actionBar(player, text) {
  safe(() => player.onScreenDisplay.setActionBar(text), "actionBar");
}

export function title(player, text, subtitle, fadeIn = 5, stay = 30, fadeOut = 10) {
  safe(
    () =>
      player.onScreenDisplay.setTitle(text, {
        subtitle,
        fadeInDuration: fadeIn,
        stayDuration: stay,
        fadeOutDuration: fadeOut,
      }),
    "title"
  );
}

/* ------------------------------------------------------------------ */
/* combat                                                              */
/* ------------------------------------------------------------------ */

export function hurt(entity, amount, source, cause = "entityAttack") {
  if (!entity || amount <= 0) return;
  safe(
    () =>
      entity.applyDamage(Math.max(0.5, amount), {
        cause,
        damagingEntity: source,
      }),
    "hurt"
  );
}

export function addEffect(entity, id, duration, amplifier = 0, particles = false) {
  safe(
    () =>
      entity.addEffect(id, Math.max(1, Math.floor(duration)), {
        amplifier: Math.max(0, Math.floor(amplifier)),
        showParticles: particles,
      }),
    `effect:${id}`
  );
}

export function applyEffects(entity, list, particles = false) {
  if (!list) return;
  for (const [id, dur, amp] of list) addEffect(entity, id, dur, amp, particles);
}

export function healthOf(entity) {
  return safe(() => entity.getComponent("minecraft:health"), "health");
}

export function heal(entity, amount) {
  const hp = healthOf(entity);
  if (!hp) return;
  safe(() => hp.setCurrentValue(Math.min(hp.effectiveMax, hp.currentValue + amount)));
}

export function isAlive(entity) {
  try {
    return entity && entity.isValid !== false && !!entity.dimension;
  } catch (err) {
    return false;
  }
}

/** Entities worth hitting: skips items, projectiles, the caster and allies. */
export function targetsAround(dim, loc, radius, caster, opts = {}) {
  const found = safe(
    () =>
      dim.getEntities({
        location: loc,
        maxDistance: radius,
        excludeTypes: ["minecraft:item", "minecraft:xp_orb", "minecraft:arrow"],
      }),
    "targetsAround"
  );
  if (!found) return [];
  const out = [];
  for (const e of found) {
    if (!isAlive(e) || e.id === caster?.id) continue;
    if (e.typeId.startsWith(`${NS}:`) && e.typeId.includes("_bolt")) continue;
    if (hasFamily(e, `${NS}_projectile`)) continue;
    if (!opts.hitPlayers && e.typeId === "minecraft:player") continue;
    if (!opts.hitAllies && hasFamily(e, `${NS}_ally`)) continue;
    out.push(e);
  }
  return out;
}

export function hasFamily(entity, family) {
  try {
    const c = entity.getComponent("minecraft:type_family");
    return c ? c.hasTypeFamily(family) : false;
  } catch (err) {
    return false;
  }
}

/** First entity along the caster's line of sight, or null. */
export function viewTarget(player, maxDistance) {
  const hits = safe(
    () => player.getEntitiesFromViewDirection({ maxDistance }),
    "viewTarget"
  );
  if (!hits) return null;
  for (const h of hits) {
    if (h.entity && h.entity.id !== player.id && isAlive(h.entity)) return h.entity;
  }
  return null;
}

export function viewBlock(player, maxDistance) {
  return (
    safe(
      () =>
        player.getBlockFromViewDirection({
          maxDistance,
          includeLiquidBlocks: false,
          includePassableBlocks: false,
        }),
      "viewBlock"
    ) ?? null
  );
}

export function headLocation(entity) {
  return safe(() => entity.getHeadLocation(), "head") ?? entity.location;
}

export function viewDirection(entity) {
  return safe(() => entity.getViewDirection(), "viewDir") ?? { x: 0, y: 0, z: 1 };
}

export function runCommand(source, cmd) {
  return safe(() => source.runCommand(cmd), `cmd:${cmd}`);
}

export function spawn(dim, typeId, loc) {
  return safe(() => dim.spawnEntity(typeId, loc), `spawn:${typeId}`);
}

export function nowTick() {
  return system.currentTick;
}

export { world, system };
