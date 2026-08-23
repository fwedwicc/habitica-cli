import React, { useCallback, useEffect, useState } from "react";
import { Box, Text, useInput } from "ink";
import { HabiticaApiError } from "../../api/client.js";
import { buyReward } from "../../commands/buyReward.js";
import { completeDaily } from "../../commands/completeDaily.js";
import { completeTodo } from "../../commands/completeTodo.js";
import type { Daily, Reward, ScoreResult, Todo } from "../../domain/models.js";
import type { HabiticaService } from "../../services/habiticaService.js";
import { c, formatScoreResult } from "../format.js";

type TaskKind = "todo" | "daily" | "reward";
type ActionableTask = Todo | Daily | Reward;
type Mode = "loading" | "list" | "confirm" | "acting" | "result" | "error";

interface Props {
  service: HabiticaService;
  taskType: TaskKind;
  title: string;
  onBack: () => void;
  colorsEnabled: boolean;
}

const VISIBLE_ROWS = 10;

function renderItemLabel(task: ActionableTask, taskType: TaskKind): string {
  if (taskType === "reward") {
    const r = task as Reward;
    return `${r.text}  (${r.cost}g)`;
  }
  if (taskType === "daily") {
    const d = task as Daily;
    return `${d.text}  (streak: ${d.streak}${d.isDue ? ", due today" : ""})`;
  }
  return task.text;
}

function confirmMessage(task: ActionableTask, taskType: TaskKind, gold: number | null): string {
  if (taskType === "reward") {
    const r = task as Reward;
    if (gold !== null && r.cost > gold) {
      return `You have ${gold}g but "${r.text}" costs ${r.cost}g. Buy anyway? (y/n)`;
    }
    return `Buy "${r.text}" for ${r.cost}g? (y/n)`;
  }
  return `Mark "${task.text}" as complete? (y/n)`;
}

function verbFor(taskType: TaskKind): string {
  return taskType === "reward" ? "Purchased" : "Completed";
}

export function TaskListScreen({ service, taskType, title, onBack, colorsEnabled }: Props) {
  const [tasks, setTasks] = useState<ActionableTask[]>([]);
  const [gold, setGold] = useState<number | null>(null);
  const [mode, setMode] = useState<Mode>("loading");
  const [cursor, setCursor] = useState(0);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setMode("loading");
    setErrorMessage(null);
    try {
      if (taskType === "reward") {
        const [rewards, character] = await Promise.all([service.getTasks("reward"), service.getCharacter()]);
        setTasks(rewards);
        setGold(character.gold);
      } else if (taskType === "daily") {
        const dailies = await service.getTasks("daily");
        setTasks(dailies.filter((d) => !d.completed));
      } else {
        const todos = await service.getTasks("todo");
        setTasks(todos.filter((t) => !t.completed));
      }
      setCursor(0);
      setScrollOffset(0);
      setMode("list");
    } catch (err) {
      setErrorMessage(err instanceof HabiticaApiError ? err.message : String(err));
      setMode("error");
    }
  }, [service, taskType]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (cursor < scrollOffset) setScrollOffset(cursor);
    else if (cursor >= scrollOffset + VISIBLE_ROWS) setScrollOffset(cursor - VISIBLE_ROWS + 1);
  }, [cursor, scrollOffset]);

  const selected = tasks[cursor];

  async function act() {
    if (!selected) return;
    setMode("acting");
    try {
      let result: ScoreResult;
      if (taskType === "todo") result = await completeTodo(service, selected as Todo);
      else if (taskType === "daily") result = await completeDaily(service, selected as Daily);
      else result = await buyReward(service, selected as Reward);
      setMessage(`${verbFor(taskType)} "${selected.text}"!  ${formatScoreResult(result)}`);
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
      if (key.downArrow) setCursor((cur) => Math.min(cur + 1, Math.max(tasks.length - 1, 0)));
      if (key.upArrow) setCursor((cur) => Math.max(cur - 1, 0));
      if (key.return && selected) setMode("confirm");
      return;
    }

    if (mode === "confirm") {
      if (lower === "y") void act();
      else if (lower === "n" || key.escape) setMode("list");
      return;
    }

    if (mode === "result" || mode === "error") {
      void load();
    }
  });

  const visible = tasks.slice(scrollOffset, scrollOffset + VISIBLE_ROWS);

  return (
    <Box flexDirection="column" borderStyle="round" borderColor={c(colorsEnabled, "cyan")} paddingX={2} paddingY={1} width={56}>
      <Text bold color={c(colorsEnabled, "cyan")}>
        {title}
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
            {tasks.length === 0 && <Text dimColor={colorsEnabled}>(nothing to act on)</Text>}
            {visible.map((task, i) => {
              const index = scrollOffset + i;
              const isCursor = index === cursor;
              return (
                <Text key={task.id} inverse={isCursor} color={isCursor ? c(colorsEnabled, "cyan") : undefined}>
                  {`${isCursor ? "❯ " : "  "}${renderItemLabel(task, taskType)}`}
                </Text>
              );
            })}
            {scrollOffset + VISIBLE_ROWS < tasks.length && <Text dimColor={colorsEnabled}>▼ more below</Text>}
          </>
        )}

        {mode === "confirm" && selected && (
          <Box marginTop={1}>
            <Text color={c(colorsEnabled, "yellow")}>{confirmMessage(selected, taskType, gold)}</Text>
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
          {mode === "list" && "↑/↓ move · Enter act · R refresh · Q/Esc back"}
          {mode === "confirm" && "Y confirm · N cancel"}
          {mode === "result" && "Press any key to continue"}
          {mode === "error" && "Press any key to retry"}
        </Text>
      </Box>
    </Box>
  );
}
