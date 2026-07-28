/**
 * Ultimate Marvel & DC Heroes - runtime entry point.
 *
 * Loop budget (everything is per-player and bails out early when no suit is
 * worn, so an ordinary survival world pays almost nothing for the add-on):
 *   1 tick   movement toggles
 *   5 ticks  suit sync + skill bar + HUD
 *  10 ticks  boss phases
 *  20 ticks  passives, energy regen
 * 300 ticks  save flush
 * 400 ticks  world events
 */

import { system, world } from "@minecraft/server";
import {
  NS,
  actionBar,
  particleRing,
  safe,
  sound,
  spawn,
  title,
} from "./core/compat.js";
import { BOSS_DATA, WEAPONS } from "./data/heroes_data.js";
import {
  addEnergy,
  cooldownMult,
  costMult,
  flushAll,
  forget,
  grantXp,
  heroEntry,
  levelOf,
  load,
  markDirty,
  regenRate,
  bonusHealth,
} from "./core/state.js";
import { makeContext, dropCombatState, runAbility } from "./systems/abilities.js";
import { registerCombat } from "./systems/combat.js";
import { tickEvents } from "./systems/events.js";
import { renderHud, showLevelUp } from "./systems/hud.js";
import { clearMovement, tickMovement, useMovement } from "./systems/movement.js";
import { applyPassives, dropPassiveState } from "./systems/passives.js";
import { registerBosses, tickBosses, track } from "./systems/bosses.js";
import {
  activeHero,
  dropSuitState,
  guardDroppedSkillItems,
  parseSkillItem,
  purgeSkillItems,
  syncSuit,
} from "./systems/suit.js";
import { openCodex } from "./systems/ui.js";

const SLOT_COOLDOWN = [
  "umdh_slot1",
  "umdh_slot2",
  "umdh_slot3",
  "umdh_slot4",
  "umdh_slot5",
  "umdh_slot6",
];
const WEAPON_COOLDOWN = "umdh_weapon";

/* ------------------------------------------------------------------ */
/* input                                                               */
/* ------------------------------------------------------------------ */

const lastUse = new Map(); // playerId -> { typeId, tick }

/** `selectedSlot` became `selectedSlotIndex` in script API 2.x. */
function selectedSlot(player) {
  const modern = safe(() => player.selectedSlotIndex, "slotIndex");
  if (typeof modern === "number") return modern;
  return safe(() => player.selectedSlot, "slot") ?? 0;
}

function debounce(player, typeId, window = 5) {
  const prev = lastUse.get(player.id);
  const now = system.currentTick;
  if (prev && prev.typeId === typeId && now - prev.tick < window) return false;
  lastUse.set(player.id, { typeId, tick: now });
  return true;
}

function handleUse(player, itemStack) {
  if (!player || !itemStack) return;
  const typeId = itemStack.typeId;
  if (!typeId.startsWith(`${NS}:`)) return;

  if (typeId === `${NS}:hero_codex`) {
    if (debounce(player, typeId, 10)) openCodex(player);
    return;
  }
  const skill = parseSkillItem(typeId);
  if (skill) {
    if (debounce(player, typeId)) useSkill(player, skill);
    return;
  }
  const weapon = WEAPONS[typeId.slice(NS.length + 1)];
  if (weapon) {
    if (debounce(player, typeId)) useWeapon(player, weapon);
    return;
  }
  const bossKey = Object.keys(BOSS_DATA).find(
    (k) => BOSS_DATA[k].spawnItem === typeId
  );
  if (bossKey && debounce(player, typeId, 40)) summonBoss(player, bossKey, itemStack);
}

function useSkill(player, skill) {
  const hero = activeHero(player);
  if (!hero || hero.id !== skill.heroId) {
    actionBar(player, "§cThat suit is not equipped.");
    return;
  }
  const ability = hero.abilities.find((a) => a.slot === skill.slot);
  if (!ability) return;

  const category = SLOT_COOLDOWN[skill.slot - 1];
  const remaining = safe(() => player.getItemCooldown(category), "cooldown") ?? 0;
  if (remaining > 0) {
    actionBar(player, `§7${ability.name} §8· §c${(remaining / 20).toFixed(1)}s`);
    sound(player.dimension, "umdh.ui.cooldown", player.location, 0.4, 0.8);
    return;
  }

  const data = load(player);
  const level = heroEntry(data, hero.id).l;
  const cost = Math.round(ability.cost * costMult(level));
  const ctx = makeContext(player, hero, level);

  // movement toggles are free; everything else pays up front
  if (ability.slot === 6) {
    const toggled = useMovement(ctx, ability);
    startCooldown(player, category, ability, level);
    grantXp(player, hero.id, 1);
    if (!toggled) sound(player.dimension, ability.sfx, player.location, 0.9, 1);
    return;
  }

  if (data.e < cost) {
    actionBar(player, `§cNot enough energy §8(${Math.floor(data.e)}/${cost})`);
    sound(player.dimension, "umdh.ui.no_energy", player.location, 0.6, 0.8);
    return;
  }
  data.e -= cost;
  markDirty(player);

  runAbility(ctx, ability);
  startCooldown(player, category, ability, level);
  sound(player.dimension, ability.sfx, player.location, 1, 1);
  if (ability.slot === 5) {
    sound(player.dimension, "umdh.ultimate.l2", player.location, 0.9, 0.9);
    particleRing(player.dimension, "umdh:levelup_ring", player.location, 2, 20, 0.6);
  }
  const gained = grantXp(player, hero.id, 3 + Math.round(ability.cost / 6));
  if (gained > 0) onLevelUp(player, hero);
}

function startCooldown(player, category, ability, level) {
  const ticks = Math.max(4, Math.round(ability.cd * cooldownMult(level)));
  safe(() => player.startItemCooldown(category, ticks), "startCooldown");
}

function useWeapon(player, weapon) {
  const remaining = safe(() => player.getItemCooldown(WEAPON_COOLDOWN), "wCooldown") ?? 0;
  if (remaining > 0) return;
  const hero = activeHero(player);
  const matched = hero && weapon.owner === hero.id;
  const level = hero ? levelOf(player, hero.id) : 1;
  const ctx = makeContext(player, hero ?? FALLBACK_HERO, level);
  if (matched) ctx.mult *= 1.3;
  runAbility(ctx, weapon.ability);
  sound(player.dimension, weapon.ability.sfx, player.location, 1, 1);
  safe(
    () => player.startItemCooldown(WEAPON_COOLDOWN, Math.max(6, weapon.ability.cd)),
    "weaponCooldown"
  );
  if (hero) grantXp(player, hero.id, 2);
}

/** Used when a weapon is swung without a matching suit. */
const FALLBACK_HERO = {
  id: "__none__",
  name: "Unpowered",
  nameColored: "§7Unpowered",
  lore: "",
  tier: 1,
  energy: 0,
  regen: 0,
  melee: 0,
  passives: [],
  abilities: [],
};

function summonBoss(player, bossKey, itemStack) {
  const data = BOSS_DATA[bossKey];
  const dir = safe(() => player.getViewDirection(), "bossDir") ?? { x: 0, y: 0, z: 1 };
  const at = {
    x: player.location.x + dir.x * 6,
    y: player.location.y + 1,
    z: player.location.z + dir.z * 6,
  };
  const boss = spawn(player.dimension, `${NS}:${bossKey}`, at);
  if (!boss) {
    actionBar(player, "§cNot enough room to open the way.");
    return;
  }
  track(boss, bossKey);
  const container = safe(() => player.getComponent("minecraft:inventory")?.container, "inv");
  if (container) {
    const selected = selectedSlot(player);
    const held = safe(() => container.getItem(selected), "held");
    if (held && held.typeId === itemStack.typeId) {
      if (held.amount > 1) {
        held.amount -= 1;
        safe(() => container.setItem(selected, held), "consumeCatalyst");
      } else {
        safe(() => container.setItem(selected, undefined), "consumeCatalyst");
      }
    }
  }
  title(player, "§4§lBOSS", `§c${data.title}`, 5, 40, 12);
}

function onLevelUp(player, hero) {
  const level = levelOf(player, hero.id);
  showLevelUp(player, hero, level);
  sound(player.dimension, "umdh.ui.levelup", player.location, 1, 1);
  particleRing(player.dimension, "umdh:levelup_ring", player.location, 1.6, 18, 0.6);
}

/* ------------------------------------------------------------------ */
/* loops                                                               */
/* ------------------------------------------------------------------ */

function fastTick() {
  for (const player of world.getAllPlayers()) {
    const hero = activeHero(player);
    if (!hero) continue;
    const data = load(player);
    const spent = tickMovement(player, hero, data.e);
    if (spent > 0) {
      data.e = Math.max(0, data.e - spent);
      markDirty(player);
    }
  }
}

function suitTick() {
  for (const player of world.getAllPlayers()) {
    safe(() => syncSuit(player), "syncSuit");
  }
}

function hudTick() {
  for (const player of world.getAllPlayers()) {
    const hero = activeHero(player);
    if (hero) safe(() => renderHud(player, hero), "hud");
  }
}

function secondTick() {
  for (const player of world.getAllPlayers()) {
    const hero = activeHero(player);
    if (!hero) continue;
    const data = load(player);
    const entry = heroEntry(data, hero.id);
    safe(() => applyPassives(player, hero, entry.l), "passives");
    addEnergy(player, hero, regenRate(hero, entry.l));
    const boost = bonusHealth(entry.l);
    if (boost > 0) safe(() => player.addEffect("health_boost", 120, {
      amplifier: boost - 1,
      showParticles: false,
    }), "healthBoost");
  }
}

function saveTick() {
  flushAll(world.getAllPlayers());
}

/* ------------------------------------------------------------------ */
/* bootstrap                                                           */
/* ------------------------------------------------------------------ */

function boot() {
  registerCombat();
  registerBosses();
  guardDroppedSkillItems();

  world.afterEvents.itemUse.subscribe((ev) => {
    safe(() => handleUse(ev.source, ev.itemStack), "itemUse");
  });
  // Tapping a mob with a power selected fires it too -- on a phone that is the
  // most natural gesture, and the cooldown check keeps it from double-firing.
  world.afterEvents.entityHitEntity.subscribe((ev) => {
    const player = ev.damagingEntity;
    if (!player || player.typeId !== "minecraft:player") return;
    const held = safe(() => {
      const inv = player.getComponent("minecraft:inventory");
      return inv?.container.getItem(selectedSlot(player));
    }, "heldOnHit");
    if (held && parseSkillItem(held.typeId)) {
      safe(() => handleUse(player, held), "hitUse");
    }
  });

  world.afterEvents.playerSpawn.subscribe((ev) => {
    if (!ev.initialSpawn) return;
    const player = ev.player;
    const data = load(player);
    if (!data.seen) {
      data.seen = 1;
      markDirty(player);
      system.runTimeout(() => {
        safe(() => {
          player.sendMessage(
            "§6§lUltimate Marvel & DC Heroes§r\n" +
              "§7Craft a §fHero Codex§7 to browse every suit, or build a §fHero Forge§7 " +
              "and start with a Vigilante-tier set.\n" +
              "§7Wear all four pieces of one hero to gain their powers."
          );
        }, "welcome");
      }, 60);
    }
  });

  world.afterEvents.playerLeave.subscribe((ev) => {
    forget(ev.playerId);
    dropSuitState(ev.playerId);
    dropCombatState(ev.playerId);
    dropPassiveState(ev.playerId);
    clearMovement(ev.playerId);
    lastUse.delete(ev.playerId);
  });

  world.afterEvents.entityDie.subscribe((ev) => {
    const dead = ev.deadEntity;
    if (dead && dead.typeId === "minecraft:player") {
      safe(() => purgeSkillItems(dead), "purgeOnDeath");
      clearMovement(dead.id);
    }
  });

  system.runInterval(fastTick, 1);
  system.runInterval(suitTick, 5);
  system.runInterval(hudTick, 5);
  system.runInterval(tickBosses, 10);
  system.runInterval(secondTick, 20);
  system.runInterval(saveTick, 300);
  system.runInterval(tickEvents, 400);
}

system.run(boot);
