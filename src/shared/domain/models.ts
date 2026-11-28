import type {
  HabiticaScoreResponse,
  HabiticaStats,
  HabiticaTaskResponse,
  HabiticaUserResponse,
} from "../../main/api/types.js";

export interface Character {
  name: string;
  level: number;
  className: string;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  exp: number;
  toNextLevel: number;
  gold: number;
}

export interface Habit {
  type: "habit";
  id: string;
  text: string;
  notes: string;
  upEnabled: boolean;
  downEnabled: boolean;
  counterUp: number;
  counterDown: number;
}

export interface Daily {
  type: "daily";
  id: string;
  text: string;
  notes: string;
  completed: boolean;
  isDue: boolean;
  streak: number;
}

export interface Todo {
  type: "todo";
  id: string;
  text: string;
  notes: string;
  completed: boolean;
}

export interface Reward {
  type: "reward";
  id: string;
  text: string;
  notes: string;
  cost: number;
}

export type Task = Habit | Daily | Todo | Reward;

export interface ScoreResult {
  delta: number;
  hp: number;
  exp: number;
  gold: number;
  level: number;
}

export function toScoreResult(raw: HabiticaScoreResponse): ScoreResult {
  return {
    delta: raw.delta,
    hp: Math.round(raw.hp),
    exp: raw.exp,
    gold: Math.floor(raw.gp),
    level: raw.lvl,
  };
}

export function toCharacter(user: HabiticaUserResponse): Character {
  const stats: HabiticaStats = user.stats;
  return {
    name: user.profile.name,
    level: stats.lvl,
    className: stats.class,
    hp: Math.round(stats.hp),
    maxHp: stats.maxHealth,
    mp: Math.round(stats.mp),
    maxMp: stats.maxMP,
    exp: stats.exp,
    toNextLevel: stats.toNextLevel,
    gold: Math.floor(stats.gp),
  };
}

export function toTask(raw: HabiticaTaskResponse): Task {
  switch (raw.type) {
    case "habit":
      return {
        type: "habit",
        id: raw._id,
        text: raw.text,
        notes: raw.notes,
        upEnabled: raw.up ?? false,
        downEnabled: raw.down ?? false,
        counterUp: raw.counterUp ?? 0,
        counterDown: raw.counterDown ?? 0,
      };
    case "daily":
      return {
        type: "daily",
        id: raw._id,
        text: raw.text,
        notes: raw.notes,
        completed: raw.completed ?? false,
        isDue: raw.isDue ?? false,
        streak: raw.streak ?? 0,
      };
    case "todo":
      return {
        type: "todo",
        id: raw._id,
        text: raw.text,
        notes: raw.notes,
        completed: raw.completed ?? false,
      };
    case "reward":
      return {
        type: "reward",
        id: raw._id,
        text: raw.text,
        notes: raw.notes,
        cost: raw.value,
      };
  }
}
