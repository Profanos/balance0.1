# Plan.md — Balance!

Every task references a GDD section. If a task has no GDD reference, it must not be started — update GDD.md first.
Complete each task fully before moving to the next. Do not skip ahead.

---

## Phase 1 — Project Setup

- [x] **T01** — Initialize Vite + Phaser 3 + TypeScript project
  - Ref: Infrastructure only — GDD exemption applies.
  - Create `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`.
  - Verify: `npm run dev` starts without errors. Browser opens to a blank page.

- [x] **T02** — Create folder structure and empty files
  - Ref: `GAME_CONTEXT.md → Folder Structure`
  - Create all folders and empty `.ts` files as defined in GAME_CONTEXT.
  - Verify: all files and folders exist. No content yet.

- [x] **T03** — Populate `constants.ts`
  - Ref: `GDD §4 (Physics), §5 (Cards), §6 (Progression), §8 (Platform)`
  - All tunable values defined as named exports. Nothing hardcoded elsewhere.
  - Verify: file compiles with no TypeScript errors.

- [x] **T04** — Populate `src/data/items.ts` with v1 dataset
  - Ref: `GDD §7 (Item Dataset)`
  - Define the `Item` interface. Populate 20–30 items with all 5 fields each.
  - Verify: file compiles. Every item has name, weightKg, description, funFact, illustrationRef.

- [x] **T05** — `main.ts`: Phaser config and scene registration
  - Ref: `GDD §2 (Game States)`, `GAME_CONTEXT.md → Scene Transition Map`
  - Register all four scenes. Set resolution to 720×1280. Portrait. Dark background.
  - Do not import item data in this task. Scene registration only.
  - Verify: game boots to a blank dark screen without console errors.

---

## Phase 2 — Scenes (Shell)

- [x] **T06** — `StartScene.ts`: title and start prompt
  - Ref: `GDD §2 (Game States → Start)`
  - Show game title (working title: Balance!). Show "Press Space or tap to play". Space or tap → GameScene Level 1.
  - Verify: scene displays correctly. Transition to GameScene works.

- [x] **T07** — `FunFactScene.ts`: fun fact display
  - Ref: `GDD §6 (Progression → Between Levels)`
  - Receive both the fun fact string and the current level number as scene data.
  - Display the fun fact in panda format. Space or tap → next level (GameScene) or WinScene if current level was 3.
  - Verify: scene displays the passed fun fact. Transition to next level and to WinScene both work.

- [x] **T08** — `WinScene.ts`: all levels complete
  - Ref: `GDD §2 (Game States → Win)`
  - Show a win message. Space or tap → StartScene.
  - Verify: scene displays correctly. Transition to StartScene works.

---

## Phase 3 — Scale & Physics

- [x] **T09** — `Scale.ts`: visual structure and pivot
  - Ref: `GDD §4 (Physics)`
  - Build the scale base, pivot, arm, and two pans as Phaser game objects.
  - Arm rotates around pivot. Rotation angle is driven by net torque.
  - All dimensions from `constants.ts`.
  - Verify: scale renders visually. Arm can be rotated manually via a temporary hardcoded test value to confirm the pivot point is correct. Remove the test call before marking done.

- [x] **T10** — `Pan.ts`: item placement zones and torque contribution
  - Ref: `GDD §4 (Physics), §5 (Cards → Card Rules)`
  - Each pan tracks placed items and their X positions on the pan.
  - Pan exposes a method to compute its total torque contribution.
  - Verify: placing items at different positions produces different torque values. Verified via console log.

- [x] **T11** — `Scale.ts`: live tilt, wobble, and fall detection
  - Ref: `GDD §4 (Physics)`
  - Scale tilts in real time based on torque delta between left and right pans.
  - Items wobble and slide as tilt increases.
  - If any item leaves the pan boundary, emit a `itemFell` event.
  - Verify: adding heavy items causes visible tilt. Extreme imbalance causes items to slide. `itemFell` fires correctly.

---

## Phase 4 — Cards

- [x] **T12** — `Card.ts`: in-hand display and drag start
  - Ref: `GDD §5 (Cards → Card States)`
  - Render card with illustration placeholder, item name, description, weight as `???`.
  - On drag start (outside card area): transform to object form — illustration only, no text.
  - On drag back into card area: transform back to card form.
  - Verify: card renders correctly in both states. Transform triggers at correct drag zone boundary.

- [x] **T13** — `Card.ts`: drop on pan and weight reveal
  - Ref: `GDD §5 (Cards → Card States, Card Rules)`
  - On drop onto a pan: placement is permanent. Object form stays.
  - True weight is passed to the pan. Weight is revealed on the scale arm display, not on the object.
  - Verify: dropped card stays on pan. Weight appears on scale arm. Weight does not appear on the object.

- [x] **T14** — `Card.ts`: drag momentum by weight
  - Ref: `GDD §5 (Cards → Card Rules)`
  - Heavy items drag with more momentum (sluggish feel). Light items move quickly.
  - This is visual feedback only — it does not affect placement logic.
  - Verify: subjective feel test. Heavy item drags noticeably slower than light item.

---

## Phase 5 — Game Scene Assembly

- [x] **T15** — `GameScene.ts`: level loading and initial state
  - Ref: `GDD §3 (Core Loop, steps 1–3)`, `GDD §6 (Level Structure)`
  - Load the correct level's item set. Place the pre-placed item on the scale with weight shown.
  - Render the player's card hand. Scale locked on load.
  - Verify: Level 1 loads correctly with correct pre-placed item and correct card hand.

- [x] **T16** — `GameScene.ts`: first placement unlocks physics
  - Ref: `GDD §3 (Core Loop, step 4–5)`
  - First card placed releases the scale lock. Physics take over from that point.
  - Verify: scale is static before first placement. Tilts immediately after first card placed.

- [x] **T17** — `GameScene.ts`: fall detection → immediate restart
  - Ref: `GDD §4 (Physics)`, `GDD §2 (Game States — note: fall is an event, not a state)`
  - Listen for `itemFell` event from Scale. On event: restart current level immediately. No screen shown.
  - Verify: triggering a fall restarts the level. No delay, no screen. Level number does not change.

- [x] **T18** — `GameScene.ts`: win detection → FunFactScene
  - Ref: `GDD §3 (Core Loop, steps 7–8)`, `GDD §6 (Between Levels)`
  - When all cards are placed and no fall has occurred: transition to FunFactScene.
  - Pass both the level's designated fun fact and the current level number as scene data.
  - Verify: placing all cards without a fall triggers transition. Correct fun fact and correct level number are passed.

---

## Phase 6 — Audio

- [x] **T19** — Audio integration
  - Ref: `GDD §8 (Platform & Technical → Sound)`
  - Add sound calls for: card placed on scale, item falls, level won.
  - Wrap all calls in existence checks — silent failure if assets missing.
  - Verify: game runs silently with no audio files present. Game plays sounds when audio files are added.

---

## Phase 7 — Structural Fidelity

- [x] **T20** — Items parent to pan (move with pan during tilt)
  - Ref: `GDD §4 (Physics)`
  - Placed items become children of the pan container so they follow the pan's translation and rotation as the scale tilts.
  - Existing wobble, slide, and fall behavior must continue to work. `itemFell` still fires correctly.
  - Verify: tilt the scale; items visibly rotate and shift with the pan. Extreme tilt still causes a fall and level restart.

- [x] **T21** — Double suspension rod length
  - Ref: `GDD §4 (Physics)`
  - Double `SCALE_PAN_ROPE_LENGTH` in `constants.ts`. Pan hangs visibly lower from the arm.
  - Verify: rod is ~2× longer on screen. Scale still fits within 720×1280 portrait bounds. No other layout regressions.

---

## Phase 8 — Art Integration

- [x] **T22** — List item names
  - Ref: `GDD §7 (Item Dataset)`
  - Produce a plain list of every item name from `src/data/items.ts`. Just names — Fra uses it as the shopping list for sprite creation.
  - Verify: list matches `items.ts` exactly — no duplicates, no omissions.

- [x] **T23** — Swap placeholders for sprites
  - Ref: `GDD §5 (Cards → Card States), §8 (Platform & Technical → Art)`
  - Load item sprite PNGs from Fra's asset folder. Each card maps to its sprite via the item's identifier.
  - Replace on card face: sprite sits in the center square (currently the gray illustration rectangle).
  - Replace in object form: sprite replaces the green ellipse entirely.
  - Sprites render with no background (transparent PNG).
  - Fallback: if a sprite is missing, keep the current placeholder for that item (same pattern as audio).
  - Verify: every card shows its sprite on the face and on the pan in object form.

---

## Phase 9 — Validation

- [x] **T24** — Full playthrough test
  - Ref: All GDD sections.
  - Play all 3 levels to completion. Trigger falls on each level. Test all scene transitions.
  - Verify: no console errors. All GDD behaviors present. Nothing built outside GDD. All three levels winnable.
