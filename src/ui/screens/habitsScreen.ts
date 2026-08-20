import { scoreHabit } from "../../commands/scoreHabit.js";
import type { HabiticaService } from "../../services/habiticaService.js";
import { pause, printError, selectItem } from "../prompts.js";
import { renderTaskList } from "./taskListScreen.js";

export async function showHabitsScreen(service: HabiticaService): Promise<void> {
  while (true) {
    try {
      const habits = await service.getTasks("habit");
      console.log(renderTaskList("Habits", habits));
      console.log();

      const chosen = await selectItem(habits, "Select a habit to score:");
      if (!chosen) return;

      const message = await scoreHabit(service, chosen);
      console.log(`\n${message}`);
      await pause();
    } catch (err) {
      printError(err);
      await pause();
      return;
    }
  }
}
