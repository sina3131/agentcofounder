import type { Item } from "./types.js";

export function trimmed(value: string): string {
  return value.trim();
}

export function isNonEmpty(value: string): boolean {
  return trimmed(value).length > 0;
}

export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createItem(label: string): { ok: true; item: Item } | { ok: false; error: string } {
  if (!isNonEmpty(label)) return { ok: false, error: "Label is required." };
  return { ok: true, item: { id: newId(), label: trimmed(label) } };
}

export function addItem(items: Item[], item: Item): Item[] {
  return [...items, item];
}
