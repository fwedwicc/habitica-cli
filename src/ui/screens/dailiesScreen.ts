import { completeDaily } from "../../commands/completeDaily.js";
import type { HabiticaService } from "../../services/habiticaService.js";
import { pause, printError, selectItem } from "../prompts.js";
import { renderTaskList } from "./taskListScreen.js";

export async function showDailiesScreen(service: HabiticaService): Promise<void> {
  while (true) {
    try {
      const dailies = await service.getTasks("daily");
      console.log(renderTaskList("Dailies", dailies));
      console.log();

      const incomplete = dailies.filter((d) => !d.completed);
      const chosen = await selectItem(incomplete, "Select a daily to complete:");
      if (!chosen) return;

      const message = await completeDaily(service, chosen);
      console.log(`\n${message}`);
      await pause();
    } catch (err) {
      printError(err);
      await pause();
      return;
    }
  }
}
