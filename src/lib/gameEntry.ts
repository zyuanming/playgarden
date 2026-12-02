// SPDX-License-Identifier: GPL-3.0-only
import type { GameId } from "./catalog";
import { findGame } from "./registry";

export type GameEntry = { id: GameId; level?: number };

export function readGameEntry(search: string): GameEntry | null {
  const params = new URLSearchParams(search);
  const ids = params.getAll("game");
  const game = ids.length === 1 ? findGame(ids[0]) : undefined;
  if (!game) return null;
  const levels = params.getAll("level");
  if (
    !game.endless &&
    !game.campaign &&
    levels.length === 1 &&
    /^[1-9][0-9]*$/.test(levels[0])
  ) {
    const level = Number(levels[0]);
    if (Number.isSafeInteger(level) && level <= game.levelCount) {
      return { id: game.id, level: level - 1 };
    }
  }
  return { id: game.id };
}
