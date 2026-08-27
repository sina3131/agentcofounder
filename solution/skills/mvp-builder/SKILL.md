---
name: mvp-builder
description: Turn a non-technical product idea into a small, tested browser application while recording assumptions.
---

# MVP Builder

Fill the seed. Do not add packages. Do not invent a backend. Do not wait for approval.
Only do work that serves implied journeys, persistence, robustness, UI/domain/storage boundaries, usable UI, or a valid report. Skip the rest.
Re-read `spec.json` instead of restating the idea. Public journey guidance is already in the system prompt; do not copy it.

## 1. Spec ledger

Write `spec.json` before any product source. Then implement only that list.

```json
{
  "entity": "the primary record",
  "attributes": ["field"],
  "implied_journeys": ["add and show", "persist across refresh"],
  "omitted_journeys": ["a journeys.md pattern the idea does not imply, and why"],
  "assumptions": ["ambiguity and the decision"],
  "files": ["src/domain/types.ts", "src/domain/operations.ts", "src/ui/...", "src/App.tsx"]
}
```

## 2. Tests before code

From `implied_journeys`, write Vitest + Testing Library tests with `getByRole` / `getByLabelText` only. Run `npm test` once and confirm they fail. Do not implement yet. Do not weaken tests. Do not count seed tests as product journeys. No skipped or todo tests. Do not test startup.

## 3. Implement the spec

`App.tsx` only wires layers.

- `src/domain/` types plus pure operations. Never import React.
- `src/storage/` reuse `createLocalStorageRepository`. Never call `localStorage` from `src/ui`.
- `src/ui/` plus `AppShell`, `Field`, `FilterBar`, `StatusMessage`, `EmptyState`. Do not invent a form from scratch.
- Accessible name equals the visible label. Empty collection uses `EmptyState`. Validation sits next to the field.

## 4. Self-heal (cap 3)

Run `npm test` then `npm run build` once. On failure: use the first assertion and the named file only — do not paste Vitest JSON. Patch once, re-run. Stop after 3 repair cycles.

## 5. Tick journeys, judge, report

Re-read `spec.json`. Each `implied_journeys` entry must appear in some `tests_run.journey`. Then confirm:

- Errors render next to fields
- Data survives remount via the repository
- Malformed JSON does not crash
- Folders are `domain/` `storage/` `ui/`
- UI does not import `localStorage`; domain does not import React

Write `report.partial.json`:

```json
{
  "status": "success",
  "app_url": "http://localhost:3000",
  "start_command": "npm run dev",
  "summary": "Short description of the application",
  "implemented_features": ["Feature"],
  "assumptions": ["Ambiguity and the decision made"],
  "tests_run": [
    {
      "command": "npm test",
      "journey": "User-visible behaviour that was verified",
      "result": "passed"
    }
  ]
}
```

Use `success` only when `tests_run` contains at least one user journey and every entry passed. Use `partial` when any journey failed or was not run, and `failed` when the app cannot run. Never invent a passing test. Use only `passed` or `failed`. Record an unrun check as `failed` and explain why in its journey.
