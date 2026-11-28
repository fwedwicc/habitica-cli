import { app, safeStorage } from "electron";
import fs from "node:fs";
import path from "node:path";

export interface StoredCredentials {
  userId: string;
  apiToken: string;
}

function credentialsPath(): string {
  return path.join(app.getPath("userData"), "credentials.enc");
}

export function hasStoredCredentials(): boolean {
  return fs.existsSync(credentialsPath());
}

export function readCredentials(): StoredCredentials | null {
  const file = credentialsPath();
  if (!fs.existsSync(file)) return null;
  try {
    const encrypted = fs.readFileSync(file);
    const json = safeStorage.isEncryptionAvailable()
      ? safeStorage.decryptString(encrypted)
      : encrypted.toString("utf-8");
    return JSON.parse(json) as StoredCredentials;
  } catch {
    return null;
  }
}

export function writeCredentials(credentials: StoredCredentials): void {
  const file = credentialsPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const json = JSON.stringify(credentials);
  const buffer = safeStorage.isEncryptionAvailable()
    ? safeStorage.encryptString(json)
    : Buffer.from(json, "utf-8");
  fs.writeFileSync(file, buffer);
}

export function clearCredentials(): void {
  const file = credentialsPath();
  if (fs.existsSync(file)) fs.unlinkSync(file);
}
