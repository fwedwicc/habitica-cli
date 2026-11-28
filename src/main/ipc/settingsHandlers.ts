import { ipcMain } from "electron";
import { loadSettings, saveSettings } from "../settingsStore.js";
import { IpcChannel, type AppSettings } from "../../shared/ipc-contract.js";

export function registerSettingsHandlers(): void {
  ipcMain.handle(IpcChannel.SettingsGet, async () => loadSettings());

  ipcMain.handle(IpcChannel.SettingsSet, async (_event, partial: Partial<AppSettings>) => {
    const next = { ...loadSettings(), ...partial };
    saveSettings(next);
    return next;
  });
}
