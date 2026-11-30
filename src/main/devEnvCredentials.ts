import { readFileSync } from "node:fs";

/** Reads KEY=VALUE pairs from a .env file into process.env, without
 * overwriting anything already set. Missing file is not an error - the
 * fixed dev login button just has nothing to fill in. */
export function loadDevEnvCredentials(envFilePath: string): void {
  let contents: string;
  try {
    contents = readFileSync(envFilePath, "utf8");
  } catch {
    return;
  }

  for (const line of contents.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}
