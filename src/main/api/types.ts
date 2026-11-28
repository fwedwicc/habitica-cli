/** Raw shapes returned by the Habitica API (subset used by this app). */

export interface HabiticaApiEnvelope<T> {
  success: boolean;
  data: T;
  notifications?: unknown[];
  userV?: number;
  appVersion?: string;
}

export interface HabiticaStats {
  hp: number;
  maxHealth: number;
  mp: number;
  maxMP: number;
  exp: number;
  toNextLevel: number;
  gp: number;
  lvl: number;
  class: string;
}

export interface HabiticaGearEquipped {
  weapon?: string;
  armor?: string;
  head?: string;
  shield?: string;
  back?: string;
  body?: string;
  eyewear?: string;
  headAccessory?: string;
}

export interface HabiticaHairPreferences {
  color: string;
  base: number;
  bangs: number;
  beard: number;
  mustache: number;
  flower: number;
}

export interface HabiticaPreferences {
  size: "slim" | "broad";
  skin: string;
  shirt: string;
  hair: HabiticaHairPreferences;
  background?: string;
}

export interface HabiticaUserResponse {
  _id: string;
  profile: {
    name: string;
  };
  stats: HabiticaStats;
  preferences: HabiticaPreferences;
  items: {
    gear: {
      equipped: HabiticaGearEquipped;
    };
    currentPet?: string;
  };
}

export type HabiticaTaskType = "habit" | "daily" | "todo" | "reward";

export interface HabiticaTaskResponse {
  _id: string;
  text: string;
  notes: string;
  type: HabiticaTaskType;
  priority: number;
  value: number;
  // habit-only
  up?: boolean;
  down?: boolean;
  counterUp?: number;
  counterDown?: number;
  // daily-only
  streak?: number;
  isDue?: boolean;
  // daily/todo
  completed?: boolean;
}

export interface HabiticaScoreResponse {
  delta: number;
  hp: number;
  mp: number;
  exp: number;
  gp: number;
  lvl: number;
}
