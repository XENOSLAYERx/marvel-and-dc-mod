/**
 * Suit detection and the mobile skill bar.
 *
 * Powers come from wearing a complete set -- nothing else grants them.  While a
 * set is worn the first six hotbar slots are owned by the suit and continuously
 * re-asserted, which is what makes the skill items un-droppable, un-movable and
 * impossible to duplicate: anything that leaves its slot is put straight back,
 * and anything that reaches the ground is deleted.
 */

import { EquipmentSlot, ItemStack } from "@minecraft/server";
import { NS, safe, sound, title, world } from "../core/compat.js";
import { HEROES } from "../data/heroes_data.js";
import { load, markDirty } from "../core/state.js";

const PIECES = ["helmet", "chestplate", "leggings", "boots"];
const SLOTS = [
  EquipmentSlot.Head,
  EquipmentSlot.Chest,
  EquipmentSlot.Legs,
  EquipmentSlot.Feet,
];

/** playerId -> hero id currently active ("" when no full set is worn). */
const active = new Map();

export function activeHeroId(player) {
  return active.get(player.id) ?? "";
}

export function activeHero(player) {
  const id = active.get(player.id);
  return id ? HEROES[id] : null;
}

export function isSkillItem(typeId) {
  return typeof typeId === "string" && typeId.startsWith(`${NS}:skill_`);
}

/** Parses `umdh:skill_<hero>_<slot>` -> { heroId, slot } */
export function parseSkillItem(typeId) {
  if (!isSkillItem(typeId)) return null;
  const body = typeId.slice(`${NS}:skill_`.length);
  const cut = body.lastIndexOf("_");
  if (cut < 0) return null;
  const slot = parseInt(body.slice(cut + 1), 10);
  if (!Number.isFinite(slot)) return null;
  return { heroId: body.slice(0, cut), slot };
}

function equipmentOf(player) {
  return safe(() => player.getComponent("minecraft:equippable"), "equippable");
}

function inventoryOf(player) {
  const inv = safe(() => player.getComponent("minecraft:inventory"), "inventory");
  return inv ? inv.container : null;
}

/** The worn set, or "" if the four pieces are missing or mismatched. */
export function detectSuit(player) {
  const eq = equipmentOf(player);
  if (!eq) return "";
  let heroId = null;
  for (let i = 0; i < 4; i++) {
    const item = safe(() => eq.getEquipment(SLOTS[i]), "getEquipment");
    if (!item) return "";
    const expectedSuffix = `_${PIECES[i]}`;
    if (!item.typeId.startsWith(`${NS}:`) || !item.typeId.endsWith(expectedSuffix)) {
      return "";
    }
    const id = item.typeId.slice(NS.length + 1, item.typeId.length - expectedSuffix.length);
    if (heroId === null) heroId = id;
    else if (heroId !== id) return "";
  }
  return heroId && HEROES[heroId] ? heroId : "";
}

function abilityOf(hero, slot) {
  return hero.abilities.find((a) => a.slot === slot);
}

function makeSkillItem(hero, ability) {
  const item = new ItemStack(`${NS}:skill_${hero.id}_${ability.slot}`, 1);
  const cd = (ability.cd / 20).toFixed(1);
  const lore = [
    ability.cost > 0
      ? `§7Energy §b${ability.cost}§7  ·  Cooldown §e${cd}s`
      : `§7Toggle  ·  Cooldown §e${cd}s`,
  ];
  // wrap the description so it stays readable on a phone screen
  const words = ability.desc.split(" ");
  let line = "";
  for (const word of words) {
    if ((line + word).length > 34) {
      lore.push(`§8${line.trim()}`);
      line = "";
    }
    line += word + " ";
  }
  if (line.trim()) lore.push(`§8${line.trim()}`);
  lore.push(`§7Slot §f${ability.slot === 5 ? "Ultimate" : ability.slot}`);
  safe(() => item.setLore(lore), "lore");
  safe(() => {
    item.lockMode = "slot";
    item.keepOnDeath = true;
  }, "lockMode");
  return item;
}

/** Move whatever is squatting in a suit slot somewhere harmless. */
function relocate(container, index, stack, player) {
  for (let i = 6; i < container.size; i++) {
    if (!container.getItem(i)) {
      safe(() => container.setItem(i, stack), "relocate");
      return;
    }
  }
  safe(() => player.dimension.spawnItem(stack, player.location), "relocateDrop");
}

/** Re-assert the six power slots. Cheap enough to run every few ticks. */
export function enforceSkillBar(player, hero) {
  const container = inventoryOf(player);
  if (!container) return;
  for (let slot = 1; slot <= 6; slot++) {
    const index = slot - 1;
    const wanted = `${NS}:skill_${hero.id}_${slot}`;
    const current = safe(() => container.getItem(index), "getItem");
    if (current && current.typeId === wanted) continue;
    if (current) {
      if (isSkillItem(current.typeId)) {
        safe(() => container.setItem(index, undefined), "clearStale");
      } else {
        safe(() => container.setItem(index, undefined), "clearSlot");
        relocate(container, index, current, player);
      }
    }
    const ability = abilityOf(hero, slot);
    if (ability) safe(() => container.setItem(index, makeSkillItem(hero, ability)), "grant");
  }
  // no skill item may exist anywhere else -- this is the anti-duplication rule
  for (let i = 6; i < container.size; i++) {
    const it = safe(() => container.getItem(i), "scan");
    if (it && isSkillItem(it.typeId)) safe(() => container.setItem(i, undefined), "purge");
  }
  const eq = equipmentOf(player);
  if (eq) {
    const off = safe(() => eq.getEquipment(EquipmentSlot.Offhand), "offhand");
    if (off && isSkillItem(off.typeId)) {
      safe(() => eq.setEquipment(EquipmentSlot.Offhand, undefined), "clearOffhand");
    }
  }
}

export function purgeSkillItems(player) {
  const container = inventoryOf(player);
  if (!container) return;
  for (let i = 0; i < container.size; i++) {
    const it = safe(() => container.getItem(i), "scan");
    if (it && isSkillItem(it.typeId)) safe(() => container.setItem(i, undefined), "purge");
  }
  const eq = equipmentOf(player);
  if (eq) {
    const off = safe(() => eq.getEquipment(EquipmentSlot.Offhand), "offhand");
    if (off && isSkillItem(off.typeId)) {
      safe(() => eq.setEquipment(EquipmentSlot.Offhand, undefined), "clearOffhand");
    }
  }
}

const onEquipHandlers = [];
const onRemoveHandlers = [];

export function onSuitEquip(fn) {
  onEquipHandlers.push(fn);
}

export function onSuitRemove(fn) {
  onRemoveHandlers.push(fn);
}

/** Called on the fast loop; returns the active hero object or null. */
export function syncSuit(player) {
  const found = detectSuit(player);
  const previous = active.get(player.id) ?? "";

  if (found !== previous) {
    if (previous) {
      purgeSkillItems(player);
      for (const fn of onRemoveHandlers) safe(() => fn(player, HEROES[previous]), "onRemove");
      sound(player.dimension, "umdh.ui.suit_off", player.location, 0.9, 1);
    }
    active.set(player.id, found);
    const data = load(player);
    data.cur = found;
    markDirty(player);
    if (found) {
      const hero = HEROES[found];
      enforceSkillBar(player, hero);
      for (const fn of onEquipHandlers) safe(() => fn(player, hero), "onEquip");
      sound(player.dimension, "umdh.ui.suit_on", player.location, 1, 1);
      sound(player.dimension, "umdh.ui.suit_on.l2", player.location, 0.6, 1.6);
      title(player, `§l${hero.nameColored}`, `§7${hero.lore}`, 4, 34, 12);
    }
  } else if (found) {
    enforceSkillBar(player, HEROES[found]);
  }
  return found ? HEROES[found] : null;
}

export function dropSuitState(playerId) {
  active.delete(playerId);
}

/** Skill items that somehow reach the world are destroyed on sight. */
export function guardDroppedSkillItems() {
  world.afterEvents.entitySpawn.subscribe((ev) => {
    const e = ev.entity;
    if (!e || e.typeId !== "minecraft:item") return;
    safe(() => {
      const comp = e.getComponent("minecraft:item");
      const stack = comp?.itemStack;
      if (stack && isSkillItem(stack.typeId)) e.remove();
    }, "guardDrop");
  });
}
