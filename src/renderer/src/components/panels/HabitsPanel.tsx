import { useEffect } from "react";
import { useHabiticaData } from "../../state/HabiticaDataContext.js";
import { DragScrollList } from "../DragScrollList.js";

export function HabitsPanel() {
  const { tasks, loadTasks, loadingTasks, score } = useHabiticaData();

  useEffect(() => {
    void loadTasks("habit");
  }, [loadTasks]);

  return (
    <DragScrollList className="panel-list">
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
            <div className="habit-row-title">{habit.text}</div>
            {habit.notes && <div className="habit-row-notes">{habit.notes}</div>}
            {(habit.counterUp > 0 || habit.counterDown > 0) && (
              <div className="habit-row-counter">
                ▶▶ +{habit.counterUp} | {habit.counterDown}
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
    </DragScrollList>
  );
}
