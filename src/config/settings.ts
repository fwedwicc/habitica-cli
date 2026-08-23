import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export interface Settings {
  colorsEnabled: boolean;
}

const DEFAULT_SETTINGS: Settings = { colorsEnabled: true };
const SETTINGS_PATH = path.join(os.homedir(), ".habitica-cli", "settings.json");

export function loadSettings(): Settings {
  try {
    const raw = fs.readFileSync(SETTINGS_PATH, "utf-8");
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: Settings): void {
  fs.mkdirSync(path.dirname(SETTINGS_PATH), { recursive: true });
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2));
}
