import { completeTodo } from "../../commands/completeTodo.js";
import type { HabiticaService } from "../../services/habiticaService.js";
import { pause, printError, selectItem } from "../prompts.js";
import { renderTaskList } from "./taskListScreen.js";

export async function showTodosScreen(service: HabiticaService): Promise<void> {
  while (true) {
    try {
      const todos = await service.getTasks("todo");
      console.log(renderTaskList("Tasks (Todos)", todos));
      console.log();

      const incomplete = todos.filter((t) => !t.completed);
      const chosen = await selectItem(incomplete, "Select a todo to complete:");
      if (!chosen) return;

      const message = await completeTodo(service, chosen);
      console.log(`\n${message}`);
      await pause();
    } catch (err) {
      printError(err);
      await pause();
      return;
    }
  }
}
