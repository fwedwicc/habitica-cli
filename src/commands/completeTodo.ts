import type { Todo } from "../domain/models.js";
import type { ScoreResult } from "../domain/models.js";
import type { HabiticaService } from "../services/habiticaService.js";

export async function completeTodo(service: HabiticaService, todo: Todo): Promise<ScoreResult> {
  return service.scoreTask(todo.id, "up");
}
