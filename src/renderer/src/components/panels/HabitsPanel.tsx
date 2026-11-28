import { useEffect } from "react";
import { useHabiticaData } from "../../state/HabiticaDataContext.js";

export function HabitsPanel() {
  const { tasks, loadTasks, loadingTasks, score } = useHabiticaData();

  useEffect(() => {
    void loadTasks("habit");
  }, [loadTasks]);

  return (
    <div className="panel-list">
      {tasks.habit.length === 0 && loadingTasks !== "habit" && (
        <div className="panel-empty">No habits yet.</div>
      )}
      {tasks.habit.map((habit) => (
        <div className="habit-row" key={habit.id}>
          {habit.upEnabled && (
            <button
              className="habit-edge habit-edge--up"
              onClick={() => void score("habit", habit, "up")}
              aria-label="Score up"
            >
              +
            </button>
          )}
          <div className="habit-row-content">
            <div className="task-row-title">{habit.text}</div>
            {(habit.counterUp > 0 || habit.counterDown > 0) && (
              <div className="task-row-meta">
                +{habit.counterUp} / -{habit.counterDown}
              </div>
            )}
          </div>
          {habit.downEnabled && (
            <button
              className="habit-edge habit-edge--down"
              onClick={() => void score("habit", habit, "down")}
              aria-label="Score down"
            >
              −
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
