export type View = "first-run" | "collapsed" | "expanded" | "settings";

export interface ViewState {
  view: View;
}

export type ViewAction =
  | { type: "CREDENTIALS_READY" }
  | { type: "CREDENTIALS_CLEARED" }
  | { type: "EXPAND" }
  | { type: "COLLAPSE" }
  | { type: "OPEN_SETTINGS" }
  | { type: "BACK" };

export const initialViewState: ViewState = { view: "first-run" };

export function viewReducer(state: ViewState, action: ViewAction): ViewState {
  switch (action.type) {
    case "CREDENTIALS_READY":
      return { view: "collapsed" };
    case "CREDENTIALS_CLEARED":
      return { view: "first-run" };
    case "EXPAND":
      return state.view === "collapsed" ? { view: "expanded" } : state;
    case "COLLAPSE":
      return { view: "collapsed" };
    case "OPEN_SETTINGS":
      return state.view === "expanded" ? { view: "settings" } : state;
    case "BACK":
      return state.view === "settings" ? { view: "expanded" } : state;
    default:
      return state;
  }
}
