import React from "react";
import { Box, Text, useInput } from "ink";
import { c } from "../format.js";

interface Props {
  colorsEnabled: boolean;
  onBack: () => void;
}

const SHORTCUTS: [string, string][] = [
  ["A-E", "jump to Tasks/Habits/Dailies/Rewards/Character"],
  ["S", "Settings"],
  ["?", "this help screen"],
  ["Q / Esc", "back / exit"],
  ["↑ / ↓", "move selection"],
  ["Enter", "act on selected item"],
  ["R", "refresh current list"],
  ["Y / N", "confirm / cancel an action"],
  ["+ / -", "score a two-way habit"],
];

export function HelpScreen({ colorsEnabled, onBack }: Props) {
  useInput(() => onBack());

  return (
    <Box flexDirection="column" borderStyle="round" borderColor={c(colorsEnabled, "cyan")} paddingX={2} paddingY={1} width={50}>
      <Text bold color={c(colorsEnabled, "cyan")}>
        Keyboard Shortcuts
      </Text>

      <Box marginTop={1} flexDirection="column">
        {SHORTCUTS.map(([key, desc]) => (
          <Text key={key}>
            <Text color={c(colorsEnabled, "yellow")}>{key.padEnd(8)}</Text>
            {desc}
          </Text>
        ))}
      </Box>

      <Box marginTop={1}>
        <Text dimColor={colorsEnabled}>Press any key to go back</Text>
      </Box>
    </Box>
  );
}
