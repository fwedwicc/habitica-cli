import type { Character, ScoreResult, Task } from "./domain/models.js";
export type { Character, ScoreResult, Task } from "./domain/models.js";

export const IpcChannel = {
  HabiticaGetCharacter: "habitica:get-character",
  HabiticaGetTasks: "habitica:get-tasks",
  HabiticaScoreTask: "habitica:score-task",
  HabiticaCharacterUpdated: "habitica:character-updated",
  HabiticaTasksUpdated: "habitica:tasks-updated",
  HabiticaError: "habitica:error",

  CredentialsHasStored: "credentials:has-stored",
  CredentialsSave: "credentials:save",
  CredentialsSaveFromEnv: "credentials:save-from-env",
  CredentialsClear: "credentials:clear",

  SettingsGet: "settings:get",
  SettingsSet: "settings:set",

  WindowMoveTo: "window:move-to",
  WindowSetBounds: "window:set-bounds",
  WindowGetWorkArea: "window:get-work-area",
  WindowGetRect: "window:get-rect",
  ScreenGetDisplayForPoint: "screen:get-display-for-point",

  AppQuit: "app:quit",
  AppOpenHabiticaSettings: "app:open-habitica-settings",
} as const;

export type HabiticaTaskKind = "habit" | "daily" | "todo" | "reward";
export type ScoreDirection = "up" | "down";
export type DockEdge = "left" | "right" | "top" | "bottom";

export interface AppSettings {
  dockEdge: DockEdge;
  dockOffset: number;
  pollIntervalMs: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  dockEdge: "right",
  dockOffset: 120,
  pollIntervalMs: 60_000,
};

export interface CredentialsResult {
  ok: boolean;
  message?: string;
}

export interface WorkAreaBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface HabiticaApi {
  getCharacter(): Promise<Character>;
  getTasks(kind: HabiticaTaskKind): Promise<Task[]>;
  scoreTask(kind: HabiticaTaskKind, task: Task, direction: ScoreDirection): Promise<ScoreResult>;
  onCharacterUpdated(cb: (character: Character) => void): () => void;
  onTasksUpdated(cb: (kind: HabiticaTaskKind, tasks: Task[]) => void): () => void;
  onError(cb: (message: string) => void): () => void;
}

export interface CredentialsApi {
  hasStored(): Promise<boolean>;
  save(userId: string, apiToken: string): Promise<CredentialsResult>;
  /** Fixed dev login - verifies and saves the HABITICA_USER_ID/HABITICA_API_TOKEN
   * already sitting in the main process's .env, no typing required. */
  saveFromEnv(): Promise<CredentialsResult>;
  clear(): Promise<void>;
}

export interface SettingsApi {
  get(): Promise<AppSettings>;
  set(partial: Partial<AppSettings>): Promise<AppSettings>;
}

export interface WindowApi {
  moveTo(x: number, y: number): void;
  setBounds(x: number, y: number, width: number, height: number): void;
  getWorkArea(): Promise<WorkAreaBounds>;
  getRect(): Promise<Rect>;
  getDisplayWorkAreaForPoint(x: number, y: number): Promise<WorkAreaBounds>;
}

export interface AppApi {
  quit(): void;
  openHabiticaSettings(): void;
}

export interface PreloadApi {
  habitica: HabiticaApi;
  credentials: CredentialsApi;
  settings: SettingsApi;
  window: WindowApi;
  app: AppApi;
}
