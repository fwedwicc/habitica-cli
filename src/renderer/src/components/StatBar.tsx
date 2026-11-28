import "../styles/statBar.css";

interface StatBarProps {
  value: number;
  max: number;
  tone: "hp" | "mp" | "xp";
}

const TONE_ICON: Record<StatBarProps["tone"], string> = {
  hp: "❤️",
  xp: "⭐",
  mp: "🔷",
};

export function StatBar({ value, max, tone }: StatBarProps) {
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  return (
    <div className="stat-bar">
      <span className="stat-bar-icon">{TONE_ICON[tone]}</span>
      <div className="stat-bar-track">
        <div className={`stat-bar-fill stat-bar-fill--${tone}`} style={{ ["--pct" as string]: pct }} />
      </div>
      <span className="stat-bar-value">
        {Math.round(value)} / {Math.round(max)}
      </span>
    </div>
  );
}
