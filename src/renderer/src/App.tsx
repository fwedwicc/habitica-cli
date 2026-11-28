import { useEffect, useReducer, useState, type Dispatch } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HabiticaDataProvider, useHabiticaData } from "./state/HabiticaDataContext.js";
import { initialViewState, viewReducer, type ViewAction, type ViewState } from "./state/viewReducer.js";
import { NotchShell } from "./components/notch/NotchShell.js";
import { CollapsedView } from "./components/notch/CollapsedView.js";
import { ExpandChoicePanel } from "./components/notch/ExpandChoicePanel.js";
import { FirstRunSetup } from "./components/FirstRunSetup.js";
import { HabitsPanel } from "./components/panels/HabitsPanel.js";
import { DailiesPanel } from "./components/panels/DailiesPanel.js";
import { TodosPanel } from "./components/panels/TodosPanel.js";
import { RewardsPanel } from "./components/panels/RewardsPanel.js";
import { SettingsPanel } from "./components/settings/SettingsPanel.js";

export function App() {
  const [checkingCredentials, setCheckingCredentials] = useState(true);
  const [state, dispatch] = useReducer(viewReducer, initialViewState);

  useEffect(() => {
    window.api.credentials.hasStored().then((hasStored) => {
      dispatch({ type: hasStored ? "CREDENTIALS_READY" : "CREDENTIALS_CLEARED" });
      setCheckingCredentials(false);
    });
  }, []);

  if (checkingCredentials) return null;

  if (state.view === "first-run") {
    return (
      <NotchShell isCollapsedView={false} isFirstRun>
        <FirstRunSetup onReady={() => dispatch({ type: "CREDENTIALS_READY" })} />
      </NotchShell>
    );
  }

  return (
    <HabiticaDataProvider>
      <AppShell state={state} dispatch={dispatch} />
    </HabiticaDataProvider>
  );
}

function AppShell({ state, dispatch }: { state: ViewState; dispatch: Dispatch<ViewAction> }) {
  const { character } = useHabiticaData();
  const isCollapsed = state.view === "collapsed";

  return (
    <NotchShell isCollapsedView={isCollapsed} isFirstRun={false} onTap={() => dispatch({ type: "EXPAND" })}>
      <AnimatePresence mode="wait">
        <motion.div
          key={state.view}
          className="view-surface"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          {state.view === "collapsed" && <CollapsedView character={character} />}
          {state.view === "expand-choice" && (
            <ExpandChoicePanel
              character={character}
              onChoosePanel={(panel) => dispatch({ type: "CHOOSE_PANEL", panel })}
              onOpenSettings={() => dispatch({ type: "OPEN_SETTINGS" })}
              onCollapse={() => dispatch({ type: "COLLAPSE" })}
            />
          )}
          {state.view === "habits" && <HabitsPanel onBack={() => dispatch({ type: "BACK" })} />}
          {state.view === "dailies" && <DailiesPanel onBack={() => dispatch({ type: "BACK" })} />}
          {state.view === "todos" && <TodosPanel onBack={() => dispatch({ type: "BACK" })} />}
          {state.view === "rewards" && <RewardsPanel onBack={() => dispatch({ type: "BACK" })} />}
          {state.view === "settings" && (
            <SettingsPanel
              onBack={() => dispatch({ type: "BACK" })}
              onCredentialsCleared={() => dispatch({ type: "CREDENTIALS_CLEARED" })}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </NotchShell>
  );
}
