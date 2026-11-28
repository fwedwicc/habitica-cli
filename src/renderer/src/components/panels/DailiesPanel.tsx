import { useEffect } from "react";
import { useHabiticaData } from "../../state/HabiticaDataContext.js";
import { DragScrollList } from "../DragScrollList.js";

export function DailiesPanel() {
  const { tasks, loadTasks, loadingTasks, score } = useHabiticaData();

  useEffect(() => {
    void loadTasks("daily");
  }, [loadTasks]);

  return (
    <DragScrollList className="panel-list">
      {tasks.daily.length === 0 && loadingTasks !== "daily" && (
        <div className="panel-empty">No dailies due.</div>
      )}
      {tasks.daily.map((daily) => (
        <div className="task-row" key={daily.id}>
          <button
            className={`check-button${daily.completed ? " check-button--done" : ""}`}
            onClick={() => !daily.completed && void score("daily", daily, "up")}
            aria-label={daily.completed ? "Completed" : "Mark complete"}
          >
            {daily.completed ? "✓" : ""}
          </button>
          <div className="task-row-text">
            <div className="task-row-title">{daily.text}</div>
            {daily.streak > 0 && <div className="task-row-meta">🔥 {daily.streak} day streak</div>}
          </div>
        </div>
      ))}
    </DragScrollList>
  );
}
