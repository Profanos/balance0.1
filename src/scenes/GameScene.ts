import Phaser from "phaser";
import { Scale, EVENT_ITEM_FELL } from "../objects/Scale";
import { Card, EVENT_CARD_PLACED } from "../objects/Card";
import { LEVELS, LevelData } from "../data/levels";
import { ITEMS } from "../data/items";
import {
  GAME_WIDTH,
  SCALE_CENTER_X,
  SCALE_CENTER_Y,
  CARD_HAND_Y,
  CARD_SPACING,
  CARD_HAND_MARGIN,
  CARD_WIDTH,
  ITEMS_ASSET_PATH,
  SFX_CARD_PLACED,
  SFX_ITEM_FELL,
  SFX_LEVEL_WON,
  SFX_PATH_CARD_PLACED,
  SFX_PATH_ITEM_FELL,
  SFX_PATH_LEVEL_WON,
} from "../constants";
import { debugLogger } from "../debug/DebugLogger";
import { debugState } from "../debug/DebugState";
import { loadSfxIfAvailable, playSfx } from "../audio";

interface GameSceneData {
  level: number;
}

export class GameScene extends Phaser.Scene {
  private balanceScale!: Scale;
  private cards: Card[] = [];
  private levelData!: LevelData;
  private currentLevel: number = 1;

  constructor() {
    super({ key: "GameScene" });
  }

  // Queue every item sprite for load. Missing files emit a loaderror which we
  // swallow — Card.ts checks texture existence at construction and falls back to
  // placeholder primitives per GDD §5, §8.
  preload(): void {
    this.load.on("loaderror", () => {});
    for (const item of ITEMS) {
      this.load.image(item.illustrationRef, ITEMS_ASSET_PATH + item.illustrationRef);
    }
  }

  create(data: GameSceneData): void {
    this.currentLevel = data?.level ?? 1;
    this.levelData = LEVELS[this.currentLevel - 1];
    this.cards = [];

    debugState.currentLevel = this.currentLevel;
    debugState.currentItems = this.levelData.items;
    debugState.onSkipLevel = (target) => this.scene.start("GameScene", { level: target });

    // Fire-and-forget. playSfx is a no-op until the cache is populated, so any
    // sfx that fire before decoding completes simply play nothing (GDD §8).
    void loadSfxIfAvailable(this, [
      { key: SFX_CARD_PLACED, path: SFX_PATH_CARD_PLACED },
      { key: SFX_ITEM_FELL, path: SFX_PATH_ITEM_FELL },
      { key: SFX_LEVEL_WON, path: SFX_PATH_LEVEL_WON },
    ]);

    this.balanceScale = new Scale(this, SCALE_CENTER_X, SCALE_CENTER_Y);

    // Pre-place one item as a Card — object form, not draggable (GDD §3 steps 1–2)
    const prePlaced = this.levelData.items[this.levelData.prePlacedIndex];
    const prePlacedCard = new Card(this, 0, 0, prePlaced);
    prePlacedCard.placeImmediately(this.levelData.prePlacedSide, this.balanceScale);

    const handItems = this.levelData.items.filter((_, i) => i !== this.levelData.prePlacedIndex);
    debugLogger.log(
      `LEVEL_START level=${this.currentLevel} prePlaced="${prePlaced.name}" (${prePlaced.weightKg}kg) on ${this.levelData.prePlacedSide.toUpperCase()} hand=[${handItems.map(i => i.name).join(", ")}]`
    );

    // First placement releases the scale lock — physics take over (GDD §3 step 5)
    this.events.once(EVENT_CARD_PLACED, () => {
      this.balanceScale.unlock();
      debugLogger.log("SCALE_UNLOCKED first card placed");
    });

    // Every placement: sfx, then check if all cards are now placed → win (GDD §3 steps 7–8, §8)
    this.events.on(EVENT_CARD_PLACED, () => {
      playSfx(this, SFX_CARD_PLACED);
      const allPlaced = this.cards.every((c) => c.getState() === "object");
      if (allPlaced) {
        debugLogger.log(`LEVEL_WIN level=${this.currentLevel}`);
        playSfx(this, SFX_LEVEL_WON);
        this.scene.start("FunFactScene", {
          funFact: this.levelData.funFact,
          level: this.currentLevel,
        });
      }
    });

    // Fall = immediate restart of current level, no screen, no delay (GDD §4, §2)
    this.events.on(EVENT_ITEM_FELL, () => {
      debugLogger.log(`ITEM_FELL level=${this.currentLevel} tilt=${this.balanceScale.getAngleDeg().toFixed(1)}deg -> RESTART`);
      playSfx(this, SFX_ITEM_FELL);
      this.scene.restart({ level: this.currentLevel });
    });

    // Clamp spacing so all cards fit within screen bounds regardless of level size
    const usableWidth = GAME_WIDTH - CARD_HAND_MARGIN * 2;
    const spacing = handItems.length > 1
      ? Math.min(CARD_SPACING, (usableWidth - CARD_WIDTH) / (handItems.length - 1))
      : 0;
    const totalWidth = (handItems.length - 1) * spacing;
    const startX = GAME_WIDTH / 2 - totalWidth / 2;

    handItems.forEach((item, i) => {
      const card = new Card(this, startX + i * spacing, CARD_HAND_Y, item);
      card.attachScale(this.balanceScale);
      this.cards.push(card);
    });
  }

  update(_time: number, delta: number): void {
    this.balanceScale.update(delta);
  }
}
