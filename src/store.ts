import { demoData, emptyData } from "./demo";
import type { Store } from "./types";

const KEY = "been.v1";

export function seedStore(): Store {
  return {
    version: 1,
    activeProfile: "demo",
    theme: window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light",
    profiles: [
      { id: "me", name: "Irving", email: "personal profile" },
      { id: "demo", name: "Jamie Doe", email: "demo profile" },
    ],
    data: { me: emptyData(), demo: demoData() },
  };
}

export function loadStore(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Store;
      if (parsed && parsed.version === 1) return parsed;
    }
  } catch {
    // corrupted store — fall through and reseed
  }
  return seedStore();
}

export function saveStore(store: Store) {
  localStorage.setItem(KEY, JSON.stringify(store));
}
