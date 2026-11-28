import { ipcMain, type BrowserWindow } from "electron";
import { habiticaManager } from "../habiticaManager.js";
import { scoreHabit } from "../commands/scoreHabit.js";
import { completeDaily } from "../commands/completeDaily.js";
import { completeTodo } from "../commands/completeTodo.js";
import { buyReward } from "../commands/buyReward.js";
import { IpcChannel, type HabiticaTaskKind, type ScoreDirection } from "../../shared/ipc-contract.js";
import type { Habit, Daily, Todo, Reward } from "../../shared/domain/models.js";

let pollTimer: NodeJS.Timeout | null = null;

export function registerHabiticaHandlers(): void {
  ipcMain.handle(IpcChannel.HabiticaGetCharacter, async () => {
    return habiticaManager.requireService().getCharacter();
  });

  ipcMain.handle(IpcChannel.HabiticaGetTasks, async (_event, kind: HabiticaTaskKind) => {
    const service = habiticaManager.requireService();
    switch (kind) {
      case "habit":
        return service.getTasks("habit");
      case "daily":
        return service.getTasks("daily");
      case "todo":
        return service.getTasks("todo");
      case "reward":
        return service.getTasks("reward");
    }
  });

  ipcMain.handle(
    IpcChannel.HabiticaScoreTask,
    async (_event, kind: HabiticaTaskKind, task: Habit | Daily | Todo | Reward, direction: ScoreDirection) => {
      const service = habiticaManager.requireService();
      switch (kind) {
        case "habit":
          return scoreHabit(service, task as Habit, direction);
        case "daily":
          return completeDaily(service, task as Daily);
        case "todo":
          return completeTodo(service, task as Todo);
        case "reward":
          return buyReward(service, task as Reward);
      }
    }
  );
}

export function startHabiticaPolling(win: BrowserWindow, intervalMs: number): void {
  stopHabiticaPolling();
  const tick = async () => {
    if (!habiticaManager.isConfigured() || win.isDestroyed()) return;
    try {
      const service = habiticaManager.requireService();
      const character = await service.getCharacter();
      win.webContents.send(IpcChannel.HabiticaCharacterUpdated, character);
    } catch (err) {
      if (!win.isDestroyed()) {
        win.webContents.send(IpcChannel.HabiticaError, (err as Error).message);
      }
    }
  };
  void tick();
  pollTimer = setInterval(tick, intervalMs);
}

export function stopHabiticaPolling(): void {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}
