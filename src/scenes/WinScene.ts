import Phaser from "phaser";
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  UI_COLOR_PRIMARY,
  UI_COLOR_DIM,
  UI_FONT_TITLE,
  UI_FONT_SUBTITLE,
  UI_FONT_BODY,
  UI_FONT_FAMILY,
} from "../constants";

export class WinScene extends Phaser.Scene {
  constructor() {
    super({ key: "WinScene" });
  }

  create(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add
      .text(cx, cy - 160, "You did it!", {
        fontFamily: UI_FONT_FAMILY,
        fontSize: UI_FONT_TITLE,
        color: UI_COLOR_PRIMARY,
      })
      .setOrigin(0.5);

    this.add
      .text(cx, cy - 40, "All three levels balanced.\nThe scale is at peace.", {
        fontFamily: UI_FONT_FAMILY,
        fontSize: UI_FONT_BODY,
        color: UI_COLOR_PRIMARY,
        align: "center",
      })
      .setOrigin(0.5);

    const prompt = this.add
      .text(cx, cy + 160, "Press Space or tap to play again", {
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

    this.input.keyboard?.once("keydown-SPACE", () => this.scene.start("StartScene"));
    this.input.once("pointerdown", () => this.scene.start("StartScene"));
  }
}
