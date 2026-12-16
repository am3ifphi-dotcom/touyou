"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiGet, readLocal, writeLocal } from "@/lib/game/client";

export type GameState = {
  lightsOff: boolean;
  updatedAt: number;
};

const STORAGE_KEY = "kiriha-north-v1";

const INITIAL: GameState = { lightsOff: false, updatedAt: 0 };

function normalize(value: unknown): GameState | null {
  if (!value || typeof value !== "object") return null;
  const v = value as { lightsOff?: unknown; updatedAt?: unknown };
  if (typeof v.lightsOff !== "boolean") return null;
  return {
    lightsOff: v.lightsOff,
    updatedAt: typeof v.updatedAt === "number" ? v.updatedAt : 0,
  };
}

type GameContextValue = {
  state: GameState;
  patch: (p: Partial<GameState>) => void;
  toggleLights: () => void;
  hydrated: boolean;
};

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(INITIAL);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const local = normalize(readLocal<unknown>(STORAGE_KEY, null));
      let next: GameState = local ?? INITIAL;

      const remote = await apiGet<{ state: unknown }>("/api/progress");
      if (!cancelled) {
        const r = normalize(remote?.state);
        if (r && r.updatedAt > next.updatedAt) next = r;
      }

      if (!cancelled) {
        setState(next);
        setHydrated(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeLocal(STORAGE_KEY, state);
    const timer = window.setTimeout(() => {
      void fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state }),
        keepalive: true,
      }).catch(() => undefined);
    }, 600);
    return () => window.clearTimeout(timer);
  }, [state, hydrated]);

  const patch = useCallback((p: Partial<GameState>) => {
    setState((prev) => ({ ...prev, ...p, updatedAt: Date.now() }));
  }, []);

  const toggleLights = useCallback(() => {
    setState((prev) => ({ ...prev, lightsOff: !prev.lightsOff, updatedAt: Date.now() }));
  }, []);

  const value = useMemo<GameContextValue>(
    () => ({ state, patch, toggleLights, hydrated }),
    [state, patch, toggleLights, hydrated],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
