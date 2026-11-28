import { PanelHeader } from "../panels/PanelHeader.js";
import "../../styles/settings.css";

interface SettingsPanelProps {
  onBack: () => void;
  onCredentialsCleared: () => void;
}

export function SettingsPanel({ onBack, onCredentialsCleared }: SettingsPanelProps) {
  async function removeCredentials() {
    await window.api.credentials.clear();
    onCredentialsCleared();
  }

  return (
    <div className="panel">
      <PanelHeader title="Settings" onBack={onBack} />
      <div className="settings-body">
        <button className="settings-row settings-row--danger" onClick={() => void removeCredentials()}>
          Remove Habitica credentials
        </button>
        <button className="settings-row" onClick={() => window.api.app.quit()}>
          Quit Habitica Notch
        </button>
      </div>
    </div>
  );
}
