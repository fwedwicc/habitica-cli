interface StatBarProps {
  label: string;
  value: number;
  max: number;
  tone: "hp" | "mp" | "xp";
}

export function StatBar({ label, value, max, tone }: StatBarProps) {
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <div className="stat-bar">
      <div className="stat-bar-row">
        <span className="stat-bar-label">{label}</span>
        <span className="stat-bar-value">
          {Math.round(value)}/{Math.round(max)}
        </span>
      </div>
      <div className="stat-bar-track">
        <div className={`stat-bar-fill stat-bar-fill--${tone}`} style={{ ["--pct" as string]: pct }} />
      </div>
    </div>
  );
}
