import { AnimatePresence, motion } from "motion/react";
import type { Feedback } from "../state/HabiticaDataContext.js";
import "../styles/scoreFeedback.css";

export function ScoreFeedback({ feedback }: { feedback: Feedback | null }) {
  return (
    <div className="score-feedback-host">
      <AnimatePresence>
        {feedback && (
          <motion.div
            key={feedback.id}
            className="score-feedback"
            initial={{ opacity: 0, scale: 0.7, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: -4 }}
            transition={{ type: "spring", stiffness: 500, damping: 28 }}
          >
            {feedback.result.delta > 0 ? "+" : ""}
            {feedback.result.delta.toFixed(1)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
