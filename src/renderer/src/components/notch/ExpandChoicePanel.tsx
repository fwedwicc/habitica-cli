import { motion } from "motion/react";
import { ClassIcon, classMeta } from "../../icons/ClassIcon.js";
import { StatBar } from "../StatBar.js";
import type { Character } from "../../../../shared/domain/models.js";
import "../../styles/expandChoice.css";

interface ExpandChoicePanelProps {
  character: Character | null;
  onChoosePanel: (panel: "habits" | "dailies" | "todos" | "rewards") => void;
  onOpenSettings: () => void;
  onCollapse: () => void;
}

const PANEL_OPTIONS = [
  { key: "habits", label: "Habits", glyph: "↕" },
  { key: "dailies", label: "Dailies", glyph: "☀" },
  { key: "todos", label: "To-Dos", glyph: "✓" },
  { key: "rewards", label: "Rewards", glyph: "★" },
] as const;

export function ExpandChoicePanel({ character, onChoosePanel, onOpenSettings, onCollapse }: ExpandChoicePanelProps) {
  const meta = character ? classMeta(character.className) : null;

  return (
    <div className="expand-choice">
      <div className="expand-choice-header">
        <button className="expand-choice-identity" onClick={onCollapse} aria-label="Minimize">
          <div className="expand-choice-badge" style={meta ? { ["--class-color" as string]: meta.color } : undefined}>
            {character && <ClassIcon className={character.className} size={24} />}
          </div>
          <div>
            <div className="expand-choice-name">{character?.name ?? "…"}</div>
            <div className="expand-choice-sub">
              Lv {character?.level ?? "—"} {meta?.label}
            </div>
          </div>
        </button>
        <button className="gear-button" onClick={onOpenSettings} aria-label="Settings">
          ⚙
        </button>
      </div>

      {character && (
        <div className="expand-choice-stats">
          <StatBar label="HP" value={character.hp} max={character.maxHp} tone="hp" />
          <StatBar label="MP" value={character.mp} max={character.maxMp} tone="mp" />
          <StatBar label="XP" value={character.exp} max={character.toNextLevel} tone="xp" />
          <div className="expand-choice-gold">
            <span>🪙</span>
            {character.gold}
          </div>
        </div>
      )}

      <div className="panel-grid">
        {PANEL_OPTIONS.map((option, i) => (
          <motion.button
            key={option.key}
            className="panel-tile"
            onClick={() => onChoosePanel(option.key)}
            whileTap={{ scale: 0.94 }}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 * i, type: "spring", stiffness: 420, damping: 32 }}
          >
            <span className="panel-tile-glyph">{option.glyph}</span>
            <span className="panel-tile-label">{option.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
