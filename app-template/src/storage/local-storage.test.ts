import { beforeEach, describe, expect, it } from "vitest";
import { createLocalStorageRepository } from "./local-storage.js";

const KEY = "seed-repository-test";

beforeEach(() => {
  localStorage.clear();
});

describe("createLocalStorageRepository", () => {
  it("round-trips JSON through load and save", () => {
    const repository = createLocalStorageRepository({
      key: KEY,
      version: 1,
      fallback: [] as Array<{ id: string; label: string }>,
    });

    const records = [{ id: "1", label: "alpha" }];
    repository.save(records);

    expect(repository.load()).toEqual(records);
    const stored = JSON.parse(localStorage.getItem(KEY) ?? "null") as {
      version: number;
      data: unknown;
    };
    expect(stored.version).toBe(1);
    expect(stored.data).toEqual(records);
  });

  it("recovers to the fallback when stored JSON is malformed", () => {
    localStorage.setItem(KEY, "{not-json");
    const fallback: Array<{ id: string }> = [];
    const repository = createLocalStorageRepository({
      key: KEY,
      version: 1,
      fallback,
    });

    expect(repository.load()).toEqual(fallback);
    expect(() => JSON.parse(localStorage.getItem(KEY) ?? "")).not.toThrow();
  });
});
