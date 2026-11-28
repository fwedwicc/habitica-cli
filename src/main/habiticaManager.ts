import { HabiticaApiClient } from "./api/client.js";
import { HabiticaService } from "./services/habiticaService.js";
import { readCredentials, writeCredentials, clearCredentials } from "./credentialsStore.js";
import type { CredentialsResult } from "../shared/ipc-contract.js";

class HabiticaManager {
  private service: HabiticaService | null = null;

  constructor() {
    const stored = readCredentials();
    if (stored) {
      this.service = this.buildService(stored.userId, stored.apiToken);
    }
  }

  private buildService(userId: string, apiToken: string): HabiticaService {
    const client = new HabiticaApiClient({
      userId,
      apiToken,
      clientId: `${userId}-HabiticaNotch`,
    });
    return new HabiticaService(client);
  }

  isConfigured(): boolean {
    return this.service !== null;
  }

  requireService(): HabiticaService {
    if (!this.service) {
      throw new Error("Habitica credentials are not configured yet.");
    }
    return this.service;
  }

  async verifyAndSave(userId: string, apiToken: string): Promise<CredentialsResult> {
    const trimmedUserId = userId.trim();
    const trimmedToken = apiToken.trim();
    if (!trimmedUserId || !trimmedToken) {
      return { ok: false, message: "Enter both your User ID and API Token." };
    }

    const candidate = this.buildService(trimmedUserId, trimmedToken);
    try {
      await candidate.getCharacter();
    } catch (err) {
      return { ok: false, message: (err as Error).message };
    }

    writeCredentials({ userId: trimmedUserId, apiToken: trimmedToken });
    this.service = candidate;
    return { ok: true };
  }

  clear(): void {
    clearCredentials();
    this.service = null;
  }
}

export const habiticaManager = new HabiticaManager();
