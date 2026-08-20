import type { Task } from "../../domain/models.js";

function renderLine(task: Task): string {
  switch (task.type) {
    case "habit": {
      const dir = [task.upEnabled ? "+" : null, task.downEnabled ? "-" : null]
        .filter(Boolean)
        .join("/");
      return `[${dir}] ${task.text}  (up: ${task.counterUp}, down: ${task.counterDown})`;
    }
    case "daily": {
      const box = task.completed ? "[x]" : "[ ]";
      const due = task.isDue ? "due today" : "not due";
      return `${box} ${task.text}  (streak: ${task.streak}, ${due})`;
    }
    case "todo": {
      const box = task.completed ? "[x]" : "[ ]";
      return `${box} ${task.text}`;
    }
    case "reward": {
      return `(${task.cost}g) ${task.text}`;
    }
  }
}

export function renderTaskList(title: string, tasks: Task[]): string {
  if (tasks.length === 0) {
    return `${title}\n\n  (nothing here)`;
  }
  const lines = tasks.map((t) => `  ${renderLine(t)}`);
  return `${title}\n\n${lines.join("\n")}`;
}
