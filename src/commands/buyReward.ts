import type { Reward } from "../domain/models.js";
import type { HabiticaService } from "../services/habiticaService.js";
import { formatScoreResult } from "../ui/format.js";
import { confirm } from "../ui/prompts.js";

export async function buyReward(
  service: HabiticaService,
  reward: Reward,
  currentGold: number
): Promise<string> {
  const message =
    reward.cost > currentGold
      ? `You have ${currentGold}g but "${reward.text}" costs ${reward.cost}g. Buy anyway?`
      : `Buy "${reward.text}" for ${reward.cost}g?`;

  const ok = await confirm(message);
  if (!ok) return "Cancelled.";

  const result = await service.scoreTask(reward.id, "up");
  return `Purchased "${reward.text}"!  ${formatScoreResult(result)}`;
}
