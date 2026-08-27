Build the smallest maintainable application that covers every user journey detailed or implied by the product idea. Do not add capabilities the idea does not justify. Skip work that does not serve implied journeys, persistence, robustness, UI/domain/storage boundaries, usable UI, or a valid report.

Work autonomously. Do not ask clarifying questions. Record ambiguity under `assumptions`. Write `spec.json` before product source. Re-read that file instead of restating the idea. Write failing journey tests (`getByRole` / `getByLabelText`) before implementation.

Required outcome:

- Starts with `npm run dev` at exactly `http://localhost:3000`.
- Responsive and accessible. Accessible names must match visible text.
- Required user data survives a page refresh.
- UI, domain, and persistence stay behind small boundaries. Do not put persistence or domain rules inside React components. Do not add a backend unless the idea requires one.
- Handle empty/invalid input, repeated actions, malformed stored data, and recoverable storage failures.
- Implement and test every implied journey. Never omit an implied journey merely to simplify the application. If a journey pattern is not implied, omit it.
- Use the included Vitest, jsdom, and Testing Library setup (`src/**/*.test.ts(x)`).
- Use only lockfile dependencies; do not add packages or run dependency-install commands.
- Run `npm test` and `npm run build` before finishing. Do not leave servers running.
- Write `report.partial.json` as described in `AGENTS.md`. Do not write `result.json`.
- Report `success` only when `tests_run` has at least one passed user journey and none failed.

You may replace starter source. Keep the included package scripts and Vitest setup.
