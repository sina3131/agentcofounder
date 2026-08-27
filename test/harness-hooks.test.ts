import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  containsLocalStorage,
  continuationReason,
  coverageGap,
  firstFailureExcerpt,
  isPackageInstallCommand,
  isUiSourcePath,
  summarizeBashOutput,
} from "../solution/extensions/harness-hooks.js";

const temporaryDirectories: string[] = [];

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true })));
});

describe("harness hooks", () => {
  it("blocks package installs but allows test and build", () => {
    expect(isPackageInstallCommand("npm install lodash")).toBe(true);
    expect(isPackageInstallCommand("npm i react")).toBe(true);
    expect(isPackageInstallCommand("npm ci")).toBe(true);
    expect(isPackageInstallCommand("npm test")).toBe(false);
    expect(isPackageInstallCommand("npm run build")).toBe(false);
  });

  it("detects localStorage only under src/ui", () => {
    expect(isUiSourcePath("/app", "src/ui/Field.tsx")).toBe(true);
    expect(isUiSourcePath("/app", "src/App.tsx")).toBe(false);
    expect(isUiSourcePath("/app", "src/storage/local-storage.ts")).toBe(false);
    expect(containsLocalStorage("window.localStorage.setItem('x', '1')")).toBe(true);
    expect(containsLocalStorage("repository.save(items)")).toBe(false);
  });

  it("keeps the first failing assertion instead of the full log", () => {
    const output = `${"ok\n".repeat(40)} FAIL  src/App.test.tsx\nAssertionError: expected true to be false\n❯ src/App.test.tsx:12:5\n`;
    const excerpt = firstFailureExcerpt(output, 200);
    expect(excerpt).toContain("FAIL  src/App.test.tsx");
    expect(excerpt).toContain("AssertionError");
    expect(excerpt).toContain("[harness: truncated");
    expect(excerpt.startsWith("ok")).toBe(false);
  });

  it("requires tests_run to tick each implied journey", () => {
    expect(
      coverageGap(
        { implied_journeys: ["add a record", "persist across refresh"] },
        {
          tests_run: [
            { command: "npm test", journey: "Add a record and see it in the list", result: "passed" },
          ],
        },
      ),
    ).toContain("persist across refresh");
    expect(
      coverageGap(
        { implied_journeys: ["add a record"] },
        { tests_run: [{ command: "npm test", journey: "Add a record", result: "passed" }] },
      ),
    ).toBeUndefined();
  });

  it("summarizes oversized failing bash test output", () => {
    const summarized = summarizeBashOutput(
      "npm test",
      true,
      `${"noise\n".repeat(80)} FAIL  src/x.test.tsx\nAssertionError: boom\n`,
    );
    expect(summarized).toContain("FAIL  src/x.test.tsx");
    expect(summarized).not.toContain("noise\nnoise");
  });

  it("continues when spec or report is missing, and when journeys are unticked", async () => {
    const appRoot = await mkdtemp(path.join(os.tmpdir(), "harness-hooks-"));
    temporaryDirectories.push(appRoot);

    expect(await continuationReason(appRoot, async () => ({ code: 0, output: "" }))).toContain("spec.json");

    await writeFile(
      path.join(appRoot, "spec.json"),
      JSON.stringify({ implied_journeys: ["add a record", "persist across refresh"] }),
      "utf8",
    );
    expect(await continuationReason(appRoot, async () => ({ code: 1, output: "FAIL src/a.test.tsx" }))).toContain(
      "npm test failed",
    );
    expect(await continuationReason(appRoot, async () => ({ code: 0, output: "" }))).toContain(
      "report.partial.json",
    );

    await writeFile(
      path.join(appRoot, "report.partial.json"),
      JSON.stringify({
        tests_run: [{ command: "npm test", journey: "Add a record", result: "passed" }],
      }),
      "utf8",
    );
    expect(await continuationReason(appRoot, async () => ({ code: 0, output: "" }))).toContain(
      "persist across refresh",
    );
  });
});
