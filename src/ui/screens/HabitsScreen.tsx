import React, { useCallback, useEffect, useState } from "react";
import { Box, Text, useInput } from "ink";
import { HabiticaApiError } from "../../api/client.js";
import { scoreHabit } from "../../commands/scoreHabit.js";
import type { Habit } from "../../domain/models.js";
import type { HabiticaService } from "../../services/habiticaService.js";
import { c, formatScoreResult } from "../format.js";

type Mode = "loading" | "list" | "direction" | "acting" | "result" | "error";

interface Props {
  service: HabiticaService;
  onBack: () => void;
  colorsEnabled: boolean;
}

const VISIBLE_ROWS = 10;

function renderHabitLabel(habit: Habit): string {
  const dir = [habit.upEnabled ? "+" : null, habit.downEnabled ? "-" : null].filter(Boolean).join("/");
  return `[${dir}] ${habit.text}  (up: ${habit.counterUp}, down: ${habit.counterDown})`;
}

export function HabitsScreen({ service, onBack, colorsEnabled }: Props) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [mode, setMode] = useState<Mode>("loading");
  const [cursor, setCursor] = useState(0);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setMode("loading");
    setErrorMessage(null);
    try {
      const result = await service.getTasks("habit");
      setHabits(result);
      setCursor(0);
      setScrollOffset(0);
      setMode("list");
    } catch (err) {
      setErrorMessage(err instanceof HabiticaApiError ? err.message : String(err));
      setMode("error");
    }
  }, [service]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (cursor < scrollOffset) setScrollOffset(cursor);
    else if (cursor >= scrollOffset + VISIBLE_ROWS) setScrollOffset(cursor - VISIBLE_ROWS + 1);
  }, [cursor, scrollOffset]);

  const selected = habits[cursor];

  async function score(direction: "up" | "down") {
    if (!selected) return;
    setMode("acting");
    try {
      const result = await scoreHabit(service, selected, direction);
      setMessage(
        `Scored "${selected.text}" (${direction === "up" ? "+" : "-"})!  ${formatScoreResult(result)}`
      );
      setMode("result");
    } catch (err) {
      setErrorMessage(err instanceof HabiticaApiError ? err.message : String(err));
      setMode("error");
    }
  }

  useInput((input, key) => {
    const lower = input.toLowerCase();

    if (mode === "list") {
      if (lower === "q" || key.escape) return onBack();
      if (lower === "r") return void load();
      if (key.downArrow) setCursor((cur) => Math.min(cur + 1, Math.max(habits.length - 1, 0)));
      if (key.upArrow) setCursor((cur) => Math.max(cur - 1, 0));
      if (key.return && selected) {
        if (selected.upEnabled && selected.downEnabled) setMode("direction");
        else if (selected.upEnabled) void score("up");
        else if (selected.downEnabled) void score("down");
      }
      return;
    }

    if (mode === "direction") {
      if (input === "+" || key.rightArrow) void score("up");
      else if (input === "-" || key.leftArrow) void score("down");
      else if (key.escape) setMode("list");
      return;
    }

    if (mode === "result" || mode === "error") {
      void load();
    }
  });

  const visible = habits.slice(scrollOffset, scrollOffset + VISIBLE_ROWS);

  return (
    <Box flexDirection="column" borderStyle="round" borderColor={c(colorsEnabled, "cyan")} paddingX={2} paddingY={1} width={56}>
      <Text bold color={c(colorsEnabled, "cyan")}>
        Habits
      </Text>

      <Box marginTop={1} flexDirection="column">
        {mode === "loading" && <Text dimColor={colorsEnabled}>Loading...</Text>}

        {mode === "error" && (
          <>
            <Text color={c(colorsEnabled, "red")}>Error: {errorMessage}</Text>
            <Text dimColor={colorsEnabled}>Press any key to retry</Text>
          </>
        )}

        {mode !== "loading" && mode !== "error" && (
          <>
            {scrollOffset > 0 && <Text dimColor={colorsEnabled}>▲ more above</Text>}
            {habits.length === 0 && <Text dimColor={colorsEnabled}>(no habits)</Text>}
            {visible.map((habit, i) => {
              const index = scrollOffset + i;
              const isCursor = index === cursor;
              return (
                <Text key={habit.id} inverse={isCursor} color={isCursor ? c(colorsEnabled, "cyan") : undefined}>
                  {`${isCursor ? "❯ " : "  "}${renderHabitLabel(habit)}`}
                </Text>
              );
            })}
            {scrollOffset + VISIBLE_ROWS < habits.length && <Text dimColor={colorsEnabled}>▼ more below</Text>}
          </>
        )}

        {mode === "direction" && selected && (
          <Box marginTop={1}>
            <Text color={c(colorsEnabled, "yellow")}>{`"${selected.text}" — score + or -?`}</Text>
          </Box>
        )}

        {mode === "acting" && (
          <Box marginTop={1}>
            <Text dimColor={colorsEnabled}>Working...</Text>
          </Box>
        )}

        {mode === "result" && message && (
          <Box marginTop={1}>
            <Text color={c(colorsEnabled, "green")}>{message}</Text>
          </Box>
        )}
      </Box>

      <Box marginTop={1}>
        <Text dimColor={colorsEnabled}>
          {mode === "list" && "↑/↓ move · Enter score · R refresh · Q/Esc back"}
          {mode === "direction" && "+ up · - down · Esc cancel"}
          {mode === "result" && "Press any key to continue"}
          {mode === "error" && "Press any key to retry"}
        </Text>
      </Box>
    </Box>
  );
}
