import { buyReward } from "../../commands/buyReward.js";
import type { HabiticaService } from "../../services/habiticaService.js";
import { pause, printError, selectItem } from "../prompts.js";
import { renderTaskList } from "./taskListScreen.js";

export async function showRewardsScreen(service: HabiticaService): Promise<void> {
  while (true) {
    try {
      const [rewards, character] = await Promise.all([
        service.getTasks("reward"),
        service.getCharacter(),
      ]);
      console.log(renderTaskList("Rewards", rewards));
      console.log(`\nGold: ${character.gold}`);
      console.log();

      const chosen = await selectItem(rewards, "Select a reward to buy:");
      if (!chosen) return;

      const message = await buyReward(service, chosen, character.gold);
      console.log(`\n${message}`);
      await pause();
    } catch (err) {
      printError(err);
      await pause();
      return;
    }
  }
}
