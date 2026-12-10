// SPDX-License-Identifier: GPL-3.0-only
import { useCallback, useEffect, useRef, useState } from "react";
import type { GameId } from "./types";
import {
  completeLevel,
  initialProgress,
  LEGACY_STORAGE_KEY,
  parseProgress,
  STORAGE_KEY,
  type Progress,
} from "./progress";

type ProgressAction =
  | { type: "complete"; id: GameId; level: number }
  | { type: "favorite"; id: GameId; enabled: boolean }
  | { type: "mute"; enabled: boolean };

function readProgress() {
  return parseProgress(
    localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem(LEGACY_STORAGE_KEY),
  );
}

function applyAction(progress: Progress, action: ProgressAction): Progress {
  switch (action.type) {
    case "complete":
      return completeLevel(progress, action.id, action.level);
    case "mute":
      return { ...progress, muted: action.enabled };
    case "favorite": {
      const has = progress.favorites.includes(action.id);
      if (has === action.enabled) return progress;
      const favorites = action.enabled
        ? [...progress.favorites, action.id]
        : progress.favorites.filter((id) => id !== action.id);
      return { ...progress, favorites };
    }
  }
}

export function useProgress() {
  const [progress, setProgress] = useState(() => {
    try {
      return readProgress();
    } catch {
      return initialProgress();
    }
  });
  const [storageError, setStorageError] = useState(false);
  const saved = useRef(progress);
  const pending = useRef<ProgressAction[]>([]);
  const flushing = useRef(false);

  const display = useCallback(() => {
    setProgress(pending.current.reduce(applyAction, saved.current));
  }, []);

  const flush = useCallback(async () => {
    if (flushing.current || pending.current.length === 0) return;
    flushing.current = true;
    // Merge only these actions, never a full snapshot from a stale tab.
    const write = () => {
      const batch = pending.current.slice();
      const next = batch.reduce(applyAction, readProgress());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      pending.current.splice(0, batch.length);
      saved.current = next;
      setStorageError(false);
      display();
    };
    try {
      while (pending.current.length > 0) {
        // The lock covers both the read and the write across updated tabs.
        // Without Web Locks, fresh reads still protect sequential changes.
        if (navigator.locks) await navigator.locks.request(STORAGE_KEY, write);
        else write();
      }
    } catch {
      // Keep unsaved actions visible, then retry on the next action or focus.
      setStorageError(true);
    } finally {
      flushing.current = false;
    }
  }, [display]);

  useEffect(() => {
    const refresh = () => {
      try {
        saved.current = readProgress();
        if (pending.current.length === 0) setStorageError(false);
        display();
      } catch {
        setStorageError(true);
      }
    };
    const onStorage = (event: StorageEvent) => {
      if ([null, STORAGE_KEY, LEGACY_STORAGE_KEY].includes(event.key))
        refresh();
    };
    const onFocus = () => {
      refresh();
      void flush();
    };
    refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", onFocus);
    window.addEventListener("pageshow", onFocus);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("pageshow", onFocus);
    };
  }, [display, flush]);

  const changeProgress = useCallback(
    (action: ProgressAction) => {
      pending.current.push(action);
      display();
      void flush();
    },
    [display, flush],
  );

  return { progress, storageError, changeProgress };
}
