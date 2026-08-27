# What we changed in the helper’s exam room — and why

This note is for a non-technical reader. It explains the **nine upgrades** we made to the Agent Cofounder *harness* — the exam room around the coding helper — not a change to the practice “library tracker” app itself.

A live visual comparison (old vs new diagrams, charts, and clickable explanations) sits beside this chat as [harness before vs after](/Users/alisina/.cursor/projects/Users-alisina-Agent-co-founder/canvases/harness-before-after.canvas.tsx). Open that file in Cursor to view it.

If you want the contest itself in grandma language, start with [`challenge-explained.md`](./challenge-explained.md). This document is only about **what we added after that**, and **what value it is supposed to create**.

---

## The picture in one kitchen story

You still do **not** bake the cookies. You still do **not** sit the exam.

You hire a very eager helper (the **Pi** coding agent). You leave the room. When you come back, there should be a small program on the computer that matches a request the helper has never seen before.

The **harness** is the kitchen, the recipe card, the locked drawers, and the supervisor who tastes the cookies independently.

**Before these changes**, the kitchen was almost empty, the briefing was long, the helper often invented its own pots and pans, dumped the whole burnt tray on the table when one cookie cracked, and tried to leave before the list was done.

**After these changes**, the kitchen is pre-stocked, the briefing is short, the shopping list lives on the fridge (a file on disk), the helper must taste as it goes, the doors are locked against cheats, and if it tries to leave early the supervisor sends it back — **at most three times**.

That is the whole upgrade. Everything below is that story in more detail.

---

## What “value” means in this contest

Judges do not score our cleverness. They score the **app the helper builds** on a **hidden idea**, plus a valid official report.

Roughly:

| What the judges care about | Why a person would care |
|---|---|
| The screen is usable | Grandma can actually use it |
| Data survives a refresh | Closing the tab does not wipe the list |
| It does not fall over | Empty fields and garbage saved data do not crash it |
| Clean boundaries | The “rules of the shop” are not tangled into the pretty buttons |
| It is maintainable | Someone else could find the files later |
| Every implied journey | If the idea implies “edit a record,” that button exists and works |
| Honest report | The helper cannot write its own grade sheet |
| Efficiency | A helper that talks forever is expensive even if it eventually works |

If a change does not help one of those, we skipped it. We did **not** add extra gadgets (extra skills, web search, extra browsers) because they make the helper worse before it writes a line, and they do not move the score.

---

## Old structure vs new structure

### Old exam room (before)

```text
Idea paragraph
    → empty starter app (almost no ready-made pieces)
    → long talking instructions
    → one recipe card (skill)
    → one lock (do not edit the grade sheet or leave the kitchen)
    → helper works once, often stops early
    → on a failed test: paste the entire error book into memory
    → supervisor grades independently
```

**What went wrong in practice.** A real practice run spent more than half of its talking budget **debugging tests** after the helper had already started coding. It also had no durable “to-do list on the fridge,” so as the conversation got long, it forgot journeys. And nothing forced it to come back if it tried to hand in homework that was still red.

### New exam room (after)

```text
Idea paragraph
    → stocked starter app (layout, form fields, storage drawer, “rules of the shop” folder)
    → short briefing: only do work that earns the score
    → the same one recipe card, rewritten as a scoring contract
    → two locks
          1. still cannot edit the grade sheet or leave the kitchen
          2. cannot buy extra ingredients; cannot hide notes in the pretty buttons;
             cannot dump the whole error book; cannot leave if the fridge list,
             the tasting, or the homework sheet is missing
    → helper writes the fridge list first, then failing tests, then the app
    → if it tries to leave early: send back, max 3 times
    → supervisor grades independently (unchanged)
```

```mermaid
flowchart LR
  subgraph old [Before]
    oIdea[Idea] --> oEmpty[Empty kitchen]
    oEmpty --> oPi[Helper]
    oLong[Long briefing] --> oPi
    oPi --> oInvent[Invent pots]
    oInvent --> oDump[Paste full errors]
    oDump --> oStop[Leave early]
    oStop --> oGrade[Supervisor]
  end
```

```mermaid
flowchart LR
  subgraph new [After]
    nIdea[Idea] --> nKit[Stocked kitchen]
    nKit --> nPi[Helper]
    nShort[Short briefing] --> nPi
    nSkill[One recipe] --> nPi
    nHooks[Door locks] --> nPi
    nPi --> nSpec[Fridge list]
    nSpec --> nTest[Taste first]
    nTest --> nBuild[Cook]
    nBuild --> nRalph{Homework complete?}
    nRalph -->|no, max 3| nPi
    nRalph -->|yes| nGrade[Supervisor]
  end
```

The supervisor at the end is the same: independent tests, a production build, and a quick “does the page actually open?” check. We did not replace the judge. We taught the student and locked the drawers.

---

## The nine changes, in ordinary language

### 1. Work backwards from the score

**Why.** Helpers love to look busy. They add search, extra pages, or a second recipe book that nobody asked for. Busy work does not win. The tasting panel scores specific cookies.

**What we did.** The briefing and the recipe now say: only do work that serves implied user journeys, saving data, not crashing, clean file boundaries, a usable screen, or a valid homework sheet. Skip the rest.

**How it improves the harness.** The harness is no longer “do something impressive.” It is “do the things that are scored.”

**Value.** Fewer wasted tokens. Fewer extra features that the hidden idea did not ask for (those can *hurt*). More chance the hidden journeys are actually there.

---

### 2. Pre-stock the kitchen (do not let the helper go shopping)

**Why.** A model that spends its first hour assembling pots will write a worse dinner, and in this contest it is **not allowed to install new packages**. The lockfile is frozen. If the helper runs `npm install`, it is wasting time or breaking the rules.

**What we did.** The starter app already contains:

- a page frame (`AppShell`)
- a labeled form field that talks to screen readers (`Field`)
- empty and error messages
- a storage drawer that survives a refresh and does not explode on garbage data
- a `domain/` folder for “rules of the shop” with no pretty-button code inside

A new lock on the door **blocks package-install commands**. Tests and build are still allowed.

**How it improves the harness.** The paper’s biggest lever: *environment defaults beat extra intelligence*. The helper copies and fills, instead of inventing architecture.

**Value.** Better UX and persistence **per token**. Less chance of a forbidden install. The tasting panel sees a product-shaped app sooner.

---

### 3. The fridge list is memory (`spec.json`)

**Why.** Helpers forget. A long run is like a conversation that gets too long: the beginning falls out of the window. If the only copy of the idea is in chat, journeys disappear.

**What we did.** Before writing product code, the helper must write a small file on disk: what the record is, which journeys are implied, which journey patterns from the public list are *omitted* and why, and which files it will touch. Later it must **re-read that file**, not re-explain the whole idea.

We did **not** add a “lessons learned across contests” notebook. Official judging is a fresh room every time.

**How it improves the harness.** Disk survives context rot. Chat does not.

**Value.** Hidden browser tests catch missing journeys. A fridge list is how you do not forget “edit” or “persist across refresh.”

---

### 4. Planning: implied vs omitted journeys

**Why.** The public journey pamphlet is a *menu of patterns*, not a shopping list. The idea might not imply a filter. Inventing a filter you were not asked for is as bad as skipping an edit you *were* asked for.

**What we did.** The fridge list has two columns: **implied** (must build and test) and **omitted** (must not fake). Before homework is accepted, each implied journey must show up in the helper’s test story (`tests_run`). If it does not, the door lock will not let the run count as done.

**How it improves the harness.** The plan is a file, not a vibe. Progress is ticked against tests.

**Value.** Coverage of the hidden idea. Honesty about what was left out.

---

### 5. Self-check: taste the cookies the way the judge will click

**Why.** The outer supervisor already re-runs tests. That is not enough if the helper never wrote tests that look like a person using the screen. The hidden judge clicks **roles and labels** (“the button named Add”, “the field named Title”), not secret test IDs.

**What we did.** The recipe still requires: write failing journey tests with `getByRole` / `getByLabelText` **before** implementing. On failure: read the **first** broken assertion and the **named file**, patch once, re-run. No extra browser package.

**How it improves the harness.** Tests are the observer. The helper can see its own mistakes the same way the hidden browser will.

**Value.** Robustness and UX (accessible names). A `success` report that is not a lie.

---

### 6. The “send them back” loop, capped at three (Ralph loop)

**Why.** Helpers try to leave early. They write a pretty screen, skip a journey, or hand in a homework sheet while tests are still red. If you let that stand, you fail hidden tests. If you loop forever, you burn the efficiency ranking.

**What we did.** When the helper says “I am done,” a lock checks the fridge:

1. Is `spec.json` there?
2. Do `npm test` pass?
3. Is `report.partial.json` there? (the homework story — **not** the official grade sheet)
4. Does every implied journey appear in a passing test story?

If not, it gets a short note and is sent back. **Maximum three extra sends.** After that, the supervisor grades whatever is there.

**How it improves the harness.** Completion is checked against **files and tests**, not against the helper’s confidence.

**Value.** Fewer incomplete hand-ins. Bounded extra cost, so efficiency still matters.

---

### 7. Fight forgetfulness: short briefing, one recipe, do not paste the pamphlet twice

**Why.** More talking at the start makes the helper worse *before it writes a line*. The public journey pamphlet is **already** stapled to the briefing by the runner. Pasting it again wastes the window and confuses the helper.

**What we did.** Shortened the always-on briefing. Kept **exactly one** skill. The recipe says: do not copy the pamphlet. Skills are a drawer you open when needed, not a pile of books on the table.

**How it improves the harness.** Progressive disclosure. Always-on context stays small.

**Value.** More of the token budget is spent building, not re-reading the same rules.

---

### 8. Locks, not pep talks

**Why.** Helpers lie — not from malice, from optimism. They will say they did not touch the grade sheet. They will put saved data inside a pretty button. They will call the run “done” without a homework sheet.

**What we did.** Deterministic hooks (code that runs on every tool use), not extra paragraphs of “please don’t”:

- still cannot write `result.json` (the official grade sheet)
- cannot put `localStorage` inside `src/ui` (pretty buttons). Saving must go through the storage drawer. Wiring in `App.tsx` is still allowed.
- the send-back loop treats a missing `report.partial.json` as “not done”

**How it improves the harness.** The model cannot talk its way past a locked door.

**Value.** Persistence behind a real boundary (API / maintainability points). Honest reports.

---

### 9. Do not dump the whole burnt tray on the table

**Why.** When tests fail, a helper that pastes the entire Vitest JSON back into the conversation fills the window with noise. Then it forgets the idea. A practice run already spent about **56% of tokens** in that debug loop.

**What we did.** On a failing test command, the harness keeps the **first** failure (the FAIL line, the assertion, the file name), caps the note, and tells the helper: open that file, patch once, re-run. The full log can stay on disk. It does not need to live in the helper’s short-term memory.

**How it improves the harness.** Huge tool output is offloaded. Bash plus files was already the general-purpose tool.

**Value.** Efficiency. The next repair is aimed at one assertion, not a wall of JSON.

---

## What we deliberately did **not** add

These look sophisticated and would likely **hurt**:

- Extra skills or MCP tools at the start (more rot, no score)
- A second coding agent, or unbounded “keep going”
- Playwright / a real browser inside the seed (not in the frozen lockfile; the hidden judge already has browsers)
- Cross-session “I learned books last time” notes (the real exam is a new idea in a new room)
- Letting the helper install packages

---

## Where the new pieces live (for someone who will open the folder)

You still only **own** `solution/` plus domain-neutral pieces in `app-template/`.

| Piece | Role in the kitchen story |
|---|---|
| `solution/system-prompt.md` | Short briefing + score filter |
| `solution/skills/mvp-builder/SKILL.md` | The one recipe: fridge list → tests → fill the seed → self-heal cap 3 → tick journeys → homework sheet |
| `solution/extensions/protected-paths.ts` | Lock: stay in the kitchen; do not edit the grade sheet or secrets |
| `solution/extensions/harness-hooks.ts` | Lock: no shopping; no `localStorage` in UI; short error notes; send-back max 3 |
| `app-template/src/ui/*` | Pre-stocked pots (shell, field, filters, empty, errors) |
| `app-template/src/storage/*` | The drawer that remembers |
| `app-template/src/domain/*` | Rules of the shop, no React |
| `src/run-challenge.ts` | Supervisor still starts Pi; now loads **both** locks |

The official `result.json` is still written by the harness, not by the helper.

---

## What this does **not** guarantee

These upgrades make a good helper **more likely**. They do not score points by themselves.

- Official judging still uses a **hidden idea** and **hidden browser tests**.
- The send-back loop is untested on a full live `npm run challenge` as of this writing; JSON-mode shutdown can ignore a queued “come back.” The cap still records the attempt.
- A helper that memorizes “books and borrowers” will still fail a different idea. The kitchen is domain-neutral on purpose.

---

## One sentence to remember

We did not teach the helper to love books. We **stocked the kitchen, shortened the briefing, put the list on the fridge, locked the cheat drawers, made tasting look like the judge’s clicks, and sent the helper back at most three times if the homework was incomplete** — so that on an unseen request, the cookies are more likely to be the right ones, and cheaper to bake.
