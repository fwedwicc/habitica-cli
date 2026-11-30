import { contextBridge, ipcRenderer } from "electron";
import { IpcChannel } from "../shared/ipc-contract.js";
import type {
  AppApi,
  AppSettings,
  Character,
  CredentialsApi,
  CredentialsResult,
  HabiticaApi,
  HabiticaTaskKind,
  PreloadApi,
  Rect,
  ScoreDirection,
  ScoreResult,
  SettingsApi,
  Task,
  WindowApi,
  WorkAreaBounds,
} from "../shared/ipc-contract.js";

const habitica: HabiticaApi = {
  getCharacter: () => ipcRenderer.invoke(IpcChannel.HabiticaGetCharacter) as Promise<Character>,
  getTasks: (kind: HabiticaTaskKind) =>
    ipcRenderer.invoke(IpcChannel.HabiticaGetTasks, kind) as Promise<Task[]>,
  scoreTask: (kind: HabiticaTaskKind, task: Task, direction: ScoreDirection) =>
    ipcRenderer.invoke(IpcChannel.HabiticaScoreTask, kind, task, direction) as Promise<ScoreResult>,
  onCharacterUpdated: (cb) => {
    const listener = (_event: unknown, character: Character) => cb(character);
    ipcRenderer.on(IpcChannel.HabiticaCharacterUpdated, listener);
    return () => ipcRenderer.removeListener(IpcChannel.HabiticaCharacterUpdated, listener);
  },
  onTasksUpdated: (cb) => {
    const listener = (_event: unknown, kind: HabiticaTaskKind, tasks: Task[]) => cb(kind, tasks);
    ipcRenderer.on(IpcChannel.HabiticaTasksUpdated, listener);
    return () => ipcRenderer.removeListener(IpcChannel.HabiticaTasksUpdated, listener);
  },
  onError: (cb) => {
    const listener = (_event: unknown, message: string) => cb(message);
    ipcRenderer.on(IpcChannel.HabiticaError, listener);
    return () => ipcRenderer.removeListener(IpcChannel.HabiticaError, listener);
  },
};

const credentials: CredentialsApi = {
  hasStored: () => ipcRenderer.invoke(IpcChannel.CredentialsHasStored) as Promise<boolean>,
  save: (userId: string, apiToken: string) =>
    ipcRenderer.invoke(IpcChannel.CredentialsSave, userId, apiToken) as Promise<CredentialsResult>,
  saveFromEnv: () => ipcRenderer.invoke(IpcChannel.CredentialsSaveFromEnv) as Promise<CredentialsResult>,
  clear: () => ipcRenderer.invoke(IpcChannel.CredentialsClear) as Promise<void>,
};

const settings: SettingsApi = {
  get: () => ipcRenderer.invoke(IpcChannel.SettingsGet) as Promise<AppSettings>,
  set: (partial: Partial<AppSettings>) =>
    ipcRenderer.invoke(IpcChannel.SettingsSet, partial) as Promise<AppSettings>,
};

const windowApi: WindowApi = {
  moveTo: (x: number, y: number) => ipcRenderer.send(IpcChannel.WindowMoveTo, x, y),
  setBounds: (x: number, y: number, width: number, height: number) =>
    ipcRenderer.send(IpcChannel.WindowSetBounds, x, y, width, height),
  getWorkArea: () => ipcRenderer.invoke(IpcChannel.WindowGetWorkArea) as Promise<WorkAreaBounds>,
  getRect: () => ipcRenderer.invoke(IpcChannel.WindowGetRect) as Promise<Rect>,
  getDisplayWorkAreaForPoint: (x: number, y: number) =>
    ipcRenderer.invoke(IpcChannel.ScreenGetDisplayForPoint, x, y) as Promise<WorkAreaBounds>,
};

const appApi: AppApi = {
  quit: () => ipcRenderer.send(IpcChannel.AppQuit),
  openHabiticaSettings: () => ipcRenderer.send(IpcChannel.AppOpenHabiticaSettings),
};

const api: PreloadApi = { habitica, credentials, settings, window: windowApi, app: appApi };

contextBridge.exposeInMainWorld("api", api);
