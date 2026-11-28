import { screen } from "electron";
import type { WorkAreaBounds } from "../shared/ipc-contract.js";

export * from "../shared/windowGeometry.js";

export function workAreaForPoint(point: { x: number; y: number }): WorkAreaBounds {
  return screen.getDisplayNearestPoint(point).workArea;
}
