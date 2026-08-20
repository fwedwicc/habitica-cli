import type { Habit } from "../domain/models.js";
import type { HabiticaService } from "../services/habiticaService.js";
import { formatScoreResult } from "../ui/format.js";
import { choose } from "../ui/prompts.js";

export async function scoreHabit(service: HabiticaService, habit: Habit): Promise<string> {
  let direction: "up" | "down";

  if (habit.upEnabled && habit.downEnabled) {
    direction = await choose(`"${habit.text}" — score which direction?`, [
      { name: "+ (up)", value: "up" },
      { name: "- (down)", value: "down" },
    ]);
  } else if (habit.upEnabled) {
    direction = "up";
  } else if (habit.downEnabled) {
    direction = "down";
  } else {
    return `"${habit.text}" has neither + nor - enabled — nothing to do.`;
  }

  const result = await service.scoreTask(habit.id, direction);
  const symbol = direction === "up" ? "+" : "-";
  return `Scored "${habit.text}" (${symbol})!  ${formatScoreResult(result)}`;
}
