interface ClassIconProps {
  className: string;
  size?: number;
}

const CLASS_META: Record<string, { color: string; label: string; path: string }> = {
  warrior: {
    color: "#ff6b57",
    label: "Warrior",
    path: "M12 2l1.6 4.8L18 8l-4.4 1.2L12 14l-1.6-4.8L6 8l4.4-1.2L12 2zm6 12l.9 2.7L21.5 18l-2.6.9L18 21.5l-.9-2.6L14.5 18l2.6-.9L18 14zM5 14l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z",
  },
  rogue: {
    color: "#8c7bff",
    label: "Rogue",
    path: "M14.5 2.5c3 0 6 2.9 6 6.8 0 5.2-5.8 10.7-8.2 12.6a1 1 0 0 1-1.3 0C8.6 20 2.9 14.5 2.9 9.3c0-3.9 3-6.8 6-6.8 1.3 0 2.5.5 3.3 1.4.8-.9 2-1.4 3.3-1.4zm-2.4 5.8-3.5 3.5 1.4 1.4 3.5-3.5-1.4-1.4z",
  },
  wizard: {
    color: "#5ac8fa",
    label: "Mage",
    path: "M12 2l1.1 3.3L16.4 6l-3.3 1.1L12 10.4l-1.1-3.3L7.6 6l3.3-.7L12 2zM5 13l3.5 8.5c.3.7 1.2.7 1.5 0L12 15l2 6.5c.3.7 1.2.7 1.5 0L19 13l-3.1 1.6L12 12l-3.9 2.6L5 13z",
  },
  healer: {
    color: "#32d74b",
    label: "Healer",
    path: "M12 21s-7-4.4-9.5-8.8C.8 9 2.3 5 6 5c2 0 3.5 1.1 4.3 2.4.4.6 1 .6 1.4 0C12.5 6.1 14 5 16 5c3.7 0 5.2 4 3.5 7.2C18 16.6 12 21 12 21zm-1-11h2v2h2v2h-2v2h-2v-2H9v-2h2v-2z",
  },
};

const FALLBACK = { color: "#9da4ad", label: "Adventurer", path: "M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 12c4.4 0 8 2.2 8 5v3H4v-3c0-2.8 3.6-5 8-5z" };

export function classMeta(className: string) {
  return CLASS_META[className.toLowerCase()] ?? FALLBACK;
}

export function ClassIcon({ className, size = 28 }: ClassIconProps) {
  const meta = classMeta(className);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={meta.color} aria-hidden="true">
      <path d={meta.path} />
    </svg>
  );
}
