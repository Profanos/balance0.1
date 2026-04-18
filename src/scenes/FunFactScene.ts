import Phaser from "phaser";
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  LEVEL_COUNT,
  UI_COLOR_PRIMARY,
  UI_COLOR_DIM,
  UI_FONT_SUBTITLE,
  UI_FONT_BODY,
  UI_FONT_FAMILY,
} from "../constants";

interface FunFactData {
  funFact: string;
  level: number;
}

export class FunFactScene extends Phaser.Scene {
  constructor() {
    super({ key: "FunFactScene" });
  }

  create(data: FunFactData): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add
      .text(cx, cy - 160, "🐼", { fontSize: 80 })
      .setOrigin(0.5);

    this.add
      .text(cx, cy - 40, data.funFact, {
        fontFamily: UI_FONT_FAMILY,
        fontSize: UI_FONT_BODY,
        color: UI_COLOR_PRIMARY,
        wordWrap: { width: GAME_WIDTH - 120 },
        align: "center",
      })
      .setOrigin(0.5);

    const isLastLevel = data.level >= LEVEL_COUNT;
    const promptText = isLastLevel
      ? "Press Space or tap to finish"
      : "Press Space or tap for next level";

    const prompt = this.add
      .text(cx, cy + 200, promptText, {
        fontFamily: UI_FONT_FAMILY,
        fontSize: UI_FONT_SUBTITLE,
        color: UI_COLOR_DIM,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: prompt,
      alpha: 0,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    this.input.keyboard?.once("keydown-SPACE", () =>
      this.advance(data.level, isLastLevel)
    );
    this.input.once("pointerdown", () =>
      this.advance(data.level, isLastLevel)
    );
  }

  private advance(currentLevel: number, isLastLevel: boolean): void {
    if (isLastLevel) {
      this.scene.start("WinScene");
    } else {
      this.scene.start("GameScene", { level: currentLevel + 1 });
    }
  }
}
