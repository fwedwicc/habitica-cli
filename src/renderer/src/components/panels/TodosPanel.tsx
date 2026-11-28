import { useEffect } from "react";
import { useHabiticaData } from "../../state/HabiticaDataContext.js";
import { DragScrollList } from "../DragScrollList.js";

export function TodosPanel() {
  const { tasks, loadTasks, loadingTasks, score } = useHabiticaData();

  useEffect(() => {
    void loadTasks("todo");
  }, [loadTasks]);

  return (
    <DragScrollList className="panel-list">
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
    </DragScrollList>
  );
}
