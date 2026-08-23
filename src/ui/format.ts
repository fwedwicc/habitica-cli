import type { ScoreResult } from "../domain/models.js";

/** Returns the color name when colors are enabled, otherwise undefined (Ink renders plain text). */
export function c(enabled: boolean, name: string): string | undefined {
  return enabled ? name : undefined;
}

export function formatScoreResult(r: ScoreResult): string {
  const sign = r.delta >= 0 ? "+" : "";
  return `(${sign}${r.delta.toFixed(1)} pts)  HP: ${r.hp}  Gold: ${r.gold}  XP: ${r.exp}  Level: ${r.level}`;
}
