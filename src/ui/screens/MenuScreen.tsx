import React, { useCallback, useEffect, useState } from "react";
import { Box, Text, useInput } from "ink";
import { HabiticaApiError } from "../../api/client.js";
import type { Character } from "../../domain/models.js";
import type { HabiticaService } from "../../services/habiticaService.js";
import type { Screen } from "../App.js";
import { ProgressBar } from "../components/ProgressBar.js";
import { c } from "../format.js";

interface MenuItem {
  key: string;
  label: string;
  icon: string;
  screen: Exclude<Screen, "menu">;
}

const MENU_ITEMS: MenuItem[] = [
  { key: "a", label: "Tasks", icon: "📋", screen: "todo" },
  { key: "b", label: "Habits", icon: "🌱", screen: "habit" },
  { key: "c", label: "Dailies", icon: "☀", screen: "daily" },
  { key: "d", label: "Rewards", icon: "🏆", screen: "reward" },
  { key: "e", label: "Character", icon: "👤", screen: "character" },
];

interface Props {
  service: HabiticaService;
  onNavigate: (screen: Screen) => void;
  onExit: () => void;
  colorsEnabled: boolean;
}

export function MenuScreen({ service, onNavigate, onExit, colorsEnabled }: Props) {
  const [character, setCharacter] = useState<Character | null>(null);
  const [dueToday, setDueToday] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, dailies] = await Promise.all([service.getCharacter(), service.getTasks("daily")]);
      const due = dailies.filter((d) => d.isDue);
      setCharacter(c);
      setDueToday({ done: due.filter((d) => d.completed).length, total: due.length });
      setError(null);
    } catch (err) {
      setError(err instanceof HabiticaApiError ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  }, [service]);

  useEffect(() => {
    load();
  }, [load]);

  useInput((input, key) => {
    const lower = input.toLowerCase();
    if (lower === "q") return onExit();
    if (lower === "s") return onNavigate("settings");
    if (input === "?") return onNavigate("help");
    if (lower === "r") return void load();

    const hotkeyItem = MENU_ITEMS.find((item) => item.key === lower);
    if (hotkeyItem) return onNavigate(hotkeyItem.screen);

    if (key.downArrow) setCursor((cur) => (cur + 1) % MENU_ITEMS.length);
    if (key.upArrow) setCursor((cur) => (cur - 1 + MENU_ITEMS.length) % MENU_ITEMS.length);
    if (key.return) {
      const item = MENU_ITEMS[cursor];
      if (item) onNavigate(item.screen);
    }
  });

  return (
    <Box flexDirection="column" borderStyle="round" borderColor={c(colorsEnabled, "cyan")} paddingX={2} paddingY={1} width={50}>
      <Box justifyContent="center">
        <Text bold color={c(colorsEnabled, "cyan")}>
          ⚔ HABITICA CLI
        </Text>
      </Box>

      <Box marginTop={1} flexDirection="column">
        {loading && <Text dimColor={colorsEnabled}>Loading...</Text>}
        {error && <Text color={c(colorsEnabled, "red")}>Error: {error}</Text>}
        {character && (
          <>
            <Box justifyContent="space-between">
              <Text>
                Level: {character.level} ({character.className})
              </Text>
              <Text>Gold: {character.gold}</Text>
            </Box>
            <Box>
              <Text>HP: </Text>
              <ProgressBar value={(character.hp / character.maxHp) * 100} color="red" colorsEnabled={colorsEnabled} />
            </Box>
            <Box>
              <Text>XP: </Text>
              <ProgressBar value={(character.exp / character.toNextLevel) * 100} color="yellow" colorsEnabled={colorsEnabled} />
            </Box>
            {dueToday && (
              <Text dimColor={colorsEnabled}>
                Due today: {dueToday.done}/{dueToday.total} dailies done
              </Text>
            )}
          </>
        )}
      </Box>

      <Box marginTop={1} flexDirection="column">
        {MENU_ITEMS.map((item, index) => (
          <Text key={item.key} color={index === cursor ? c(colorsEnabled, "cyan") : undefined} inverse={index === cursor}>
            {`[${item.key.toUpperCase()}] ${item.icon}  ${item.label}`}
          </Text>
        ))}
        <Text>{"[Q]    Exit"}</Text>
      </Box>

      <Box marginTop={1}>
        <Text dimColor={colorsEnabled}>↑/↓ move · Enter select · S settings · ? help · Q exit</Text>
      </Box>
    </Box>
  );
}
