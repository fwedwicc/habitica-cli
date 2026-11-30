import { app, BrowserWindow, shell } from "electron";
import { join } from "node:path";
import { collapsedBounds, toWindowBounds, workAreaForPoint } from "./windowManager.js";
import { loadSettings } from "./settingsStore.js";
import { registerHabiticaHandlers, startHabiticaPolling, stopHabiticaPolling } from "./ipc/habiticaHandlers.js";
import { registerCredentialHandlers } from "./ipc/credentialHandlers.js";
import { registerSettingsHandlers } from "./ipc/settingsHandlers.js";
import { registerWindowHandlers } from "./ipc/windowHandlers.js";
import { habiticaManager } from "./habiticaManager.js";
import { loadDevEnvCredentials } from "./devEnvCredentials.js";

loadDevEnvCredentials(join(app.getAppPath(), ".env"));

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  const settings = loadSettings();
  const workArea = workAreaForPoint({ x: 0, y: 0 });
  const bounds = toWindowBounds(
    collapsedBounds(settings.dockEdge, settings.dockOffset, workArea),
    settings.dockEdge
  );

  mainWindow = new BrowserWindow({
    ...bounds,
    frame: false,
    transparent: true,
    resizable: false,
    movable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false,
    },
  });

  mainWindow.setAlwaysOnTop(true, "screen-saver");
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  mainWindow.once("ready-to-show", () => mainWindow?.show());

  mainWindow.webContents.setWindowOpenHandler((details) => {
    void shell.openExternal(details.url);
    return { action: "deny" };
  });

  registerHabiticaHandlers();
  registerCredentialHandlers(mainWindow, settings.pollIntervalMs);
  registerSettingsHandlers();
  registerWindowHandlers(mainWindow);

  if (habiticaManager.isConfigured()) {
    startHabiticaPolling(mainWindow, settings.pollIntervalMs);
  }

  const devServerUrl = process.env["ELECTRON_RENDERER_URL"];
  if (devServerUrl) {
    void mainWindow.loadURL(devServerUrl);
  } else {
    void mainWindow.loadFile(join(__dirname, "../renderer/index.html"));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  stopHabiticaPolling();
  if (process.platform !== "darwin") app.quit();
});
