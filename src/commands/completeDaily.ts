import type { Daily } from "../domain/models.js";
import type { HabiticaService } from "../services/habiticaService.js";
import { formatScoreResult } from "../ui/format.js";
import { confirm } from "../ui/prompts.js";

export async function completeDaily(service: HabiticaService, daily: Daily): Promise<string> {
  const ok = await confirm(`Mark "${daily.text}" as complete?`);
  if (!ok) return "Cancelled.";

  const result = await service.scoreTask(daily.id, "up");
  return `Completed "${daily.text}"!  ${formatScoreResult(result)}`;
}
