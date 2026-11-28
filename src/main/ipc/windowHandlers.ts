import { app, ipcMain, shell, type BrowserWindow } from "electron";
import { IpcChannel } from "../../shared/ipc-contract.js";
import { workAreaForPoint } from "../windowManager.js";

const HABITICA_API_SETTINGS_URL = "https://habitica.com/user/settings/api";

export function registerWindowHandlers(win: BrowserWindow): void {
  ipcMain.on(IpcChannel.WindowMoveTo, (_event, x: number, y: number) => {
    if (win.isDestroyed()) return;
    win.setPosition(Math.round(x), Math.round(y));
  });

  ipcMain.on(IpcChannel.WindowSetBounds, (_event, x: number, y: number, width: number, height: number) => {
    if (win.isDestroyed()) return;
    win.setBounds({ x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) });
  });

  ipcMain.handle(IpcChannel.ScreenGetDisplayForPoint, async (_event, x: number, y: number) => {
    return workAreaForPoint({ x, y });
  });

  ipcMain.handle(IpcChannel.WindowGetWorkArea, async () => {
    const bounds = win.getBounds();
    return workAreaForPoint({ x: bounds.x, y: bounds.y });
  });

  ipcMain.handle(IpcChannel.WindowGetRect, async () => {
    return win.getBounds();
  });

  ipcMain.on(IpcChannel.AppQuit, () => {
    app.quit();
  });

  ipcMain.on(IpcChannel.AppOpenHabiticaSettings, () => {
    void shell.openExternal(HABITICA_API_SETTINGS_URL);
  });
}
