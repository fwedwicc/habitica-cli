import React from "react";
import { Box, Text, useInput } from "ink";
import { c } from "../format.js";

interface Props {
  colorsEnabled: boolean;
  onToggleColors: () => void;
  onBack: () => void;
}

export function SettingsScreen({ colorsEnabled, onToggleColors, onBack }: Props) {
  useInput((input, key) => {
    const lower = input.toLowerCase();
    if (lower === "q" || key.escape) return onBack();
    if (lower === "c") return onToggleColors();
  });

  return (
    <Box flexDirection="column" borderStyle="round" borderColor={c(colorsEnabled, "cyan")} paddingX={2} paddingY={1} width={50}>
      <Text bold color={c(colorsEnabled, "cyan")}>
        Settings
      </Text>

      <Box marginTop={1} flexDirection="column">
        <Text>Colors: {colorsEnabled ? "on" : "off"}</Text>
      </Box>

      <Box marginTop={1}>
        <Text dimColor={colorsEnabled}>C toggle colors · Q/Esc back</Text>
      </Box>
    </Box>
  );
}
