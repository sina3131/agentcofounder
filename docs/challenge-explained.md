# What this challenge is, in plain language

This note is a reading of the repository’s own documentation: the root `README.md`, `contract-public/`, `docs/organizer-checklist.md`, `solution/`, and `app-template/AGENTS.md`. It is not the official scoring spec. Official judging uses a **hidden idea** and **hidden browser tests** that are not in this repo.

For a plain-language walkthrough of the nine later harness upgrades (stocked kitchen, fridge list, door locks, send-back loop), see [`harness-changes-explained.md`](./harness-changes-explained.md).

---

## The challenge in one sentence

You do **not** hand-build the book app. You improve an **autonomous coding agent** so that, given a plain-English product idea, it builds a working, tested web app **by itself**, cheaply and reliably — and a **harness** proves that it actually did so.

The practice idea in this repo is a personal library tracker. The **real** judging idea will be different. Do not bake “books” into reusable strategy.

---

## For a 90-year-old grandma

Imagine you tell a very eager helper: “I lend my books to family and I forget who has what. Make me a simple thing on the computer so I can write down each book, who borrowed it, and see what’s still out.”

You leave the room. You are not allowed to sit there and type the program yourself.

When you come back, there should be a little program on the computer that does exactly that. You can open it like a webpage. If you add a book and refresh the page, the book is still there. If something is missing from your request, the helper should not invent extra gadgets you never asked for.

The contest is not “who can write the nicest book list.” The contest is: **who trained the helper so it can listen to a new request, go off and build the right little program, check its own work, and not waste money doing it.**

The organizers will later whisper a *different* request that the teams have never seen. The helper that still builds the right thing wins. The helper that only memorized “books” will fail.

There is also a **supervisor** in the room. The helper is not allowed to mark its own homework. The supervisor copies a blank starter kit, starts the helper, watches what it does, counts how much talking (tokens) it used, then independently checks: did the tests pass, does the program actually start, can someone open it in a browser? That supervisor is the **harness**.

---

## For a junior data scientist

This is an **agent evaluation / agent-efficiency** challenge, not a frontend homework.

**Task.** Given a natural-language product spec, a coding agent (Pi, pinned at `@earendil-works/pi-coding-agent@0.84.1`) must produce a small React/Vite SPA at `http://localhost:3000`, with:

- every journey the idea **details or implies**
- no substitute features the idea does not justify
- local persistence when the idea is single-user
- Vitest + Testing Library tests for those journeys
- a `report.partial.json` that does **not** include token totals

**What you optimize.** Not the book domain. You own `solution/`: system prompt, skill, extension, or even a different runner strategy. The hidden eval idea will differ. Domain vocabulary in reusable code is leakage and will hurt you.

**What “good” means, operationally.**

1. **Coverage:** implied journeys implemented and tested (`tests_run` all `passed`, at least one journey).
2. **Honesty:** the runner, not the model, writes `result.json` token fields from Pi’s `message_end` events.
3. **Independent verification:** the harness re-runs Vitest, `npm run build`, and a short-lived `npm run dev` on port 3000 (`harness_checks`).
4. **Efficiency (ranking, defined by organizers later):** token use (and possibly wall time / cost). Default thinking is `off` so reasoning tokens do not inflate the bill. Cache-write weighting is an organizer decision, not computed in this starter.

**Train/test split analogy.** `contract-public/development-idea.txt` is a **dev placeholder** (library tracker). Official judging is a **held-out prompt** passed as `--idea-file`, plus private browser journeys run **outside** the submission. Fitting the book story is overfitting.

**Unit of work.** One autonomous Pi invocation per `npm run challenge`. Participant improvements: shorter prompts, better skills, test-and-repair loops, prompt caching, SDK/RPC instead of one CLI call. Still one evaluated run.

---

## Structure of this codebase

```text
agentcofounder/
├── solution/                 YOU CHANGE THIS  (agent strategy)
│   ├── system-prompt.md
│   ├── skills/mvp-builder/
│   └── extensions/
│       ├── protected-paths.ts
│       └── harness-hooks.ts
├── contract-public/          PUBLIC RULES  (idea, journeys, result schema)
├── app-template/             BLANK APP SEED  (copied every run)
├── src/                      HARNESS / RUNNER  (start Pi, verify, write result)
├── test/                     TESTS OF THE HARNESS  (not of the book app)
├── output/app/               THROWAWAY generated app  (reset every run)
├── artifacts/runs/           AUDIT TAPE  (events, sessions, logs)
├── docs/                     organizer notes + this explanation
└── result.json               official run report  (harness-owned)
```

```mermaid
flowchart TD
  idea["Idea text\ncontract-public/development-idea.txt"]
  prepare["prepareOutput()\nwipe output/app\ncopy app-template"]
  pi["Pi agent\nreads solution/ prompt + skill\nwrites the app"]
  partial["report.partial.json\nmodel-owned story"]
  events["artifacts/runs/run-id/\nevents.jsonl"]
  verify["verifyGeneratedApp()\nvitest + build + probe :3000"]
  result["result.json\nharness-owned totals"]

  idea --> prepare --> pi
  pi --> partial
  pi --> events
  events --> result
  partial --> result
  verify --> result
```

### `solution/` — why it exists, how it works

This is the **only surface the challenge wants you to own**.

| Piece | Why it is there | How it works |
|---|---|---|
| `system-prompt.md` | Tells the agent *what “done” means* without naming books | Appended to Pi’s system prompt together with journeys and `AGENTS.md` |
| `skills/mvp-builder/` | A reusable recipe: extract entity → cover implied journeys → persist locally → test → write the partial report | Passed to Pi as `--skill` |
| `extensions/protected-paths.ts` | Stops the agent from editing the harness, `.env`, or `result.json`; also strips Pi’s docs-reference block so it does not wander into package internals | Pi `tool_call` hook blocks `write`/`edit` outside the generated app |

The starter runs **one** Pi process. You may replace that strategy, but the official judge still needs a valid `result.json` with the schema’s required fields.

### `contract-public/` — the public contract

| Piece | Why | How |
|---|---|---|
| `development-idea.txt` | The default **input**. Today: grandma’s library. Organizers replace this before a real contest; hidden eval uses `--idea-file` | Read by `run-challenge.ts` and given to Pi as the user message |
| `journeys.md` | Domain-neutral coverage checklist (add/edit/delete, filter, derived count, persist). **Not** a feature shopping list | Appended to the system prompt verbatim |
| `result.schema.json` | Machine-checkable shape of a finished run | `npm run validate:result` |
| `tests/README.md` | Reminds you: official browser tests live **outside** this repo | You may add extra tests; they are not the hidden judge |

**Authoritative rule from the docs:** implement every journey the *idea* details or implies. If a pattern in `journeys.md` is not implied, omit it and write why in `assumptions`. Do not invent extras to look busy.

### `app-template/` — the blank canvas

A tiny React + Vite + Vitest seed: placeholder UI, **no product tests**, lockfile already pinned. Scripts:

- `npm run dev` → Vite on **exactly port 3000** (`--strictPort`)
- `npm test` → Vitest
- `npm run build` → `tsc --noEmit && vite build`

**Why:** every team starts from the same empty app. The agent may replace source files but must keep these scripts so the harness can verify.

Each run copies this into `output/app/` (see `prepare-output.ts`), then `npm ci` there.

### `src/` — the harness (runner)

| File | Job |
|---|---|
| `run-challenge.ts` | CLI: prepare workspace, spawn Pi, collect events, compose `result.json` |
| `prepare-output.ts` | Safely reset `output/app` from the seed; refuse symlink tricks |
| `usage.ts` | Parse Pi JSONL `message_end` events into token totals and `call_log` |
| `result.ts` | Merge partial report + usage + verification; write **two** `result.json` files (app dir and repo root) with location-aware `start_command` |
| `verify-app.ts` | Independent Vitest, production build, start server, HTTP probe, then **kill** the process group |
| `validate-result.ts` | Schema check |
| `port-owner.ts` | If Pi left a listener on 3000, reclaim only same-user processes whose cwd is the generated app; never kill a pre-existing listener |
| `process-tree.ts` | Terminate Pi and Vite trees cleanly |
| `types.ts` | TypeScript shapes for all of the above |

**Important behaviour you already hit:** after a successful run the Vite smoke test is **shut down**. `npm run challenge` is generate + verify + exit. To look at the app you then `cd output/app && npm run dev`.

### `output/app/` and `artifacts/runs/`

- `output/app/` is **disposable**. Next `npm run challenge` wipes it.
- `artifacts/runs/<run-id>/` keeps `events.jsonl`, fd, `idea.txt`, test/build/dev logs. Judges recompute tokens from this tape. The model’s `report.partial.json` is **never** the scoring authority for usage.

### `test/`

Tests of the **runner** (reset safety, telemetry math, verification). Not tests of the generated book app.

---

## What is a harness?

### For a 90-year-old grandma

A harness is the **exam room and the invigilator**, not the student.

The student is the AI helper. The harness sits the helper down, gives it the question, times it, does not let it scribble on the answer key, then independently marks the work: “Does the little program actually open? Did the tests pass? How much chatting did it take?”

Without a harness, every team would say “we succeeded” and there would be no fair way to compare.

### For a 3-to-6-year-old

Imagine a **cookie contest**.

You do not just eat the cookies. A grown-up:

1. gives everyone the **same empty kitchen**
2. reads the **recipe out loud once**
3. watches so nobody peeks at the judge’s secret recipe
4. counts how much flour and time you used
5. tastes the cookies **themselves**, not from a note you wrote that says “delicious”

That whole grown-up job is the harness. The cookies are the app. You (the team) are trying to teach the cook (the agent) to bake well from a new recipe.

### For a junior ML engineer

A **harness** is the evaluation runtime around a model/agent:

- **Fixed substrate:** same seed app, same Node/Pi versions, same command (`npm run challenge`)
- **Isolation:** generated workspace reset every run; writes to harness-owned files blocked
- **Oracle that the agent cannot grade:** Vitest binary, production build, HTTP probe on :3000
- **Telemetry you do not trust the policy to self-report:** parse `message_end` usage from the event stream
- **Contract:** `result.schema.json` + dual `result.json` paths
- **Held-out eval:** hidden idea via `--idea-file`; hidden browser journeys in another process/container

It is closer to an RL **environment + wrapper** (Gym/Gymnasium) or an **eval harness** (HELM, Inspect, SWE-bench) than to a training loop. The “episode” is one challenge run. Reward/ranking is organizer-defined (quality + weighted tokens/cost). This starter **does not** compute the efficiency score; it only emits the audit fields.

It is **not** a security sandbox. Docs are explicit: shell/symlinks can bypass the in-process path guard. Official judging must use a container/VM.

---

## Parts of *this* harness

Think of five layers. All of them exist so the agent cannot mark its own homework.

### 1. Preparation (the empty kitchen)

`prepareOutput` deletes the previous generated app, copies `app-template` into `output/app`, installs the pinned lockfile. Everyone starts equal.

### 2. Agent invocation (the student working)

Pi is spawned in `--mode json --offline` with:

- your `system-prompt.md`
- `journeys.md`
- `AGENTS.md` from the copied app
- the idea as the user message
- `--extension` protected-paths
- `--skill` mvp-builder
- optional `CHALLENGE_PROVIDER` / `CHALLENGE_MODEL` / `CHALLENGE_THINKING`

Working directory is `output/app`. Timeout default 15 minutes.

### 3. Guardrails (the invigilator’s rules)

The extension blocks `write`/`edit` outside the app, into `.git`, `node_modules`, `result.json`, and env files. It does **not** fully sandbox `bash`.

### 4. Independent verification (tasting the cookies)

After Pi exits:

1. Run the pinned Vitest; reject zero tests, skips, and todos
2. `npm run build`
3. Start `npm run dev`, probe `http://localhost:3000`, then kill the tree

These become `harness_checks`. If Pi “succeeded” but verification fails, status drops to `partial`.

### 5. Result assembly (the official score sheet)

- Model may write only `report.partial.json` (story: summary, features, assumptions, `tests_run`)
- Runner writes `result.json` with usage from events, `harness_checks`, `port_reclamation`, `pi_exit_code`
- Same object at repo root and `output/app/result.json`; only `start_command` differs so it works from either directory

Judges must recompute tokens from `events.jsonl` / session JSONL. Disagreement with `result.json` is an audit failure.

---

## Five examples of harnesses

### Example 1 — This repo (AgentCofounder)

**Created:** organizers ship a pinned Pi, a blank Vite app, a runner, and a result schema.

**Used:** `npm run challenge` → agent builds an app from an idea → harness verifies and writes `result.json`.

**Why:** so “the agent built a product” is a **measured episode**, not a demo on someone’s laptop. Hidden idea + hidden browser tests keep teams from overfitting the library story.

### Example 2 — School exam booklet + answer key

**Created:** the exam board prints identical booklets and keeps the mark scheme secret.

**Used:** students write in the booklet; a different person marks with the scheme.

**Why:** if students marked themselves, everyone would get 100%. Same reason `result.json` token fields are not written by the model.

### Example 3 — SWE-bench / coding-agent evals

**Created:** a dataset of GitHub issues, a gold patch, and a script that applies the agent’s patch and runs the project’s tests in a container.

**Used:** agent proposes a patch; harness applies it and runs tests; pass/fail + time/tokens logged.

**Why:** “the model said it fixed the bug” is not a metric. Unit tests in the original repo are the oracle. AgentCofounder is the same idea, except the oracle is *generated-app tests + harness smoke + later hidden browser tests*, and the input is a product idea instead of a GitHub issue.

### Example 4 — A bakery’s recipe test kitchen

**Created:** a standard oven, a scale, a timer, and a tasting panel that is not the chef.

**Used:** chef gets a new recipe card, bakes once, panel scores taste; scale records grams of butter (tokens).

**Why:** compare chefs fairly. A chef who uses 10× the butter for the same cake loses the efficiency ranking even if the cake is fine. That is why thinking defaults to `off` and why cache weighting will be specified by organizers.

### Example 5 — ML experiment tracker (not quite the same, but close)

**Created:** a training script plus a wrapper that sets seed, logs hyperparameters, runs a frozen eval set, and refuses to let the training loop edit the eval labels.

**Used:** you change the model/prompt (here: `solution/`); you do **not** change the eval labels (here: hidden idea + schema).

**Why:** otherwise you overfit. Putting “book” and “borrower” into the reusable skill is like copying eval labels into the training set. The docs say: do not add the challenge idea’s domain vocabulary to reusable code.

---

## What *you* are supposed to do as a participant

1. Treat `npm run challenge` as the experiment loop.
2. Change **agent strategy** in `solution/` (prompt, skill, extension, runner) so a *new* idea still yields a working, tested app.
3. Keep the harness honest: do not let the model write `result.json`; do not skip tests; do not add undeclared packages.
4. After a run, if you want to *use* the app: `cd output/app && npm run dev`.
5. Assume final scoring uses a **different idea** and **browser tests you cannot see**.

The main problem is not “build a library app.” The main problem is:

**Build a coding agent setup that turns an unseen product paragraph into a correct, tested, startable web app, with usage that a separate harness can audit — and do it efficiently.**
