import type { Daily, ScoreResult } from "../domain/models.js";
import type { HabiticaService } from "../services/habiticaService.js";

export async function completeDaily(service: HabiticaService, daily: Daily): Promise<ScoreResult> {
  return service.scoreTask(daily.id, "up");
}
