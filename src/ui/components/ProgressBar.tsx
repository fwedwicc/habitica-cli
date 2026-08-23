import React from "react";
import { Text } from "ink";

interface ProgressBarProps {
  value: number;
  width?: number;
  color?: string;
  colorsEnabled?: boolean;
}

export function ProgressBar({ value, width = 16, color = "green", colorsEnabled = true }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const filled = Math.round((clamped / 100) * width);
  const empty = width - filled;
  const barColor = colorsEnabled ? color : undefined;

  return (
    <Text>
      <Text color={barColor}>{"█".repeat(filled)}</Text>
      <Text dimColor={colorsEnabled}>{"░".repeat(empty)}</Text>
      {" "}
      {Math.round(clamped)}%
    </Text>
  );
}
