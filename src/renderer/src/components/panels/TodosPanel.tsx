import { useEffect } from "react";
import { useHabiticaData } from "../../state/HabiticaDataContext.js";
import { PanelHeader } from "./PanelHeader.js";
import { ScoreFeedback } from "../ScoreFeedback.js";

export function TodosPanel({ onBack }: { onBack: () => void }) {
  const { tasks, loadTasks, loadingTasks, score, feedback } = useHabiticaData();

  useEffect(() => {
    void loadTasks("todo");
  }, [loadTasks]);

  return (
    <div className="panel">
      <ScoreFeedback feedback={feedback} />
      <PanelHeader title="To-Dos" onBack={onBack} />
      <div className="panel-list">
        {tasks.todo.length === 0 && loadingTasks !== "todo" && (
          <div className="panel-empty">Nothing to do. Nice.</div>
        )}
        {tasks.todo.map((todo) => (
          <div className="task-row" key={todo.id}>
            <button
              className={`check-button${todo.completed ? " check-button--done" : ""}`}
              onClick={() => !todo.completed && void score("todo", todo, "up")}
              aria-label={todo.completed ? "Completed" : "Mark complete"}
            >
              {todo.completed ? "✓" : ""}
            </button>
            <div className="task-row-text">
              <div className="task-row-title">{todo.text}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
