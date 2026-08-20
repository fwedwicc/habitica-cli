import { HabiticaApiError } from "./api/client.js";
import { runMenu } from "./ui/menu.js";

runMenu().catch((err) => {
  if (err instanceof HabiticaApiError) {
    console.error(`Error: ${err.message}`);
  } else {
    console.error("Unexpected error:", err instanceof Error ? err.message : err);
  }
  process.exitCode = 1;
});
