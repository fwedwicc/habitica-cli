import { useRef, type PointerEvent, type ReactNode } from "react";

const DRAG_THRESHOLD_PX = 4;

interface DragScrollListProps {
  className?: string;
  children: ReactNode;
}

/** A scrollable list that can also be scrolled by click-and-drag (mouse or touch). */
export function DragScrollList({ className, children }: DragScrollListProps) {
  const ref = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startY: number; startScrollTop: number; moved: boolean } | null>(null);

  function suppressNextClick(el: HTMLDivElement) {
    const handler = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      el.removeEventListener("click", handler, true);
    };
    el.addEventListener("click", handler, true);
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = { startY: e.clientY, startScrollTop: el.scrollTop, moved: false };
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const el = ref.current;
    if (!drag || !el) return;
    const deltaY = e.clientY - drag.startY;
    if (Math.abs(deltaY) > DRAG_THRESHOLD_PX) drag.moved = true;
    if (drag.moved) el.scrollTop = drag.startScrollTop - deltaY;
  }

  function handlePointerUp() {
    const drag = dragRef.current;
    const el = ref.current;
    dragRef.current = null;
    if (drag?.moved && el) suppressNextClick(el);
  }

  return (
    <div
      ref={ref}
      className={className}
      data-drag-scroll
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {children}
    </div>
  );
}
