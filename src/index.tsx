import { render } from "ink";
import React from "react";
import { loadEnv } from "./config/env.js";
import { App } from "./ui/App.js";
import { ErrorBoundary } from "./ui/ErrorBoundary.js";

try {
  loadEnv();
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}

render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
