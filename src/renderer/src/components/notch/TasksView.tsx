import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { classMeta } from "../../icons/ClassIcon.js";
import { HabiticaAvatar } from "../HabiticaAvatar.js";
import { StatBar } from "../StatBar.js";
import { ScoreFeedback } from "../ScoreFeedback.js";
import { useHabiticaData } from "../../state/HabiticaDataContext.js";
import { HabitsPanel } from "../panels/HabitsPanel.js";
import { DailiesPanel } from "../panels/DailiesPanel.js";
import { TodosPanel } from "../panels/TodosPanel.js";
import { RewardsPanel } from "../panels/RewardsPanel.js";
import type { Character } from "../../../../shared/domain/models.js";
import { animateSpring, SPRING_TAB_PILL } from "../../lib/springTween.js";
import "../../styles/expandChoice.css";

interface TasksViewProps {
  character: Character | null;
  onOpenSettings: () => void;
  onCollapse: () => void;
}

const TABS = [
  { key: "habits", label: "Habits", glyph: "↕" },
  { key: "dailies", label: "Dailies", glyph: "☀" },
  { key: "todos", label: "To-Dos", glyph: "✓" },
  { key: "rewards", label: "Rewards", glyph: "★" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const TAB_ORDER: TabKey[] = TABS.map((t) => t.key);
const SLIDE_DISTANCE = 24;

function buildSlideVariants(distance: number): Variants {
  return {
    enter: (direction: number) => ({ transform: `translateX(${direction * distance}px)`, opacity: 0 }),
    center: { transform: "translateX(0px)", opacity: 1 },
    exit: (direction: number) => ({ transform: `translateX(${-direction * distance}px)`, opacity: 0 }),
  };
}

export function TasksView({ character, onOpenSettings, onCollapse }: TasksViewProps) {
  const [tab, setTab] = useState<TabKey>("habits");
  const directionRef = useRef(0);
  const { feedback } = useHabiticaData();
  const meta = character ? classMeta(character.className) : null;
  const reduceMotion = useReducedMotion();
  const slideVariants = buildSlideVariants(reduceMotion ? 0 : SLIDE_DISTANCE);

  const pillRef = useRef<HTMLSpanElement>(null);
  const tabButtonRefs = useRef<Partial<Record<TabKey, HTMLButtonElement>>>({});
  const pillCancelRef = useRef<(() => void) | null>(null);
  const pillStateRef = useRef({ x: 0, width: 0 });

  function movePill(key: TabKey, animate: boolean) {
    const node = tabButtonRefs.current[key];
    const pill = pillRef.current;
    if (!node || !pill) return;
    const target = { x: node.offsetLeft, width: node.offsetWidth };

    pillCancelRef.current?.();

    if (!animate || reduceMotion) {
      pillStateRef.current = target;
      pill.style.transform = `translateX(${target.x}px)`;
      pill.style.width = `${target.width}px`;
      return;
    }

    pillCancelRef.current = animateSpring(
      { x: pillStateRef.current.x, y: 0, width: pillStateRef.current.width, height: 0 },
      { x: target.x, y: 0, width: target.width, height: 0 },
      SPRING_TAB_PILL,
      (value) => {
        pillStateRef.current = { x: value.x, width: value.width };
        pill.style.transform = `translateX(${value.x}px)`;
        pill.style.width = `${value.width}px`;
      }
    );
  }

  useLayoutEffect(() => {
    movePill(tab, false);
  }, []);

  useEffect(() => {
    const handleResize = () => movePill(tab, false);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [tab]);

  function selectTab(next: TabKey) {
    directionRef.current = TAB_ORDER.indexOf(next) > TAB_ORDER.indexOf(tab) ? 1 : -1;
    setTab(next);
    movePill(next, true);
  }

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

      <div className="tab-bar">
        <span className="tab-pill" ref={pillRef} aria-hidden="true" />
        {TABS.map((t) => (
          <button
            key={t.key}
            ref={(node) => {
              if (node) tabButtonRefs.current[t.key] = node;
            }}
            className={`tab-button${tab === t.key ? " tab-button--active" : ""}`}
            onClick={() => selectTab(t.key)}
          >
            <span className="tab-button-glyph">{t.glyph}</span>
            {t.label}
          </button>
        ))}
      </div>

      <div className="tab-content">
        <ScoreFeedback feedback={feedback} />
        <AnimatePresence initial={false} custom={directionRef.current}>
          <motion.div
            key={tab}
            className="tab-panel"
            custom={directionRef.current}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.2, ease: [0.77, 0, 0.175, 1] }}
          >
            {tab === "habits" && <HabitsPanel />}
            {tab === "dailies" && <DailiesPanel />}
            {tab === "todos" && <TodosPanel />}
            {tab === "rewards" && <RewardsPanel />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
