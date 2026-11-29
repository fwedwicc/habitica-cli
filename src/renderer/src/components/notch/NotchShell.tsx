import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { DockEdge } from "../../../../shared/ipc-contract.js";
import {
  collapsedBounds,
  expandedBounds,
  fromWindowBounds,
  isVerticalEdge,
  nearestEdge,
  offsetFromBounds,
  PILL_LENGTH,
  PILL_LENGTH_HORIZONTAL,
  PILL_THICKNESS,
  toWindowBounds,
  type Bounds,
} from "../../../../shared/windowGeometry.js";
import { animateSpring, step1D, SPRING_DELIBERATE, SPRING_DRAG_FOLLOW, SPRING_MOMENTUM } from "../../lib/springTween.js";
import "../../styles/notchShell.css";

const FIRST_RUN_BOUNDS: Bounds = { x: 0, y: 0, width: 380, height: 430 };
const CLICK_THRESHOLD_PX = 5;
const MOMENTUM_PROJECTION = 0.15;

interface NotchShellProps {
  isCollapsedView: boolean;
  isFirstRun: boolean;
  onTap?: () => void;
  children: ReactNode;
}

export function NotchShell({ isCollapsedView, isFirstRun, onTap, children }: NotchShellProps) {
  const [edge, setEdge] = useState<DockEdge>("right");
  const [ready, setReady] = useState(false);
  const [measuredLength, setMeasuredLength] = useState<number | null>(null);
  const [measuredThickness, setMeasuredThickness] = useState<number | null>(null);

  const shellRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(120);
  const workAreaRef = useRef({ x: 0, y: 0, width: 1920, height: 1080 });
  const rectRef = useRef<Bounds>({ x: 0, y: 0, width: 64, height: 224 });
  const cancelSpringRef = useRef<(() => void) | null>(null);
  const skipNextBoundsEffectRef = useRef(false);
  const dragRef = useRef<{
    startScreenX: number;
    startScreenY: number;
    startRectX: number;
    startRectY: number;
    lastScreenX: number;
    lastScreenY: number;
    lastTime: number;
    vx: number;
    vy: number;
    moved: boolean;
    pointerId: number;
  } | null>(null);

  // Position isn't set 1:1 from the pointer while dragging - the window
  // chases a target (the raw pointer position) with an underdamped spring,
  // so it lags and overshoots like a bubble on a leash instead of tracking
  // the cursor exactly. Size chases a target too: while held, the window
  // shrinks down to just the avatar (applyBarsVisibility fades/slides the
  // bars out in lockstep) instead of leaving dead space where they used to
  // be.
  const draggingRef = useRef(false);
  const dragTargetRef = useRef({ x: 0, y: 0 });
  const dragSizeTargetRef = useRef({ width: 0, height: 0 });
  const dragFollowRef = useRef({
    x: { value: 0, velocity: 0 },
    y: { value: 0, velocity: 0 },
    width: { value: 0, velocity: 0 },
    height: { value: 0, velocity: 0 },
  });
  const followRafRef = useRef<number | null>(null);
  const followLastTimeRef = useRef(0);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // Keyed directly off the window's actual current size (not an independent
  // CSS-timed transition) so the bars are never visibly clipped mid-fade by
  // a window that shrank/grew at a different rate - both the hold-phase
  // shrink (stepFollow) and the release-phase snap (animateSpring) call this
  // every frame with whatever rect they just produced.
  function applyBarsVisibility(rect: Bounds, forEdge: DockEdge = edge, length?: number, thickness?: number) {
    const bars = cardRef.current?.querySelector<HTMLElement>(".collapsed-bars");
    if (!bars) return;

    const vertical = isVerticalEdge(forEdge);
    const full = length ?? measuredLength ?? (vertical ? PILL_LENGTH : PILL_LENGTH_HORIZONTAL);
    const profile = thickness ?? measuredThickness ?? PILL_THICKNESS;
    const current = vertical ? rect.height : rect.width;
    const progress = full === profile ? 0 : Math.min(1, Math.max(0, (full - current) / (full - profile)));

    bars.style.opacity = String(1 - progress);
    bars.style.transform =
      progress < 0.001 || reducedMotionRef.current
        ? ""
        : vertical
          ? `translateY(${progress * 14}px)`
          : `translateX(${progress * 14}px)`;
  }

  function stepFollow(now: number) {
    const dt = Math.min((now - followLastTimeRef.current) / 1000, 1 / 30);
    followLastTimeRef.current = now;

    const follow = dragFollowRef.current;
    const resultX = step1D(follow.x.value, follow.x.velocity, dragTargetRef.current.x, SPRING_DRAG_FOLLOW, dt);
    const resultY = step1D(follow.y.value, follow.y.velocity, dragTargetRef.current.y, SPRING_DRAG_FOLLOW, dt);
    const resultW = step1D(follow.width.value, follow.width.velocity, dragSizeTargetRef.current.width, SPRING_DRAG_FOLLOW, dt);
    const resultH = step1D(follow.height.value, follow.height.velocity, dragSizeTargetRef.current.height, SPRING_DRAG_FOLLOW, dt);
    dragFollowRef.current = {
      x: { value: resultX.position, velocity: resultX.velocity },
      y: { value: resultY.position, velocity: resultY.velocity },
      width: { value: resultW.position, velocity: resultW.velocity },
      height: { value: resultH.position, velocity: resultH.velocity },
    };
    rectRef.current = { x: resultX.position, y: resultY.position, width: resultW.position, height: resultH.position };
    applyBarsVisibility(rectRef.current);
    const win = toWindowBounds(rectRef.current, edge);
    window.api.window.setBounds(win.x, win.y, win.width, win.height);

    if (!draggingRef.current) {
      followRafRef.current = null;
      return;
    }
    followRafRef.current = requestAnimationFrame(stepFollow);
  }

  function startDragLoops() {
    followLastTimeRef.current = performance.now();
    if (followRafRef.current == null) followRafRef.current = requestAnimationFrame(stepFollow);
  }

  useEffect(() => {
    return () => {
      if (followRafRef.current != null) cancelAnimationFrame(followRafRef.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [settings, workArea, rect] = await Promise.all([
        window.api.settings.get(),
        window.api.window.getWorkArea(),
        window.api.window.getRect(),
      ]);
      if (cancelled) return;
      workAreaRef.current = workArea;
      offsetRef.current = settings.dockOffset;
      rectRef.current = fromWindowBounds(rect, settings.dockEdge);
      setEdge(settings.dockEdge);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // The collapsed pill's length isn't a fixed constant - it tracks whatever
  // size the content (avatar + stat bars) actually renders at, so CSS
  // tweaks to the collapsed view never need a matching magic-number update
  // here.
  useEffect(() => {
    if (!isCollapsedView || isFirstRun) return;
    const content = cardRef.current?.querySelector<HTMLElement>(".collapsed");
    if (!content) return;

    setMeasuredLength(null);
    setMeasuredThickness(null);
    const observer = new ResizeObserver(() => {
      // offsetHeight/offsetWidth (border-box) - entry.contentRect excludes padding.
      const length = isVerticalEdge(edge) ? content.offsetHeight : content.offsetWidth;
      const thickness = isVerticalEdge(edge) ? content.offsetWidth : content.offsetHeight;
      setMeasuredLength(Math.ceil(length));
      setMeasuredThickness(Math.ceil(thickness));
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, [isCollapsedView, isFirstRun, edge]);

  useEffect(() => {
    if (!ready) return;
    if (skipNextBoundsEffectRef.current) {
      skipNextBoundsEffectRef.current = false;
      return;
    }
    cancelSpringRef.current?.();
    // Safety net: if this fires while a release-snap is still settling (e.g.
    // the view was expanded before data-dragging's own onComplete ran),
    // don't leave the drag-only anchor-pin/bar-hide CSS - or a bars
    // opacity/transform left mid-fade by an interrupted spring - stuck on.
    shellRef.current?.removeAttribute("data-dragging");
    const bars = cardRef.current?.querySelector<HTMLElement>(".collapsed-bars");
    if (bars) {
      bars.style.opacity = "";
      bars.style.transform = "";
    }

    const target = isFirstRun
      ? centeredFirstRunBounds(workAreaRef.current)
      : isCollapsedView
        ? collapsedBounds(
            edge,
            offsetRef.current,
            workAreaRef.current,
            measuredLength ?? undefined,
            measuredThickness ?? undefined
          )
        : expandedBounds(edge, offsetRef.current, workAreaRef.current);

    cancelSpringRef.current = animateSpring(
      rectRef.current,
      target,
      SPRING_DELIBERATE,
      (value) => {
        rectRef.current = value;
        const win = toWindowBounds(value, isFirstRun ? null : edge);
        window.api.window.setBounds(win.x, win.y, win.width, win.height);
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, isCollapsedView, isFirstRun, edge, measuredLength, measuredThickness]);

  function centeredFirstRunBounds(workArea: { x: number; y: number; width: number; height: number }): Bounds {
    return {
      x: workArea.x + Math.round((workArea.width - FIRST_RUN_BOUNDS.width) / 2),
      y: workArea.y + Math.round((workArea.height - FIRST_RUN_BOUNDS.height) / 2),
      width: FIRST_RUN_BOUNDS.width,
      height: FIRST_RUN_BOUNDS.height,
    };
  }

  function handlePointerDown(e: PointerEvent<HTMLDivElement>) {
    if (!isCollapsedView || isFirstRun) return;
    cancelSpringRef.current?.();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    draggingRef.current = true;
    dragTargetRef.current = { x: rectRef.current.x, y: rectRef.current.y };
    // No shrink yet - a plain click shouldn't visibly do anything. The
    // profile-only shrink only kicks in once handlePointerMove confirms this
    // is an actual drag (past CLICK_THRESHOLD_PX).
    dragSizeTargetRef.current = { width: rectRef.current.width, height: rectRef.current.height };
    dragFollowRef.current = {
      x: { value: rectRef.current.x, velocity: 0 },
      y: { value: rectRef.current.y, velocity: 0 },
      width: { value: rectRef.current.width, velocity: 0 },
      height: { value: rectRef.current.height, velocity: 0 },
    };
    startDragLoops();
    const now = performance.now();
    dragRef.current = {
      startScreenX: e.screenX,
      startScreenY: e.screenY,
      startRectX: rectRef.current.x,
      startRectY: rectRef.current.y,
      lastScreenX: e.screenX,
      lastScreenY: e.screenY,
      lastTime: now,
      vx: 0,
      vy: 0,
      moved: false,
      pointerId: e.pointerId,
    };
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;

    const deltaX = e.screenX - drag.startScreenX;
    const deltaY = e.screenY - drag.startScreenY;
    if (!drag.moved && Math.abs(deltaX) + Math.abs(deltaY) > CLICK_THRESHOLD_PX) {
      drag.moved = true;
      shellRef.current?.setAttribute("data-dragging", "true");
      // Profile-only size while held: a square matching the thickness axis
      // (avatar + padding), the same on every edge since the bars are what
      // made the two axes differ.
      const profile = measuredThickness ?? PILL_THICKNESS;
      dragSizeTargetRef.current = { width: profile, height: profile };
    }

    const now = performance.now();
    const dt = Math.max((now - drag.lastTime) / 1000, 1 / 240);
    drag.vx = (e.screenX - drag.lastScreenX) / dt;
    drag.vy = (e.screenY - drag.lastScreenY) / dt;
    drag.lastScreenX = e.screenX;
    drag.lastScreenY = e.screenY;
    drag.lastTime = now;

    // The actual window position doesn't jump here - it's just the target
    // the follow spring (stepFollow) chases every frame.
    dragTargetRef.current = { x: drag.startRectX + deltaX, y: drag.startRectY + deltaY };
  }

  async function handlePointerUp(e: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    dragRef.current = null;
    draggingRef.current = false;
    if (followRafRef.current != null) {
      cancelAnimationFrame(followRafRef.current);
      followRafRef.current = null;
    }
    if (!drag) {
      shellRef.current?.removeAttribute("data-dragging");
      return;
    }

    if (!drag.moved) {
      shellRef.current?.removeAttribute("data-dragging");
      onTap?.();
      return;
    }

    const rect = rectRef.current;
    const centerX = rect.x + rect.width / 2 + drag.vx * MOMENTUM_PROJECTION;
    const centerY = rect.y + rect.height / 2 + drag.vy * MOMENTUM_PROJECTION;

    const workArea = await window.api.window.getDisplayWorkAreaForPoint(centerX, centerY);
    workAreaRef.current = workArea;

    const nextEdge = nearestEdge({ x: centerX, y: centerY }, workArea);
    const projectedOffset =
      offsetFromBounds(nextEdge, rect) + (nextEdge === "left" || nextEdge === "right" ? drag.vy : drag.vx) * MOMENTUM_PROJECTION;

    // Only reuse the current measurement if the new edge keeps the same
    // orientation (length/thickness mean different axes otherwise) -
    // collapsedBounds falls back to its design-time estimate when omitted,
    // until the resize observer remeasures for the new edge.
    const sameOrientation = isVerticalEdge(nextEdge) === isVerticalEdge(edge);
    const target = collapsedBounds(
      nextEdge,
      projectedOffset,
      workArea,
      sameOrientation ? measuredLength ?? undefined : undefined,
      sameOrientation ? measuredThickness ?? undefined : undefined
    );
    const finalOffset = offsetFromBounds(nextEdge, target);

    cancelSpringRef.current?.();
    cancelSpringRef.current = animateSpring(
      rect,
      target,
      SPRING_MOMENTUM,
      (value) => {
        rectRef.current = value;
        applyBarsVisibility(
          value,
          nextEdge,
          sameOrientation ? measuredLength ?? undefined : undefined,
          sameOrientation ? measuredThickness ?? undefined : undefined
        );
        const win = toWindowBounds(value, nextEdge);
        window.api.window.setBounds(win.x, win.y, win.width, win.height);
      },
      { x: drag.vx, y: drag.vy },
      () => shellRef.current?.removeAttribute("data-dragging")
    );

    offsetRef.current = finalOffset;
    if (nextEdge !== edge) {
      skipNextBoundsEffectRef.current = true;
      setEdge(nextEdge);
    }
    void window.api.settings.set({ dockEdge: nextEdge, dockOffset: finalOffset });
  }

  return (
    <div
      className="notch-shell"
      ref={shellRef}
      data-edge={edge}
      data-expanded={!isCollapsedView && !isFirstRun}
      data-firstrun={isFirstRun}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => void handlePointerUp(e)}
      onPointerCancel={(e) => void handlePointerUp(e)}
    >
      <div className="notch-card" ref={cardRef}>
        {children}
      </div>
    </div>
  );
}
