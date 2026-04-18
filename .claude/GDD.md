# GDD — Balance!
**Version:** 0.1
**Status:** Active — Living document
**Engine:** Phaser 3 + TypeScript
**Mode:** Single Player · Casual Puzzle

---

## 1. Concept

A casual puzzle game about placing real-world objects on a balance scale without breaking it.
The player knows what the items are. They do not know how much they weigh. All items must be placed.

The fun lives in the gap between expectation and reality.

---

## 2. Game States

| State | Description |
|---|---|
| `Start` | Title screen. Press Space or tap to begin. |
| `Playing` | Active level. Player places cards one at a time. |
| `FunFact` | Shown after a level is won. Displays one fun fact. Space or tap continues. |
| `Win` | All 3 levels completed. Show final message. Space or tap returns to Start. |

There is no pause state in v1.
There is no GameOver state. A fall is an event, not a state — it is handled inside GameScene and triggers an immediate level restart with no screen change.
Restarting always returns to the beginning of the current level.

---

## 3. Core Loop

1. A level begins. The scale is locked in perfect balance.
2. One item is pre-placed on one side. Its weight is shown on the scale arm.
3. The player holds a hand of cards. Each card shows: illustration, item name, funny description. Weight shown as `???`.
4. The player drags a card onto the left or right pan, choosing position on the pan.
5. First placement releases the lock. Physics take over.
6. The player places all remaining cards one at a time.
7. If any item falls off the scale, the level restarts immediately (no animation, no screen).
8. If all items are placed and the scale holds, the level is won.

---

## 4. Physics

- The scale uses torque: position on the pan matters, not just weight.
- Physics are intentionally chaotic. Items wobble, slide, and affect each other.
- Items placed on a pan are attached to the pan. They translate and rotate with the pan as the scale tilts.
- Each pan hangs from the arm via a vertical suspension rod (hanger). The rod is a visible structural element of the scale, not a cosmetic offset.
- Any item that falls off the pan triggers an immediate level restart.
- There is no fall limit. One fall = restart. No exceptions.
- Fall handling is not a game state. It is an event emitted by the scale and handled inside GameScene, which restarts the current level immediately with no screen change and no animation delay.

---

## 5. Cards

### Card States

| State | What the player sees |
|---|---|
| In hand | Illustration, item name, funny description. Weight shown as `???`. |
| Picked up — outside card area | Transforms into the real object visual. No name, no description, no weight. |
| Dragged back into card area | Transforms back into card form. |
| Placed on scale | True weight revealed on the scale arm only. Object stays in object form. |

### Card Rules

- Weight is hidden until the item lands on the scale.
- Weight is revealed on the scale arm, not on the object itself.
- Placement is permanent. No undo.
- Players reason from illustrations, descriptions, and the scale's live reaction.
- Heavy items drag with more momentum than light ones. This is tactile feedback, not a mechanic.

---

## 6. Progression

### Level Structure

| Level | Difficulty | Items | Notes |
|---|---|---|---|
| 1 | Easy | ~5 | Weights are intuitively readable from illustrations. |
| 2 | Medium | ~7 | One or two surprising weights. |
| 3 | Hard | ~9 | Several counterintuitive weight combinations. |

- 3 levels in v1. Each is a hand-designed puzzle with a fixed item set.
- Difficulty comes from item count and weight combinations only.

### Between Levels

- After each level win: show a FunFact screen.
- One fun fact per level, chosen during level design.
- Format: `"A bowling ball weighs 6 kg — the same as a newborn panda."`
- Space or tap advances to the next level.

---

## 7. Item Dataset

Each item requires these five fields:

| Field | Description |
|---|---|
| `name` | Display name |
| `weightKg` | True weight in kg (real-world) |
| `description` | Funny one-liner shown on card |
| `funFact` | One line, panda format |
| `illustrationRef` | Filename reference for the illustration asset |

- Target: 20–30 items for v1.
- Mix categories: food, animals, tools, toys, natural objects.
- Avoid predictable groupings. Items should feel random and slightly absurd together.
- Dataset is built collaboratively and stored in `src/data/items.ts`.

---

## 8. Platform & Technical

| Area | Detail |
|---|---|
| Engine | Phaser 3 |
| Language | TypeScript (strict mode) |
| Bundler | Vite |
| Orientation | Portrait. Mobile-first (touch). Desktop mouse also supported. |
| Dev environment | VS Code + Claude Code |
| Art | Placeholder primitives first. Final illustrations replace per asset. |
| UI | Placeholder layout first. Final UI designs replace per screen. |
| Sound | Placeholder sounds first. Final sound design replaces post-prototype. |

---

## 9. Out of Scope (v1)

- Game name (TBD — working title is Balance!)
- Win/fail animations beyond immediate restart
- More than 3 levels
- Multiplayer or online features
- Persistent save data or scores
- Pause screen
- Any screen not listed in §2

---

## Open Questions

| Topic | Status |
|---|---|
| Win celebration | Moment and motion TBD post-prototype. |
| Failure animation tone | Comedic or dramatic? TBD. |
| Game name | Team brainstorm when concept is more tangible. |
