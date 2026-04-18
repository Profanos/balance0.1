# GAME_CONTEXT — Balance!

---

## Stack

- **Engine:** Phaser 3
- **Language:** TypeScript (strict mode)
- **Bundler:** Vite
- **Runtime:** Browser (no Node.js at runtime)
- **Package manager:** npm

---

## Folder Structure

```
Balance/
├── .claude/
│   ├── CLAUDE.md
│   ├── GDD.md
│   ├── GAME_CONTEXT.md
│   ├── Plan.md
│   ├── session.log
│   ├── session.archive.log
│   ├── discord_notify.py
│   └── commands/
│       ├── start.md
│       └── wrap.md
├── src/
│   ├── main.ts               ← Phaser game config and scene registration
│   ├── constants.ts          ← all tunable values, no magic numbers anywhere else
│   ├── data/
│   │   └── items.ts          ← item dataset: name, weight, description, funFact, illustrationRef
│   ├── scenes/
│   │   ├── StartScene.ts
│   │   ├── GameScene.ts      ← orchestrates level, scale, cards, physics
│   │   ├── FunFactScene.ts
│   │   └── WinScene.ts
│   └── objects/
│       ├── Scale.ts          ← scale body, arms, torque physics
│       ├── Pan.ts            ← individual pan (left or right), item placement
│       ├── Card.ts           ← card UI state, drag behavior, object transform
│       └── Item.ts           ← item data model and visual representation on scale
├── public/
│   └── assets/
│       ├── images/           ← item illustrations (added per asset)
│       └── audio/            ← sound files (added post-prototype)
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```

---

## Scene Transition Map

```
StartScene → GameScene         (Space or tap — loads Level 1)
GameScene  → GameScene         (any item falls — immediate restart of current level)
GameScene  → FunFactScene      (all items placed, scale holds)
FunFactScene → GameScene       (Space or tap — loads next level)
FunFactScene → WinScene        (Space or tap — after Level 3)
WinScene   → StartScene        (Space or tap)
```

This map is the authority. No scene may transition to a scene not listed here.

---

## Coding Standards

- One class per file. File name matches class name exactly.
- No magic numbers anywhere in game logic. Every numeric value must be a named constant in `constants.ts`.
- Scenes handle state and orchestration only. Game object logic lives in the object's own class.
- All Phaser scene keys must match their filename exactly (e.g. `GameScene` → key `'GameScene'`).
- No `any` type. TypeScript strict mode is on — fix type errors, never suppress them.
- Comments explain why a decision was made, not what the code does.

---

## Constants File Rule

`constants.ts` is the single source of truth for all tunable values. Example structure:

```typescript
export const GAME_WIDTH = 720;
export const GAME_HEIGHT = 1280;

// Scale physics
export const SCALE_ARM_LENGTH = 400;       // px, each side from center pivot
export const SCALE_TORQUE_SENSITIVITY = 1; // tune to feel right — higher = more chaotic
export const SCALE_MAX_TILT_DEG = 30;      // degrees before items start sliding

// Cards
export const CARD_WIDTH = 160;
export const CARD_HEIGHT = 220;
export const CARD_DRAG_MOMENTUM_SCALE = 1; // heavier items feel heavier on drag

// Levels
export const LEVEL_COUNT = 3;
```

If a value from the GDD needs to change, it changes here and nowhere else.

---

## Item Data Rule

All item data lives in `src/data/items.ts` as a typed array. No item data in scene or object files.

```typescript
export interface Item {
  name: string;
  weightKg: number;
  description: string;   // funny one-liner for card
  funFact: string;       // panda format, shown on FunFact screen
  illustrationRef: string; // filename in public/assets/images/
}
```

---

## Audio Rule

All audio calls must be wrapped in a try/catch or existence check.
The game must run silently and without errors if audio files are missing.

---

## Orientation

Portrait only. 720×1280. Touch primary, mouse also supported.
Do not design or code for landscape at any point.
