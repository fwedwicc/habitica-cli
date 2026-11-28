import { useEffect } from "react";
import { useHabiticaData } from "../../state/HabiticaDataContext.js";
import { PanelHeader } from "./PanelHeader.js";
import { ScoreFeedback } from "../ScoreFeedback.js";

export function HabitsPanel({ onBack }: { onBack: () => void }) {
  const { tasks, loadTasks, loadingTasks, score, feedback } = useHabiticaData();

  useEffect(() => {
    void loadTasks("habit");
  }, [loadTasks]);

  return (
    <div className="panel">
      <ScoreFeedback feedback={feedback} />
      <PanelHeader title="Habits" onBack={onBack} />
      <div className="panel-list">
        {tasks.habit.length === 0 && loadingTasks !== "habit" && (
          <div className="panel-empty">No habits yet.</div>
        )}
        {tasks.habit.map((habit) => (
          <div className="task-row" key={habit.id}>
            <div className="task-row-text">
              <div className="task-row-title">{habit.text}</div>
              {(habit.counterUp > 0 || habit.counterDown > 0) && (
                <div className="task-row-meta">
                  +{habit.counterUp} / -{habit.counterDown}
                </div>
              )}
            </div>
            {habit.downEnabled && (
              <button
                className="score-button score-button--down"
                onClick={() => void score("habit", habit, "down")}
                aria-label="Score down"
              >
                −
              </button>
            )}
            {habit.upEnabled && (
              <button
                className="score-button score-button--up"
                onClick={() => void score("habit", habit, "up")}
                aria-label="Score up"
              >
                +
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
