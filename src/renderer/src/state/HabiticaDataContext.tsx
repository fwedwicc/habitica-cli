import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Character, Habit, Daily, Todo, Reward, ScoreResult } from "../../../shared/domain/models.js";
import type { HabiticaTaskKind, ScoreDirection } from "../../../shared/ipc-contract.js";

export interface Feedback {
  id: number;
  result: ScoreResult;
}

interface TaskState {
  habit: Habit[];
  daily: Daily[];
  todo: Todo[];
  reward: Reward[];
}

interface HabiticaDataValue {
  character: Character | null;
  tasks: TaskState;
  loadingTasks: HabiticaTaskKind | null;
  error: string | null;
  feedback: Feedback | null;
  loadTasks: (kind: HabiticaTaskKind) => Promise<void>;
  score: (kind: HabiticaTaskKind, task: Habit | Daily | Todo | Reward, direction: ScoreDirection) => Promise<void>;
  dismissError: () => void;
}

const HabiticaDataContext = createContext<HabiticaDataValue | null>(null);

export function HabiticaDataProvider({ children }: { children: ReactNode }) {
  const [character, setCharacter] = useState<Character | null>(null);
  const [tasks, setTasks] = useState<TaskState>({ habit: [], daily: [], todo: [], reward: [] });
  const [loadingTasks, setLoadingTasks] = useState<HabiticaTaskKind | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const feedbackSeq = useRef(0);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    window.api.habitica
      .getCharacter()
      .then(setCharacter)
      .catch((err: Error) => setError(err.message));

    const offCharacter = window.api.habitica.onCharacterUpdated(setCharacter);
    const offError = window.api.habitica.onError(setError);
    return () => {
      offCharacter();
      offError();
    };
  }, []);

  const loadTasks = useCallback(async (kind: HabiticaTaskKind) => {
    setLoadingTasks(kind);
    try {
      const list = await window.api.habitica.getTasks(kind);
      setTasks((prev) => ({ ...prev, [kind]: list }));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingTasks(null);
    }
  }, []);

  const score = useCallback(
    async (kind: HabiticaTaskKind, task: Habit | Daily | Todo | Reward, direction: ScoreDirection) => {
      try {
        const result = await window.api.habitica.scoreTask(kind, task, direction);
        setCharacter((prev) =>
          prev
            ? { ...prev, hp: result.hp, exp: result.exp, gold: result.gold, level: result.level }
            : prev
        );
        feedbackSeq.current += 1;
        setFeedback({ id: feedbackSeq.current, result });
        if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
        feedbackTimer.current = setTimeout(() => setFeedback(null), 1200);
        await loadTasks(kind);
      } catch (err) {
        setError((err as Error).message);
      }
    },
    [loadTasks]
  );

  const dismissError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({ character, tasks, loadingTasks, error, feedback, loadTasks, score, dismissError }),
    [character, tasks, loadingTasks, error, feedback, loadTasks, score, dismissError]
  );

  return <HabiticaDataContext.Provider value={value}>{children}</HabiticaDataContext.Provider>;
}

export function useHabiticaData(): HabiticaDataValue {
  const ctx = useContext(HabiticaDataContext);
  if (!ctx) throw new Error("useHabiticaData must be used within HabiticaDataProvider");
  return ctx;
}
