import "./style.css";
import Phaser from "phaser";
import { StartScene } from "./scenes/StartScene";
import { GameScene } from "./scenes/GameScene";
import { FunFactScene } from "./scenes/FunFactScene";
import { WinScene } from "./scenes/WinScene";
import { GAME_WIDTH, GAME_HEIGHT, BACKGROUND_COLOR } from "./constants";
import { initDebugOverlay } from "./debug/DebugOverlay";
import { initDebugPanel } from "./debug/DebugPanel";

initDebugOverlay();
initDebugPanel();

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: BACKGROUND_COLOR,
  scene: [StartScene, GameScene, FunFactScene, WinScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

new Phaser.Game(config);
