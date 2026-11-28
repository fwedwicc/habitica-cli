import "../../styles/panel.css";

interface PanelHeaderProps {
  title: string;
  onBack: () => void;
}

export function PanelHeader({ title, onBack }: PanelHeaderProps) {
  return (
    <div className="panel-header">
      <button className="back-button" onClick={onBack} aria-label="Back">
        ‹
      </button>
      <h2>{title}</h2>
    </div>
  );
}
