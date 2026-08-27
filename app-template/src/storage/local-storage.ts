import type { Repository } from "./types.js";

export interface LocalStorageRepositoryOptions<T> {
  key: string;
  version: number;
  fallback: T;
}

interface Envelope<T> {
  version: number;
  data: T;
}

function isEnvelope(value: unknown): value is Envelope<unknown> {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.version === "number" && "data" in candidate;
}

function readRaw(key: string): string | null {
  try {
    return globalThis.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): void {
  try {
    globalThis.localStorage.setItem(key, value);
  } catch {
    // Quota, private mode, or missing storage must not crash the app.
  }
}

function persistFallback<T>(key: string, version: number, fallback: T): T {
  const envelope: Envelope<T> = { version, data: fallback };
  writeRaw(key, JSON.stringify(envelope));
  return fallback;
}

export function createLocalStorageRepository<T>(
  options: LocalStorageRepositoryOptions<T>,
): Repository<T> {
  const { key, version, fallback } = options;

  return {
    load(): T {
      const raw = readRaw(key);
      if (raw === null) return fallback;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (!isEnvelope(parsed) || parsed.version !== version) {
          return persistFallback(key, version, fallback);
        }
        return parsed.data as T;
      } catch {
        return persistFallback(key, version, fallback);
      }
    },
    save(value: T): void {
      const envelope: Envelope<T> = { version, data: value };
      writeRaw(key, JSON.stringify(envelope));
    },
  };
}
