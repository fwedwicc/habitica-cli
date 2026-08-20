import inquirer from "inquirer";
import { HabiticaService } from "../services/habiticaService.js";
import { renderCharacter } from "./screens/characterScreen.js";
import { showDailiesScreen } from "./screens/dailiesScreen.js";
import { showHabitsScreen } from "./screens/habitsScreen.js";
import { showRewardsScreen } from "./screens/rewardsScreen.js";
import { showTodosScreen } from "./screens/todosScreen.js";
import { pause, safely } from "./prompts.js";

const BANNER = `
+--------------------------------------------+
|              HABITICA CLI                   |
+--------------------------------------------+
`;

type MenuChoice = "todo" | "habit" | "daily" | "reward" | "character" | "exit";

const MENU_CHOICES: { name: string; value: MenuChoice }[] = [
  { name: "[A] Tasks (Todos)", value: "todo" },
  { name: "[B] Habits", value: "habit" },
  { name: "[C] Dailies", value: "daily" },
  { name: "[D] Rewards", value: "reward" },
  { name: "[E] Character", value: "character" },
  { name: "[Q] Exit", value: "exit" },
];

export async function runMenu(): Promise<void> {
  const service = new HabiticaService();

  let running = true;
  while (running) {
    console.log(BANNER);
    const { choice } = await inquirer.prompt<{ choice: MenuChoice }>([
      { type: "list", name: "choice", message: "Choose an option:", choices: MENU_CHOICES },
    ]);

    console.log();

    switch (choice) {
      case "todo":
        await showTodosScreen(service);
        break;
      case "habit":
        await showHabitsScreen(service);
        break;
      case "daily":
        await showDailiesScreen(service);
        break;
      case "reward":
        await showRewardsScreen(service);
        break;
      case "character":
        await safely(async () => {
          const character = await service.getCharacter();
          console.log(renderCharacter(character));
        });
        await pause();
        break;
      case "exit":
        running = false;
        break;
    }

    console.log();
  }

  console.log("Goodbye!");
}
