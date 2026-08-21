import type { Reward, ScoreResult } from "../domain/models.js";
import type { HabiticaService } from "../services/habiticaService.js";

export async function buyReward(service: HabiticaService, reward: Reward): Promise<ScoreResult> {
  return service.scoreTask(reward.id, "up");
}
