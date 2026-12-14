import type { ObservableSnapshot } from "@deepseek-ai/dsh-client-store";
import {
  type BrandSettings,
  DEFAULT_SETTINGS,
  decodeSettings,
  equalSettings,
  STORAGE_KEY,
} from "./settings.ts";

export interface SettingsStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const SETTINGS_ENDPOINT = "/dsh-brand-setting/settings";

export class BrandStore implements ObservableSnapshot<BrandSettings> {
  private snapshot: BrandSettings = { ...DEFAULT_SETTINGS };
  private readonly listeners = new Set<() => void>();
  private readonly storage: SettingsStorage | null;

  constructor(storage: SettingsStorage | null) {
    this.storage = storage;
    try {
      const raw = storage?.getItem(STORAGE_KEY);
      if (raw) this.snapshot = decodeSettings(JSON.parse(raw)) ?? { ...DEFAULT_SETTINGS };
    } catch {
      // Unavailable or malformed storage must never prevent DSH from booting.
    }
  }

  getSnapshot = (): BrandSettings => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  commit(value: BrandSettings): BrandSettings {
    const settings = decodeSettings(value);
    if (!settings) throw new Error("invalid-settings");
    if (!this.storage) throw new Error("storage-unavailable");
    // Persist first: quota/privacy errors leave the active branding untouched.
    this.storage.setItem(STORAGE_KEY, JSON.stringify(settings));
    this.publish(settings);
    this.persistToServer(settings);
    return this.snapshot;
  }

  hydrateFromServer(): () => void {
    if (typeof fetch !== "function") return () => {};
    let cancelled = false;
    void fetch(SETTINGS_ENDPOINT, { credentials: "same-origin", cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: unknown) => {
        if (cancelled) return;
        const remote = decodeSettings(data);
        if (remote) {
          try {
            this.storage?.setItem(STORAGE_KEY, JSON.stringify(remote));
          } catch {
            // Ignore localStorage quota/privacy errors when hydrating from server.
          }
          this.publish(remote);
        } else if (data === null && !equalSettings(this.snapshot, DEFAULT_SETTINGS)) {
          // One-time migration: push existing local settings to server.
          this.persistToServer(this.snapshot);
        }
      })
      .catch(() => {
        // Offline or host without webServer route: stay on localStorage seamlessly.
      });
    return () => {
      cancelled = true;
    };
  }

  private persistToServer(settings: BrandSettings): void {
    if (typeof fetch !== "function") return;
    void fetch(SETTINGS_ENDPOINT, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(settings),
    }).catch(() => {
      // Best-effort server sync; localStorage already holds the committed state.
    });
  }

  acceptExternal(raw: string | null): void {
    if (raw === null) {
      this.publish({ ...DEFAULT_SETTINGS });
      return;
    }
    try {
      const settings = decodeSettings(JSON.parse(raw));
      if (settings) this.publish(settings);
    } catch {
      // Ignore malformed writes by other tabs; keep the last valid snapshot.
    }
  }

  private publish(value: BrandSettings): void {
    if (equalSettings(value, this.snapshot)) return;
    this.snapshot = value;
    for (const listener of this.listeners) listener();
  }
}
