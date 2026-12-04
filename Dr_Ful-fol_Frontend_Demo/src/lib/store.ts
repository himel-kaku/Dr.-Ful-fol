import { useSyncExternalStore } from "react";
import type { DB, User } from "../types";
import { buildSeedData, DATA_VERSION } from "../data/seed";

/**
 * A tiny in-browser "database" for the demo.
 * Everything is saved in localStorage so it survives a refresh.
 * Later, replace the functions in api.ts with real HTTP calls; the screens stay the same.
 */
const KEY = "drfulfol-demo-db";
const AUTH_KEY = "drfulfol-demo-user";

function load(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DB;
      if (parsed.version === DATA_VERSION) return parsed;
    }
  } catch {
    /* ignore and reseed */
  }
  return buildSeedData();
}

let db: DB = load();
let currentUserId: string | null = (() => {
  try {
    return localStorage.getItem(AUTH_KEY);
  } catch {
    return null;
  }
})();

const listeners = new Set<() => void>();
let snapshot = { db, currentUserId };

function emit() {
  snapshot = { db, currentUserId };
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
    if (currentUserId) localStorage.setItem(AUTH_KEY, currentUserId);
    else localStorage.removeItem(AUTH_KEY);
  } catch {
    /* storage may be unavailable; demo still works in memory */
  }
  listeners.forEach((l) => l());
}

export function getDB(): DB {
  return db;
}

/** Apply a change to the database (immutably) and notify the UI. */
export function update(fn: (draft: DB) => DB) {
  db = fn(structuredClone(db));
  emit();
}

export function setCurrentUser(id: string | null) {
  currentUserId = id;
  emit();
}

export function resetDemo() {
  db = buildSeedData();
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore() {
  return useSyncExternalStore(subscribe, () => snapshot);
}

export function useDB(): DB {
  return useStore().db;
}

export function useCurrentUser(): User | null {
  const { db, currentUserId } = useStore();
  return db.users.find((u) => u.id === currentUserId) ?? null;
}

export const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`;
