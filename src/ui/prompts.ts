import inquirer from "inquirer";
import { HabiticaApiError } from "../api/client.js";

export async function pause(): Promise<void> {
  await inquirer.prompt([{ type: "input", name: "continue", message: "Press enter to continue..." }]);
}

export function printError(err: unknown): void {
  if (err instanceof HabiticaApiError) {
    console.error(`\nError: ${err.message}`);
  } else {
    console.error("\nUnexpected error:", err instanceof Error ? err.message : err);
  }
}

export async function safely(fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
  } catch (err) {
    printError(err);
  }
}

interface Selectable {
  id: string;
  text: string;
}

const BACK = "__back__";

/** Lists items and lets the user pick one, or go back. Returns null on "back" or empty list. */
export async function selectItem<T extends Selectable>(
  items: T[],
  message: string
): Promise<T | null> {
  if (items.length === 0) {
    console.log("(nothing to select)");
    return null;
  }

  const { id } = await inquirer.prompt<{ id: string }>([
    {
      type: "list",
      name: "id",
      message,
      choices: [
        ...items.map((item) => ({ name: item.text, value: item.id })),
        new inquirer.Separator(),
        { name: "Back", value: BACK },
      ],
    },
  ]);

  if (id === BACK) return null;
  return items.find((item) => item.id === id) ?? null;
}

export async function confirm(message: string, defaultValue = false): Promise<boolean> {
  const { confirmed } = await inquirer.prompt<{ confirmed: boolean }>([
    { type: "confirm", name: "confirmed", message, default: defaultValue },
  ]);
  return confirmed;
}

export async function choose<T extends string>(
  message: string,
  choices: { name: string; value: T }[]
): Promise<T> {
  const { picked } = await inquirer.prompt<{ picked: T }>([
    { type: "list", name: "picked", message, choices },
  ]);
  return picked;
}
