import { useState } from "react";
import "../styles/firstRun.css";

interface FirstRunSetupProps {
  onReady: () => void;
}

export function FirstRunSetup({ onReady }: FirstRunSetupProps) {
  const [status, setStatus] = useState<"idle" | "checking" | "error">("idle");
  const [message, setMessage] = useState("");

  async function connect() {
    setStatus("checking");
    const result = await window.api.credentials.saveFromEnv();
    if (result.ok) {
      onReady();
    } else {
      setStatus("error");
      setMessage(result.message ?? "Could not verify those credentials.");
    }
  }

  return (
    <div className="first-run">
      <h1>Connect Habitica</h1>
      <p className="first-run-sub">
        Using a fixed account for testing - no login form yet.
      </p>
      {status === "error" && <div className="first-run-error">{message}</div>}
      <button type="button" className="primary" onClick={() => void connect()} disabled={status === "checking"}>
        {status === "checking" ? "Verifying…" : "Let's go"}
      </button>
      <p className="first-run-note">
        This build always signs in with one hardcoded User ID/API Token (from
        a local .env, never committed) while the app is still just for me.
        A real login form will replace this later.
      </p>
    </div>
  );
}
