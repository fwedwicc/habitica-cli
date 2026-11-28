import { useState } from "react";
import "../styles/firstRun.css";

interface FirstRunSetupProps {
  onReady: () => void;
}

export function FirstRunSetup({ onReady }: FirstRunSetupProps) {
  const [userId, setUserId] = useState("");
  const [apiToken, setApiToken] = useState("");
  const [status, setStatus] = useState<"idle" | "checking" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("checking");
    const result = await window.api.credentials.save(userId, apiToken);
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
        Paste your User ID and API Token from{" "}
        <button
          type="button"
          className="link"
          onClick={() => window.api.app.openHabiticaSettings()}
        >
          habitica.com/user/settings/api
        </button>
      </p>
      <form onSubmit={submit}>
        <label>
          User ID
          <input value={userId} onChange={(e) => setUserId(e.target.value)} autoFocus />
        </label>
        <label>
          API Token
          <input
            type="password"
            value={apiToken}
            onChange={(e) => setApiToken(e.target.value)}
          />
        </label>
        {status === "error" && <div className="first-run-error">{message}</div>}
        <button type="submit" className="primary" disabled={status === "checking"}>
          {status === "checking" ? "Verifying…" : "Connect"}
        </button>
      </form>
    </div>
  );
}
