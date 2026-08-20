import "dotenv/config";

interface EnvConfig {
  userId: string;
  apiToken: string;
  clientId: string;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === "") {
    throw new Error(
      `Missing ${name}. Copy .env.example to .env and fill in your Habitica User ID and API Token ` +
        `(get them from https://habitica.com/user/settings/api).`
    );
  }
  return value.trim();
}

export function loadEnv(): EnvConfig {
  const userId = requireEnv("HABITICA_USER_ID");
  const apiToken = requireEnv("HABITICA_API_TOKEN");

  return {
    userId,
    apiToken,
    clientId: `${userId}-HabiticaCLI`,
  };
}
