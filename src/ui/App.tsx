import React, { useMemo, useState } from "react";
import { useApp } from "ink";
import { HabiticaService } from "../services/habiticaService.js";
import { CharacterScreen } from "./screens/CharacterScreen.js";
import { HabitsScreen } from "./screens/HabitsScreen.js";
import { MenuScreen } from "./screens/MenuScreen.js";
import { TaskListScreen } from "./screens/TaskListScreen.js";

export type Screen = "menu" | "todo" | "habit" | "daily" | "reward" | "character";

export function App() {
  const { exit } = useApp();
  const service = useMemo(() => new HabiticaService(), []);
  const [screen, setScreen] = useState<Screen>("menu");

  const goBack = () => setScreen("menu");

  switch (screen) {
    case "todo":
      return <TaskListScreen service={service} taskType="todo" title="Tasks (Todos)" onBack={goBack} />;
    case "daily":
      return <TaskListScreen service={service} taskType="daily" title="Dailies" onBack={goBack} />;
    case "reward":
      return <TaskListScreen service={service} taskType="reward" title="Rewards" onBack={goBack} />;
    case "habit":
      return <HabitsScreen service={service} onBack={goBack} />;
    case "character":
      return <CharacterScreen service={service} onBack={goBack} />;
    case "menu":
    default:
      return <MenuScreen service={service} onNavigate={setScreen} onExit={() => exit()} />;
  }
}
