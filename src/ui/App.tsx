import React, { useMemo, useState } from "react";
import { useApp } from "ink";
import { loadSettings, saveSettings } from "../config/settings.js";
import { HabiticaService } from "../services/habiticaService.js";
import { CharacterScreen } from "./screens/CharacterScreen.js";
import { HabitsScreen } from "./screens/HabitsScreen.js";
import { HelpScreen } from "./screens/HelpScreen.js";
import { MenuScreen } from "./screens/MenuScreen.js";
import { SettingsScreen } from "./screens/SettingsScreen.js";
import { TaskListScreen } from "./screens/TaskListScreen.js";

export type Screen = "menu" | "todo" | "habit" | "daily" | "reward" | "character" | "settings" | "help";

export function App() {
  const { exit } = useApp();
  const service = useMemo(() => new HabiticaService(), []);
  const [screen, setScreen] = useState<Screen>("menu");
  const [colorsEnabled, setColorsEnabled] = useState(() => loadSettings().colorsEnabled);

  const goBack = () => setScreen("menu");

  const toggleColors = () => {
    setColorsEnabled((prev) => {
      const next = !prev;
      saveSettings({ colorsEnabled: next });
      return next;
    });
  };

  switch (screen) {
    case "todo":
      return (
        <TaskListScreen
          service={service}
          taskType="todo"
          title="Tasks (Todos)"
          onBack={goBack}
          colorsEnabled={colorsEnabled}
        />
      );
    case "daily":
      return (
        <TaskListScreen
          service={service}
          taskType="daily"
          title="Dailies"
          onBack={goBack}
          colorsEnabled={colorsEnabled}
        />
      );
    case "reward":
      return (
        <TaskListScreen
          service={service}
          taskType="reward"
          title="Rewards"
          onBack={goBack}
          colorsEnabled={colorsEnabled}
        />
      );
    case "habit":
      return <HabitsScreen service={service} onBack={goBack} colorsEnabled={colorsEnabled} />;
    case "character":
      return <CharacterScreen service={service} onBack={goBack} colorsEnabled={colorsEnabled} />;
    case "settings":
      return <SettingsScreen colorsEnabled={colorsEnabled} onToggleColors={toggleColors} onBack={goBack} />;
    case "help":
      return <HelpScreen onBack={goBack} colorsEnabled={colorsEnabled} />;
    case "menu":
    default:
      return (
        <MenuScreen
          service={service}
          onNavigate={setScreen}
          onExit={() => exit()}
          colorsEnabled={colorsEnabled}
        />
      );
  }
}
