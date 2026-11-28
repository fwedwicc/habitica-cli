import { useEffect } from "react";
import { useHabiticaData } from "../../state/HabiticaDataContext.js";
import { PanelHeader } from "./PanelHeader.js";
import { ScoreFeedback } from "../ScoreFeedback.js";

export function RewardsPanel({ onBack }: { onBack: () => void }) {
  const { tasks, loadTasks, loadingTasks, score, feedback, character } = useHabiticaData();

  useEffect(() => {
    void loadTasks("reward");
  }, [loadTasks]);

  const gold = character?.gold ?? 0;

  return (
    <div className="panel">
      <ScoreFeedback feedback={feedback} />
      <PanelHeader title="Rewards" onBack={onBack} />
      <div className="panel-list">
        {tasks.reward.length === 0 && loadingTasks !== "reward" && (
          <div className="panel-empty">No rewards yet.</div>
        )}
        {tasks.reward.map((reward) => (
          <div className="task-row" key={reward.id}>
            <div className="task-row-text">
              <div className="task-row-title">{reward.text}</div>
            </div>
            <button
              className="buy-button"
              disabled={reward.cost > gold}
              onClick={() => void score("reward", reward, "up")}
            >
              🪙 {reward.cost}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
