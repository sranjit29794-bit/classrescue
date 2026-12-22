import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { initialState, reducer, STORAGE_KEY } from "./reducer";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && ((parsed.days && typeof parsed.days === "object") || (Array.isArray(parsed.timetable) && parsed.timetable.length))) {
          dispatch({ type: "hydrate", state: parsed });
        }
      }
    } catch (error) {
      // Corrupt or unavailable storage: keep the seed state.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      // Storage full or blocked: the app keeps working in memory.
    }
  }, [state, hydrated]);

  const value = useMemo(() => ({ state, dispatch, hydrated }), [state, hydrated]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}