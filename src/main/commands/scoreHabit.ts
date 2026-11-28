import type { Habit, ScoreResult } from "../../shared/domain/models.js";
import type { HabiticaService } from "../services/habiticaService.js";

export async function scoreHabit(
  service: HabiticaService,
  habit: Habit,
  direction: "up" | "down"
): Promise<ScoreResult> {
  return service.scoreTask(habit.id, direction);
}
