import Phaser from "phaser";
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  UI_COLOR_PRIMARY,
  UI_COLOR_DIM,
  UI_FONT_TITLE,
  UI_FONT_SUBTITLE,
  UI_FONT_FAMILY,
} from "../constants";

export class StartScene extends Phaser.Scene {
  constructor() {
    super({ key: "StartScene" });
  }

  create(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add
      .text(cx, cy - 80, "Balance!", {
        fontFamily: UI_FONT_FAMILY,
        fontSize: UI_FONT_TITLE,
        color: UI_COLOR_PRIMARY,
      })
      .setOrigin(0.5);

    const prompt = this.add
      .text(cx, cy + 60, "Press Space or tap to play", {
        fontFamily: UI_FONT_FAMILY,
        fontSize: UI_FONT_SUBTITLE,
        color: UI_COLOR_DIM,
      })
      .setOrigin(0.5);

    // Blink the prompt so it reads as interactive
    this.tweens.add({
      targets: prompt,
      alpha: 0,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    this.input.keyboard?.once("keydown-SPACE", () => this.startGame());
    this.input.once("pointerdown", () => this.startGame());
  }

  private startGame(): void {
    this.scene.start("GameScene", { level: 1 });
  }
}
