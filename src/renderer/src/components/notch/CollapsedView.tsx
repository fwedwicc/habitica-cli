import { classMeta } from "../../icons/ClassIcon.js";
import { HabiticaAvatar } from "../HabiticaAvatar.js";
import type { Character } from "../../../../shared/domain/models.js";
import "../../styles/collapsed.css";

interface CollapsedViewProps {
  character: Character | null;
}

export function CollapsedView({ character }: CollapsedViewProps) {
  if (!character) {
    return (
      <div className="collapsed">
        <div className="collapsed-spinner" />
      </div>
    );
  }

  const hpPct = Math.max(0, Math.min(1, character.hp / character.maxHp));
  const xpPct = Math.max(0, Math.min(1, character.exp / character.toNextLevel));
  const mpPct = Math.max(0, Math.min(1, character.mp / character.maxMp));
  const meta = classMeta(character.className);

  return (
    <div className="collapsed" style={{ ["--class-color" as string]: meta.color }}>
      <div className="collapsed-badge">
        <HabiticaAvatar avatar={character.avatar} size={36} />
      </div>
      <div className="collapsed-bars">
        <div className="mini-bar" data-tone="hp">
          <div className="mini-bar-fill" style={{ ["--pct" as string]: hpPct }} />
        </div>
        <div className="mini-bar" data-tone="xp">
          <div className="mini-bar-fill" style={{ ["--pct" as string]: xpPct }} />
        </div>
        <div className="mini-bar" data-tone="mp">
          <div className="mini-bar-fill" style={{ ["--pct" as string]: mpPct }} />
        </div>
      </div>
    </div>
  );
}
