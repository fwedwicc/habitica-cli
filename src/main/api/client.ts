import type { HabiticaApiEnvelope } from "./types.js";

const BASE_URL = "https://habitica.com/api/v3";

export class HabiticaApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly retryAfterSeconds?: number
  ) {
    super(message);
    this.name = "HabiticaApiError";
  }
}

export interface HabiticaApiCredentials {
  userId: string;
  apiToken: string;
  clientId: string;
}

export class HabiticaApiClient {
  private readonly headers: Record<string, string>;

  constructor(credentials: HabiticaApiCredentials) {
    this.headers = {
      "x-api-user": credentials.userId,
      "x-api-key": credentials.apiToken,
      "x-client": credentials.clientId,
      "Content-Type": "application/json",
    };
  }

  async get<T>(path: string): Promise<T> {
    return this.request<T>("GET", path);
  }

  async post<T>(path: string): Promise<T> {
    return this.request<T>("POST", path);
  }

  private async request<T>(method: "GET" | "POST", path: string): Promise<T> {
    let response: Response;
    try {
      response = await fetch(`${BASE_URL}${path}`, {
        method,
        headers: this.headers,
      });
    } catch (err) {
      throw new HabiticaApiError(
        `Could not reach Habitica (network error). Check your internet connection. (${(err as Error).message})`
      );
    }

    if (response.status === 429) {
      const retryAfter = Number(response.headers.get("retry-after") ?? "60");
      throw new HabiticaApiError(
        `Rate limited by Habitica. Try again in ${retryAfter}s.`,
        429,
        retryAfter
      );
    }

    if (response.status === 401) {
      throw new HabiticaApiError(
        "Authentication failed (401). Check your Habitica User ID and API Token in Settings.",
        401
      );
    }

    if (!response.ok) {
      throw new HabiticaApiError(
        `Habitica API request failed: ${response.status} ${response.statusText}`,
        response.status
      );
    }

    const body = (await response.json()) as HabiticaApiEnvelope<T>;
    if (!body.success) {
      throw new HabiticaApiError("Habitica API reported failure for this request.");
    }
    return body.data;
  }
}
