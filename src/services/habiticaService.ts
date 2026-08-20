import { HabiticaApiClient } from "../api/client.js";
import type {
  HabiticaScoreResponse,
  HabiticaTaskResponse,
  HabiticaTaskType,
  HabiticaUserResponse,
} from "../api/types.js";
import {
  toCharacter,
  toScoreResult,
  toTask,
  type Character,
  type Daily,
  type Habit,
  type Reward,
  type ScoreResult,
  type Task,
  type Todo,
} from "../domain/models.js";

const TASK_TYPE_QUERY: Record<HabiticaTaskType, string> = {
  habit: "habits",
  daily: "dailys",
  todo: "todos",
  reward: "rewards",
};

export class HabiticaService {
  constructor(private readonly client: HabiticaApiClient = new HabiticaApiClient()) {}

  async getCharacter(): Promise<Character> {
    const user = await this.client.get<HabiticaUserResponse>("/user");
    return toCharacter(user);
  }

  async getTasks(type: "habit"): Promise<Habit[]>;
  async getTasks(type: "daily"): Promise<Daily[]>;
  async getTasks(type: "todo"): Promise<Todo[]>;
  async getTasks(type: "reward"): Promise<Reward[]>;
  async getTasks(type: HabiticaTaskType): Promise<Task[]> {
    const query = TASK_TYPE_QUERY[type];
    const raw = await this.client.get<HabiticaTaskResponse[]>(`/tasks/user?type=${query}`);
    return raw.map(toTask);
  }

  async scoreTask(taskId: string, direction: "up" | "down"): Promise<ScoreResult> {
    const raw = await this.client.post<HabiticaScoreResponse>(`/tasks/${taskId}/score/${direction}`);
    return toScoreResult(raw);
  }
}
