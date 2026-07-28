/**
 * The Hero Codex: progression screen, roster browser and the in-game manual.
 * Forms are the only UI surface that behaves the same on touch and gamepad.
 */

import { ActionFormData } from "@minecraft/server-ui";
import { system } from "@minecraft/server";
import { HEROES, HERO_ORDER, BOSS_DATA } from "../data/heroes_data.js";
import {
  energyMax,
  heroEntry,
  load,
  xpForLevel,
  MAX_LEVEL,
} from "../core/state.js";
import { activeHero } from "./suit.js";

const TIER_NAMES = {
  1: "Vigilante",
  2: "Enhanced",
  3: "Powerhouse",
  4: "Legendary",
  5: "Cosmic",
};

export function openCodex(player) {
  const hero = activeHero(player);
  const form = new ActionFormData()
    .title("§lHero Codex")
    .body(
      hero
        ? `Active suit: ${hero.nameColored}\n§7${hero.lore}`
        : "§7No suit equipped. Wear a complete four-piece set to gain powers."
    )
    .button("Suit Status")
    .button("Hero Roster")
    .button("How Powers Work")
    .button("Threat Files");

  system.run(() => {
    form
      .show(player)
      .then((res) => {
        if (res.canceled) return;
        if (res.selection === 0) showStatus(player);
        else if (res.selection === 1) showRoster(player, 0);
        else if (res.selection === 2) showManual(player);
        else showThreats(player);
      })
      .catch(() => {});
  });
}

function showStatus(player) {
  const hero = activeHero(player);
  const data = load(player);
  let body;
  if (!hero) {
    body =
      "§7You are not wearing a full hero suit.\n\n" +
      "§7Craft all four pieces of one hero at a §fHero Forge§7 " +
      "(or a §fCosmic Forge§7 for Legendary and Cosmic tiers) and wear them together.";
  } else {
    const entry = heroEntry(data, hero.id);
    const max = energyMax(hero, entry.l);
    body =
      `${hero.nameColored}  §8[${TIER_NAMES[hero.tier]}]\n` +
      `§7Level §f${entry.l}§7/§f${MAX_LEVEL}\n` +
      (entry.l >= MAX_LEVEL
        ? "§6Maximum level reached\n"
        : `§7XP §f${entry.x}§7/§f${xpForLevel(entry.l)}\n`) +
      `§7Energy §b${Math.floor(data.e)}§7/§b${max}§7 (+${hero.regen.toFixed(1)}/s base)\n` +
      `§7Melee bonus §f+${hero.melee.toFixed(1)}\n\n§lPowers§r\n` +
      hero.abilities
        .map(
          (a) =>
            `§f${a.slot === 5 ? "ULT" : a.slot === 6 ? "MOV" : a.slot}. ${a.name}§7 ` +
            `- ${a.cost > 0 ? `${a.cost} energy, ` : ""}${(a.cd / 20).toFixed(1)}s\n§8  ${a.desc}`
        )
        .join("\n") +
      `\n\n§lPassives§r\n§7${hero.passives.join(", ").replace(/_/g, " ")}`;
  }
  const form = new ActionFormData().title("§lSuit Status").body(body).button("Back");
  system.run(() => {
    form
      .show(player)
      .then((res) => {
        if (!res.canceled) openCodex(player);
      })
      .catch(() => {});
  });
}

const PAGE = 10;

function showRoster(player, page) {
  const data = load(player);
  const ids = HERO_ORDER;
  const start = page * PAGE;
  const slice = ids.slice(start, start + PAGE);
  const form = new ActionFormData()
    .title(`§lHero Roster §7(${start + 1}-${start + slice.length} of ${ids.length})`)
    .body("§7Every suit is levelled separately. Pick one to read its file.");
  for (const id of slice) {
    const hero = HEROES[id];
    const entry = data.h[id];
    const lvl = entry ? entry.l : 0;
    form.button(
      `${hero.nameColored}\n§8${TIER_NAMES[hero.tier]} · ${lvl > 0 ? `Lv ${lvl}` : "unused"}`
    );
  }
  if (start + PAGE < ids.length) form.button("§7Next page");
  if (page > 0) form.button("§7Previous page");
  form.button("§7Back");

  system.run(() => {
    form
      .show(player)
      .then((res) => {
        if (res.canceled) return;
        const sel = res.selection;
        if (sel < slice.length) return showHero(player, slice[sel], page);
        let idx = slice.length;
        if (start + PAGE < ids.length) {
          if (sel === idx) return showRoster(player, page + 1);
          idx++;
        }
        if (page > 0) {
          if (sel === idx) return showRoster(player, page - 1);
          idx++;
        }
        openCodex(player);
      })
      .catch(() => {});
  });
}

function showHero(player, heroId, page) {
  const hero = HEROES[heroId];
  const entry = load(player).h[heroId];
  const body =
    `${hero.nameColored} §8[${hero.universe.toUpperCase()} · ${TIER_NAMES[hero.tier]}]\n` +
    `§7${hero.lore}\n\n` +
    `§7Progress: §f${entry ? `Level ${entry.l}` : "never worn"}\n` +
    `§7Energy pool: §b${hero.energy}§7  Melee: §f+${hero.melee}\n\n§lPowers§r\n` +
    hero.abilities
      .map(
        (a) =>
          `§f${a.slot === 5 ? "ULT" : a.slot === 6 ? "MOV" : a.slot}. ${a.name}\n§8  ${a.desc}`
      )
      .join("\n") +
    `\n\n§lPassives§r\n§7${hero.passives.join(", ").replace(/_/g, " ")}`;
  const form = new ActionFormData().title(hero.name).body(body).button("§7Back");
  system.run(() => {
    form
      .show(player)
      .then(() => showRoster(player, page))
      .catch(() => {});
  });
}

function showManual(player) {
  const body =
    "§l1. Suits grant powers§r\n" +
    "§7Powers come from wearing a complete four-piece hero set. Nothing else " +
    "grants them, and removing any piece removes them instantly.\n\n" +
    "§l2. The skill bar§r\n" +
    "§7While a set is worn, six power items take over hotbar slots 1-6. They " +
    "cannot be dropped, moved, stored or traded, and they vanish when the suit " +
    "comes off.\n" +
    "§8  1-4 · abilities\n§8  5 · ultimate\n§8  6 · movement\n\n" +
    "§l3. Using a power§r\n" +
    "§7Select the slot and tap (or hold) to use it. The hotbar cooldown sweep " +
    "shows when it is ready again.\n\n" +
    "§l4. Energy§r\n" +
    "§7Powers spend Hero Energy, shown on the action bar. It refills on its own " +
    "and refills faster as the suit levels up.\n\n" +
    "§l5. Movement§r\n" +
    "§7Flight and super speed are toggles: tap slot 6 to switch on, tap again " +
    "to switch off. While flying, jump to climb and sneak to descend. Swing " +
    "lines fire wherever you are looking.\n\n" +
    "§l6. Levelling§r\n" +
    "§7Using powers, dealing damage and defeating enemies all grant Hero XP for " +
    "the suit you are wearing. Levels raise damage, defence, energy and cut " +
    "cooldowns, up to level 100 per hero.";
  const form = new ActionFormData().title("§lHow Powers Work").body(body).button("§7Back");
  system.run(() => {
    form
      .show(player)
      .then(() => openCodex(player))
      .catch(() => {});
  });
}

function showThreats(player) {
  const lines = Object.keys(BOSS_DATA).map((key) => {
    const b = BOSS_DATA[key];
    return `${b.title}\n§8  ${b.hp} HP · summoned with ${b.spawnItem.replace("umdh:", "")}`;
  });
  const body =
    "§7Boss catalysts are crafted at a §fCosmic Forge§7 and used in the open.\n\n" +
    lines.join("\n");
  const form = new ActionFormData().title("§lThreat Files").body(body).button("§7Back");
  system.run(() => {
    form
      .show(player)
      .then(() => openCodex(player))
      .catch(() => {});
  });
}
