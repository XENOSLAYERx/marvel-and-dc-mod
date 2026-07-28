/**
 * On-screen readout.
 *
 * The action bar is the only HUD surface that behaves identically on phones,
 * consoles and PC, so energy, level and per-slot readiness all live there.  Bar
 * glyphs are plain pipes on purpose: they render in every Bedrock font.
 */

import { actionBar, safe } from "../core/compat.js";
import {
  energyMax,
  heroEntry,
  load,
  xpForLevel,
  MAX_LEVEL,
} from "../core/state.js";
import { isFlying, isSpeeding } from "./movement.js";

const CELLS = 16;
const SLOT_CATEGORIES = [
  "umdh_slot1",
  "umdh_slot2",
  "umdh_slot3",
  "umdh_slot4",
  "umdh_slot5",
  "umdh_slot6",
];

function bar(fraction, filledColour, emptyColour) {
  const filled = Math.max(0, Math.min(CELLS, Math.round(fraction * CELLS)));
  return filledColour + "|".repeat(filled) + emptyColour + "|".repeat(CELLS - filled);
}

export function renderHud(player, hero) {
  const data = load(player);
  const entry = heroEntry(data, hero.id);
  const max = energyMax(hero, entry.l);
  const energyFraction = max > 0 ? data.e / max : 0;
  const energyColour = energyFraction > 0.5 ? "§b" : energyFraction > 0.2 ? "§e" : "§c";

  let ready = "";
  for (let i = 0; i < 6; i++) {
    const remaining = safe(() => player.getItemCooldown(SLOT_CATEGORIES[i]), "cd") ?? 0;
    const label = i === 4 ? "U" : String(i + 1);
    ready += remaining > 0 ? `§8${label}` : `§a${label}`;
  }

  const levelText =
    entry.l >= MAX_LEVEL
      ? "§6MAX"
      : `§7Lv§f${entry.l}§8(${Math.floor((entry.x / xpForLevel(entry.l)) * 100)}%)`;

  let mode = "";
  if (isFlying(player)) mode = " §bFLY";
  else if (isSpeeding(player)) mode = " §eRUN";

  actionBar(
    player,
    `${hero.nameColored} ${levelText} §8│ ${bar(energyFraction, energyColour, "§8")} ` +
      `§f${Math.floor(data.e)}§7/§f${max} §8│ ${ready}${mode}`
  );
}

export function showLevelUp(player, hero, level) {
  safe(
    () =>
      player.onScreenDisplay.setTitle(`§6Level ${level}`, {
        subtitle: `${hero.nameColored} §7grows stronger`,
        fadeInDuration: 3,
        stayDuration: 24,
        fadeOutDuration: 8,
      }),
    "levelTitle"
  );
}
