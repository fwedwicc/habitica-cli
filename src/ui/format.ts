import type { ScoreResult } from "../domain/models.js";

export function formatScoreResult(r: ScoreResult): string {
  const sign = r.delta >= 0 ? "+" : "";
  return `(${sign}${r.delta.toFixed(1)} pts)  HP: ${r.hp}  Gold: ${r.gold}  XP: ${r.exp}  Level: ${r.level}`;
}
