import type { Todo } from "../domain/models.js";
import type { HabiticaService } from "../services/habiticaService.js";
import { formatScoreResult } from "../ui/format.js";
import { confirm } from "../ui/prompts.js";

export async function completeTodo(service: HabiticaService, todo: Todo): Promise<string> {
  const ok = await confirm(`Mark "${todo.text}" as complete?`);
  if (!ok) return "Cancelled.";

  const result = await service.scoreTask(todo.id, "up");
  return `Completed "${todo.text}"!  ${formatScoreResult(result)}`;
}
