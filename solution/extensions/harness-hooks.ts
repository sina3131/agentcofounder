import type { ExtensionAPI, ToolCallEvent, ToolResultEvent } from "@earendil-works/pi-coding-agent";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const RALPH_MAX_CONTINUATIONS = 3;
export const TOOL_RESULT_CHAR_LIMIT = 3500;

const INSTALL_COMMAND = /\b(?:npm\s+(?:install|i|add|ci)|yarn\s+add|pnpm\s+(?:add|install)|bun\s+add)\b/iu;
const LOCAL_STORAGE = /\blocalStorage\b/u;
const TEST_COMMAND = /\b(?:npm\s+test|vitest|npm\s+run\s+test)\b/iu;

export function isPackageInstallCommand(command: string): boolean {
  return INSTALL_COMMAND.test(command);
}

export function isUiSourcePath(appRoot: string, candidate: string): boolean {
  const absolute = path.resolve(appRoot, candidate);
  const relative = path.relative(appRoot, absolute);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return false;
  const segments = relative.split(path.sep);
  return segments[0] === "src" && segments[1] === "ui";
}

export function containsLocalStorage(source: string): boolean {
  return LOCAL_STORAGE.test(source);
}

export function firstFailureExcerpt(output: string, maxChars = TOOL_RESULT_CHAR_LIMIT): string {
  const normalized = output.replaceAll("\r\n", "\n");
  const markers = [/^ FAIL /mu, /AssertionError/u, /^❯ /mu, /TestingLibraryElementError/u];
  let start = 0;
  for (const marker of markers) {
    const match = marker.exec(normalized);
    if (match?.index !== undefined) {
      start = match.index;
      break;
    }
  }
  const slice = normalized.slice(start, start + maxChars).trim();
  if (slice.length < normalized.trim().length) {
    return `${slice}\n[harness: truncated; open the failing file, patch once, re-run npm test]`;
  }
  return slice;
}

export function coverageGap(
  spec: { implied_journeys?: unknown },
  report: { tests_run?: unknown },
): string | undefined {
  const journeys = Array.isArray(spec.implied_journeys)
    ? spec.implied_journeys.filter((item): item is string => typeof item === "string" && item.trim() !== "")
    : [];
  const tests = Array.isArray(report.tests_run) ? report.tests_run : [];
  const failed = tests.filter((test) => {
    if (typeof test !== "object" || test === null) return true;
    return (test as { result?: unknown }).result !== "passed";
  });
  if (failed.length > 0) return "tests_run still contains failed or invalid entries";
  if (journeys.length === 0) return undefined;
  const haystacks = tests
    .map((test) => {
      if (typeof test !== "object" || test === null) return "";
      return String((test as { journey?: unknown }).journey ?? "").toLowerCase();
    })
    .filter(Boolean);
  const missing = journeys.filter(
    (journey) => !haystacks.some((haystack) => haystack.includes(journey.toLowerCase())),
  );
  if (missing.length > 0) {
    return `tests_run does not tick implied journeys: ${missing.join("; ")}`;
  }
  return undefined;
}

export function summarizeBashOutput(command: string, isError: boolean, text: string): string | undefined {
  if (!isError && !TEST_COMMAND.test(command)) return undefined;
  if (!isError && text.length <= TOOL_RESULT_CHAR_LIMIT) return undefined;
  const excerpt = firstFailureExcerpt(text);
  if (excerpt === text.trim() && text.length <= TOOL_RESULT_CHAR_LIMIT) return undefined;
  return excerpt;
}

function toolText(event: ToolResultEvent): string {
  return event.content
    .map((part) => (part && typeof part === "object" && "text" in part ? String(part.text ?? "") : ""))
    .join("\n");
}

async function readJson(filePath: string): Promise<unknown | undefined> {
  try {
    return JSON.parse(await readFile(filePath, "utf8")) as unknown;
  } catch {
    return undefined;
  }
}

export async function continuationReason(
  appRoot: string,
  runTests: () => Promise<{ code: number; output: string }>,
): Promise<string | undefined> {
  const spec = await readJson(path.join(appRoot, "spec.json"));
  if (spec === undefined) {
    return "spec.json is missing. Write it, then tests, then implementation. Re-read spec.json; do not restate the idea.";
  }

  const test = await runTests();
  if (test.code !== 0) {
    return `npm test failed. Use only this excerpt, patch once, re-run:\n${firstFailureExcerpt(test.output)}`;
  }

  const report = await readJson(path.join(appRoot, "report.partial.json"));
  if (report === undefined || typeof report !== "object" || report === null) {
    return "report.partial.json is missing. Complete the judge pass and write it. Do not write result.json.";
  }

  const gap = coverageGap(spec as { implied_journeys?: unknown }, report as { tests_run?: unknown });
  if (gap) return `${gap}. Update tests_run to tick each implied journey, then rewrite report.partial.json.`;
  return undefined;
}

function blockUiLocalStorage(appRoot: string, event: ToolCallEvent): { block: true; reason: string } | undefined {
  if (event.toolName === "write") {
    const filePath = String(event.input.path ?? "");
    const content = String(event.input.content ?? "");
    if (isUiSourcePath(appRoot, filePath) && containsLocalStorage(content)) {
      return {
        block: true,
        reason: "UI must not use localStorage. Persist through src/storage/local-storage.ts from App.tsx.",
      };
    }
  }
  if (event.toolName === "edit") {
    const filePath = String(event.input.path ?? "");
    if (!isUiSourcePath(appRoot, filePath)) return undefined;
    const edits = Array.isArray(event.input.edits) ? event.input.edits : [];
    const injectsStorage = edits.some((edit) =>
      containsLocalStorage(String((edit as { newText?: string }).newText ?? "")),
    );
    if (injectsStorage) {
      return {
        block: true,
        reason: "UI must not use localStorage. Persist through src/storage/local-storage.ts from App.tsx.",
      };
    }
  }
  return undefined;
}

export default function harnessHooks(pi: ExtensionAPI) {
  const appRoot = process.cwd();
  let continuations = 0;

  pi.on("before_agent_start", async (event) => ({
    systemPrompt: `${event.systemPrompt.trim()}\n\nRe-read spec.json if it exists. Do not restate the product idea.`,
  }));

  pi.on("tool_call", async (event, context) => {
    if (event.toolName === "bash" && isPackageInstallCommand(String(event.input.command ?? ""))) {
      if (context.hasUI) context.ui.notify("Blocked package install; use the committed lockfile", "warning");
      return { block: true, reason: "Do not add packages or run dependency-install commands" };
    }
    const blockedStorage = blockUiLocalStorage(appRoot, event);
    if (blockedStorage) {
      if (context.hasUI) context.ui.notify(blockedStorage.reason, "warning");
      return blockedStorage;
    }
    return undefined;
  });

  pi.on("tool_result", async (event) => {
    if (event.toolName !== "bash") return undefined;
    const summarized = summarizeBashOutput(String(event.input.command ?? ""), event.isError, toolText(event));
    if (!summarized) return undefined;
    return { content: [{ type: "text" as const, text: summarized }] };
  });

  pi.on("agent_settled", async () => {
    if (continuations >= RALPH_MAX_CONTINUATIONS) return;
    const reason = await continuationReason(appRoot, async () => {
      const result = await pi.exec("npm", ["test"], { cwd: appRoot, timeout: 120_000 });
      return { code: result.code, output: `${result.stdout}\n${result.stderr}` };
    });
    if (!reason) return;
    continuations += 1;
    try {
      pi.sendUserMessage(
        `Continue (${continuations}/${RALPH_MAX_CONTINUATIONS}). Re-read spec.json. ${reason}`,
      );
    } catch {
      // JSON-mode shutdown can ignore a queued turn; the cap still recorded the attempt.
    }
  });
}
