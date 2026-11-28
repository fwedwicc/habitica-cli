export type View =
  | "first-run"
  | "collapsed"
  | "expand-choice"
  | "habits"
  | "dailies"
  | "todos"
  | "rewards"
  | "settings";

export interface ViewState {
  view: View;
}

export type ViewAction =
  | { type: "CREDENTIALS_READY" }
  | { type: "CREDENTIALS_CLEARED" }
  | { type: "EXPAND" }
  | { type: "COLLAPSE" }
  | { type: "CHOOSE_PANEL"; panel: "habits" | "dailies" | "todos" | "rewards" }
  | { type: "OPEN_SETTINGS" }
  | { type: "BACK" };

export const initialViewState: ViewState = { view: "first-run" };

const TASK_PANELS: View[] = ["habits", "dailies", "todos", "rewards"];

export function viewReducer(state: ViewState, action: ViewAction): ViewState {
  switch (action.type) {
    case "CREDENTIALS_READY":
      return { view: "collapsed" };
    case "CREDENTIALS_CLEARED":
      return { view: "first-run" };
    case "EXPAND":
      return state.view === "collapsed" ? { view: "expand-choice" } : state;
    case "COLLAPSE":
      return { view: "collapsed" };
    case "CHOOSE_PANEL":
      return state.view === "expand-choice" ? { view: action.panel } : state;
    case "OPEN_SETTINGS":
      return state.view === "expand-choice" ? { view: "settings" } : state;
    case "BACK":
      if (TASK_PANELS.includes(state.view) || state.view === "settings") {
        return { view: "expand-choice" };
      }
      if (state.view === "expand-choice") return { view: "collapsed" };
      return state;
    default:
      return state;
  }
}
