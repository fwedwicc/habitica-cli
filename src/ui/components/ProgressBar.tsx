import React from "react";
import { Text } from "ink";

interface ProgressBarProps {
  value: number;
  width?: number;
  color?: string;
}

export function ProgressBar({ value, width = 16, color = "green" }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const filled = Math.round((clamped / 100) * width);
  const empty = width - filled;

  return (
    <Text>
      <Text color={color}>{"█".repeat(filled)}</Text>
      <Text dimColor>{"░".repeat(empty)}</Text>
      {" "}
      {Math.round(clamped)}%
    </Text>
  );
}
