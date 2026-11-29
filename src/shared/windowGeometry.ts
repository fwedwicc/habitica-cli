import type { DockEdge, WorkAreaBounds } from "./ipc-contract.js";

/** Thickness of the collapsed pill, perpendicular to the docked edge - fits
 * the 36px avatar + 12px padding on each side, for both orientations. */
export const PILL_THICKNESS = 60;
/** Length of the collapsed pill when docked left/right, where the content
 * stacks in a column (avatar above the 3 stat bars). */
export const PILL_LENGTH = 92;
/** Length of the collapsed pill when docked top/bottom, where the content
 * lays out in a row (avatar beside the 3 stat bars) instead. */
export const PILL_LENGTH_HORIZONTAL = 106;
/** How far the expanded panel grows away from the docked edge. */
export const PANEL_EXTRA = 336;
/** Length of the expanded panel along the docked edge. */
export const PANEL_LENGTH = 440;

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function isVerticalEdge(edge: DockEdge): boolean {
  return edge === "left" || edge === "right";
}

export function nearestEdge(point: { x: number; y: number }, workArea: WorkAreaBounds): DockEdge {
  const distances: Record<DockEdge, number> = {
    left: point.x - workArea.x,
    right: workArea.x + workArea.width - point.x,
    top: point.y - workArea.y,
    bottom: workArea.y + workArea.height - point.y,
  };
  return (Object.keys(distances) as DockEdge[]).reduce((closest, edge) =>
    distances[edge] < distances[closest] ? edge : closest
  , "right" as DockEdge);
}

function clampOffset(offset: number, workAreaLength: number, occupiedLength: number): number {
  return Math.min(Math.max(offset, 0), Math.max(workAreaLength - occupiedLength, 0));
}

/** `length` and `thickness` are the measured natural size of the pill's
 * content along and across the docked edge; each falls back to its
 * design-time estimate until a measurement is available (e.g. on the very
 * first paint). */
export function collapsedBounds(
  edge: DockEdge,
  offset: number,
  workArea: WorkAreaBounds,
  length?: number,
  thickness?: number
): Bounds {
  const pillThickness = thickness ?? PILL_THICKNESS;
  if (isVerticalEdge(edge)) {
    const pillLength = length ?? PILL_LENGTH;
    const y = workArea.y + clampOffset(offset, workArea.height, pillLength);
    const x = edge === "left" ? workArea.x : workArea.x + workArea.width - pillThickness;
    return { x, y, width: pillThickness, height: pillLength };
  }
  const pillLength = length ?? PILL_LENGTH_HORIZONTAL;
  const x = workArea.x + clampOffset(offset, workArea.width, pillLength);
  const y = edge === "top" ? workArea.y : workArea.y + workArea.height - pillThickness;
  return { x, y, width: pillLength, height: pillThickness };
}

export function expandedBounds(edge: DockEdge, offset: number, workArea: WorkAreaBounds): Bounds {
  const thickness = PILL_THICKNESS + PANEL_EXTRA;
  if (isVerticalEdge(edge)) {
    const y = workArea.y + clampOffset(offset, workArea.height, PANEL_LENGTH);
    const x = edge === "left" ? workArea.x : workArea.x + workArea.width - thickness;
    return { x, y, width: thickness, height: PANEL_LENGTH };
  }
  const x = workArea.x + clampOffset(offset, workArea.width, PANEL_LENGTH);
  const y = edge === "top" ? workArea.y : workArea.y + workArea.height - thickness;
  return { x, y, width: PANEL_LENGTH, height: thickness };
}

/** Offset of the pill/panel along its docked edge, derived from a dropped bounds rect. */
export function offsetFromBounds(edge: DockEdge, bounds: Bounds): number {
  return isVerticalEdge(edge) ? bounds.y : bounds.x;
}

/** Transparent breathing room around the card, left for its drop shadow to render into. */
export const SHADOW_MARGIN = 22;

interface EdgeInset {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Margin is omitted on the side flush against the physical screen edge. */
function marginInsetForEdge(edge: DockEdge): EdgeInset {
  switch (edge) {
    case "right":
      return { left: SHADOW_MARGIN, top: SHADOW_MARGIN, right: 0, bottom: SHADOW_MARGIN };
    case "left":
      return { left: 0, top: SHADOW_MARGIN, right: SHADOW_MARGIN, bottom: SHADOW_MARGIN };
    case "top":
      return { left: SHADOW_MARGIN, top: 0, right: SHADOW_MARGIN, bottom: SHADOW_MARGIN };
    case "bottom":
      return { left: SHADOW_MARGIN, top: SHADOW_MARGIN, right: SHADOW_MARGIN, bottom: 0 };
  }
}

/** Converts a logical (flush, no-margin) card rect into the actual window rect. */
export function toWindowBounds(rect: Bounds, edge: DockEdge | null): Bounds {
  if (!edge) {
    return {
      x: rect.x - SHADOW_MARGIN,
      y: rect.y - SHADOW_MARGIN,
      width: rect.width + SHADOW_MARGIN * 2,
      height: rect.height + SHADOW_MARGIN * 2,
    };
  }
  const inset = marginInsetForEdge(edge);
  return {
    x: rect.x - inset.left,
    y: rect.y - inset.top,
    width: rect.width + inset.left + inset.right,
    height: rect.height + inset.top + inset.bottom,
  };
}

/** Inverse of toWindowBounds: recovers the logical card rect from a window rect. */
export function fromWindowBounds(rect: Bounds, edge: DockEdge | null): Bounds {
  if (!edge) {
    return {
      x: rect.x + SHADOW_MARGIN,
      y: rect.y + SHADOW_MARGIN,
      width: rect.width - SHADOW_MARGIN * 2,
      height: rect.height - SHADOW_MARGIN * 2,
    };
  }
  const inset = marginInsetForEdge(edge);
  return {
    x: rect.x + inset.left,
    y: rect.y + inset.top,
    width: rect.width - inset.left - inset.right,
    height: rect.height - inset.top - inset.bottom,
  };
}
