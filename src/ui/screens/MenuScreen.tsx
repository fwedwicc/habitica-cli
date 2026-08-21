import React, { useEffect, useState } from "react";
import { Box, Text, useInput } from "ink";
import { HabiticaApiError } from "../../api/client.js";
import type { Character } from "../../domain/models.js";
import type { HabiticaService } from "../../services/habiticaService.js";
import type { Screen } from "../App.js";
import { ProgressBar } from "../components/ProgressBar.js";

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
}

export function MenuScreen({ service, onNavigate, onExit }: Props) {
  const [character, setCharacter] = useState<Character | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    service
      .getCharacter()
      .then((c) => {
        if (!cancelled) {
          setCharacter(c);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof HabiticaApiError ? err.message : String(err));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [service]);

  useInput((input, key) => {
    const lower = input.toLowerCase();
    if (lower === "q") {
      onExit();
      return;
    }
    const hotkeyItem = MENU_ITEMS.find((item) => item.key === lower);
    if (hotkeyItem) {
      onNavigate(hotkeyItem.screen);
      return;
    }
    if (key.downArrow) setCursor((c) => (c + 1) % MENU_ITEMS.length);
    if (key.upArrow) setCursor((c) => (c - 1 + MENU_ITEMS.length) % MENU_ITEMS.length);
    if (key.return) {
      const item = MENU_ITEMS[cursor];
      if (item) onNavigate(item.screen);
    }
  });

  return (
    <Box flexDirection="column" borderStyle="round" borderColor="cyan" paddingX={2} paddingY={1} width={50}>
      <Box justifyContent="center">
        <Text bold color="cyan">
          ⚔ HABITICA CLI
        </Text>
      </Box>

      <Box marginTop={1} flexDirection="column">
        {loading && <Text dimColor>Loading character...</Text>}
        {error && <Text color="red">Error: {error}</Text>}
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
              <ProgressBar value={(character.hp / character.maxHp) * 100} color="red" />
            </Box>
            <Box>
              <Text>XP: </Text>
              <ProgressBar value={(character.exp / character.toNextLevel) * 100} color="yellow" />
            </Box>
          </>
        )}
      </Box>

      <Box marginTop={1} flexDirection="column">
        {MENU_ITEMS.map((item, index) => (
          <Text key={item.key} color={index === cursor ? "cyan" : undefined} inverse={index === cursor}>
            {`[${item.key.toUpperCase()}] ${item.icon}  ${item.label}`}
          </Text>
        ))}
        <Text>{"[Q]    Exit"}</Text>
      </Box>

      <Box marginTop={1}>
        <Text dimColor>↑/↓ move · Enter select · letter keys jump · Q exit</Text>
      </Box>
    </Box>
  );
}
