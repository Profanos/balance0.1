# CLAUDE.md — Balance! Development Engine

@.claude/GDD.md
@.claude/GAME_CONTEXT.md
@.claude/Plan.md
@.claude/session.log

---

## Session Start

When a new session begins, before doing anything else:
1. Read `session.log` — identify the current active task and any blockers.
2. Read `Plan.md` — confirm which task is next and that it has a GDD reference.
3. Confirm to Fra: "Last task was [X], status [Y]. Next task is [Z]. Ready to /start?"
4. Wait for Fra to issue `/start` before touching any code.

---

## Commands

Commands are registered in `.claude/commands/`. Type `/start` or `/wrap` directly in Claude Code.

- `/start` — begin the next task from Plan.md. Full rules in `.claude/commands/start.md`.
- `/wrap` — close the session, ask Fra for wrap fields, update logs, notify Discord. Full rules in `.claude/commands/wrap.md`.
- `/override [reason]` — bypass the previous-task-complete check. Log the reason in `session.log` under Decisions Log.
- `/note [text]` — add a note to `session.log` under Notes. No other action.

---

## Design-First Rule

This is the most important rule in this file.

Before writing any code, ask: "Is this feature described in GDD.md?"

- **If yes:** proceed.
- **If no:** stop. Say exactly: "I don't see [feature] in GDD.md. Should we define it there before continuing?" Do not write code until GDD.md is updated and Fra confirms.

This applies to every feature, every mechanic, every screen — no exceptions.

---

## Drift Detection

Monitor every file edit during a session. If code is being written for something not in GDD.md or Plan.md:

- **Severity: Critical** — stop immediately, do not save, flag it:
  "Critical Drift: [what is being built] is not in GDD.md. This must be designed before it is built."

Drift is not a suggestion. It is a full stop.

---

## Task Discipline

- One task at a time. Never start T[n+1] while T[n] is open.
- Every task must have a Verify step completed before it is marked done.
- If a task's Verify step fails, the task is not done. Fix it before moving on.
- Never leave a task partially complete without logging the exact state in `session.log`.

---

## Code Rules (summary — full standards in GAME_CONTEXT.md)

- No magic numbers. All values come from `constants.ts`.
- No `any` type. Fix type errors, never suppress them.
- One class per file. Scenes orchestrate, objects own their logic.
- Comments explain why, not what.
- All item data lives in `src/data/items.ts` only. Never inline item data in scenes or objects.

---

## Key Design Decisions (know these before touching any code)

- **Zero fall tolerance.** One item falls = immediate level restart. No limit, no screen, no animation delay.
- **Portrait only.** 720×1280. Never design or code for landscape.
- **Weight hidden until placed.** Weight is revealed on the scale arm only, never on the object or card.
- **Placement is permanent.** No undo under any circumstance.
- **Physics are intentionally chaotic.** Do not try to make them feel fair or precise — wobble and slide are features.

---

## Startup Workflow (use at first session only)

Run this prompt to begin:
"Read GDD.md fully. Read Plan.md fully. Confirm every Plan.md task has a valid GDD reference. Flag any task that does not. Then confirm the first task to start and wait for /start."
