import { ipcMain } from "electron";
import { habiticaManager } from "../habiticaManager.js";
import { hasStoredCredentials } from "../credentialsStore.js";
import { IpcChannel } from "../../shared/ipc-contract.js";
import { startHabiticaPolling } from "./habiticaHandlers.js";
import type { BrowserWindow } from "electron";

export function registerCredentialHandlers(win: BrowserWindow, pollIntervalMs: number): void {
  ipcMain.handle(IpcChannel.CredentialsHasStored, async () => hasStoredCredentials());

  ipcMain.handle(IpcChannel.CredentialsSave, async (_event, userId: string, apiToken: string) => {
    const result = await habiticaManager.verifyAndSave(userId, apiToken);
    if (result.ok) {
      startHabiticaPolling(win, pollIntervalMs);
    }
    return result;
  });

  ipcMain.handle(IpcChannel.CredentialsSaveFromEnv, async () => {
    const result = await habiticaManager.verifyAndSave(
      process.env.HABITICA_USER_ID ?? "",
      process.env.HABITICA_API_TOKEN ?? ""
    );
    if (result.ok) {
      startHabiticaPolling(win, pollIntervalMs);
    }
    return result;
  });

  ipcMain.handle(IpcChannel.CredentialsClear, async () => {
    habiticaManager.clear();
  });
}
