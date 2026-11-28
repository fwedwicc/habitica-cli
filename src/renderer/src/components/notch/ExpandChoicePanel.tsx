import { motion } from "motion/react";
import { classMeta } from "../../icons/ClassIcon.js";
import { HabiticaAvatar } from "../HabiticaAvatar.js";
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
        <button className="expand-choice-profile" onClick={onCollapse} aria-label="Minimize">
          <div className="expand-choice-portrait">
            {character && <HabiticaAvatar avatar={character.avatar} size={108} shape="square" />}
          </div>
          <div className="expand-choice-info">
            <div className="expand-choice-identity">
              <div
                className="expand-choice-badge"
                style={meta ? { ["--class-color" as string]: meta.color } : undefined}
              >
                {character && <HabiticaAvatar avatar={character.avatar} size={26} showPet={false} />}
              </div>
              <div>
                <div className="expand-choice-name">{character?.name ?? "…"}</div>
                <div className="expand-choice-sub">
                  @{character?.name ?? "…"} · Level {character?.level ?? "—"} {meta?.label}
                </div>
              </div>
            </div>

            {character && (
              <div className="expand-choice-stats">
                <StatBar value={character.hp} max={character.maxHp} tone="hp" />
                <StatBar value={character.exp} max={character.toNextLevel} tone="xp" />
                <StatBar value={character.mp} max={character.maxMp} tone="mp" />
                <div className="expand-choice-gold">
                  <span>🪙</span>
                  {character.gold}
                </div>
              </div>
            )}
          </div>
        </button>
        <button className="gear-button" onClick={onOpenSettings} aria-label="Settings">
          ⚙
        </button>
      </div>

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
