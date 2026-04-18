import Phaser from "phaser";
import { Item } from "../data/items";
import { Scale } from "./Scale";
import { PanSide } from "./Pan";
import { debugLogger } from "../debug/DebugLogger";
import {
  CARD_WIDTH,
  CARD_HEIGHT,
  CARD_WEIGHT_LABEL,
  CARD_TRANSFORM_ZONE_Y,
  CARD_DRAG_MOMENTUM_SCALE,
  CARD_ILLUSTRATION_SIZE,
  OBJECT_SPRITE_SIZE,
  SCALE_PAN_WIDTH,
  UI_COLOR_PRIMARY,
  UI_COLOR_DIM,
  UI_FONT_BODY,
  UI_FONT_SUBTITLE,
  UI_FONT_FAMILY,
} from "../constants";

export const EVENT_CARD_PLACED = "cardPlaced";

export type CardState = "hand" | "object";

// Vertical tolerance for pan hit detection — generous to compensate for pan thinness
const PAN_DROP_TOLERANCE_Y = 60;

export class Card extends Phaser.GameObjects.Container {
  readonly item: Item;
  private cardState: CardState = "hand";
  private placed = false;
  private scaleRef: Scale | null = null;
  private readonly handX: number;
  private readonly handY: number;
  private dragTargetX = 0;
  private dragTargetY = 0;
  private isDragging = false;

  private cardBg: Phaser.GameObjects.Rectangle;
  private illustrationPlaceholder: Phaser.GameObjects.Rectangle | Phaser.GameObjects.Image;
  private nameText: Phaser.GameObjects.Text;
  private descText: Phaser.GameObjects.Text;
  private weightText: Phaser.GameObjects.Text;
  private objectBg: Phaser.GameObjects.Ellipse | Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number, item: Item) {
    super(scene, x, y);
    this.item = item;
    this.handX = x;
    this.handY = y;

    this.cardBg = scene.add.rectangle(0, 0, CARD_WIDTH, CARD_HEIGHT, 0x2a2a4a);
    this.cardBg.setStrokeStyle(2, 0x6666aa);

    // Illustration area — top half of card. If the item sprite was preloaded,
    // show it; otherwise fall back to the gray rectangle placeholder (GDD §5, §8).
    const hasSprite = scene.textures.exists(item.illustrationRef);
    if (hasSprite) {
      this.illustrationPlaceholder = scene.add
        .image(0, -55, item.illustrationRef)
        .setDisplaySize(CARD_ILLUSTRATION_SIZE, CARD_ILLUSTRATION_SIZE);
    } else {
      this.illustrationPlaceholder = scene.add.rectangle(0, -55, CARD_WIDTH - 20, 100, 0x4a4a6a);
    }

    this.nameText = scene.add.text(0, 2, item.name, {
      fontFamily: UI_FONT_FAMILY,
      fontSize: UI_FONT_SUBTITLE,
      color: UI_COLOR_PRIMARY,
    }).setOrigin(0.5, 0);

    this.descText = scene.add.text(0, 46, item.description, {
      fontFamily: UI_FONT_FAMILY,
      fontSize: UI_FONT_BODY,
      color: UI_COLOR_DIM,
      wordWrap: { width: CARD_WIDTH - 20 },
    }).setOrigin(0.5, 0);

    this.weightText = scene.add.text(0, 96, CARD_WEIGHT_LABEL, {
      fontFamily: UI_FONT_FAMILY,
      fontSize: UI_FONT_SUBTITLE,
      color: UI_COLOR_DIM,
    }).setOrigin(0.5, 0);

    // Object form: the item's sprite if available, else a colored ellipse placeholder.
    if (hasSprite) {
      this.objectBg = scene.add
        .image(0, 0, item.illustrationRef)
        .setDisplaySize(OBJECT_SPRITE_SIZE, OBJECT_SPRITE_SIZE);
    } else {
      const ellipse = scene.add.ellipse(0, 0, OBJECT_SPRITE_SIZE, OBJECT_SPRITE_SIZE, 0x4a6a4a);
      ellipse.setStrokeStyle(2, 0x88aa88);
      this.objectBg = ellipse;
    }

    this.add([
      this.cardBg,
      this.illustrationPlaceholder,
      this.nameText,
      this.descText,
      this.weightText,
      this.objectBg,
    ]);

    this.setObjectVisible(false);

    this.setInteractive(
      new Phaser.Geom.Rectangle(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT),
      Phaser.Geom.Rectangle.Contains
    );
    scene.input.setDraggable(this);

    this.on("dragstart", () => {
      this.dragTargetX = this.x;
      this.dragTargetY = this.y;
      this.isDragging = true;
      scene.events.on("update", this.onUpdate, this);
    });

    this.on("drag", (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      this.dragTargetX = dragX;
      this.dragTargetY = dragY;
    });

    this.on("dragend", () => {
      this.isDragging = false;
      scene.events.off("update", this.onUpdate, this);
      if (this.placed || !this.scaleRef) {
        this.snapToHand();
        return;
      }
      const side = this.hitTestPan(this.scaleRef);
      if (side) {
        this.placeOnPan(side, this.scaleRef);
      } else {
        this.snapToHand();
      }
    });

    scene.add.existing(this);
  }

  attachScale(scale: Scale): void {
    this.scaleRef = scale;
  }

  placeImmediately(side: PanSide, scale: Scale): void {
    this.placed = true;
    this.cardState = "object";
    this.applyState();
    // scale.placeItem reparents `this` into the pan's container; no scene-level x/y needed.
    scale.placeItem(side, this, this.item.weightKg, 0);
    scale.revealWeight(side, this.item.weightKg);
    this.scene.input.setDraggable(this, false);
  }

  // lerpFactor = 1 / (1 + weight * momentumScale), normalized per frame.
  // Light items (≈0 kg) → factor ≈ 1 (instant). Heavy items (6 kg) → factor ≈ 0.14 (sluggish).
  private onUpdate(_time: number, delta: number): void {
    if (!this.isDragging) return;
    const lagStrength = this.item.weightKg * CARD_DRAG_MOMENTUM_SCALE;
    const lerpFactor = Math.min(1, (1 / (1 + lagStrength)) * (delta / 16.667));
    this.x += (this.dragTargetX - this.x) * lerpFactor;
    this.y += (this.dragTargetY - this.y) * lerpFactor;
    this.updateStateFromPosition();
  }

  private hitTestPan(scale: Scale): PanSide | null {
    const halfPan = SCALE_PAN_WIDTH / 2;
    const leftPos = scale.getLeftPanPosition();
    const rightPos = scale.getRightPanPosition();
    if (Math.abs(this.x - leftPos.x) <= halfPan && Math.abs(this.y - leftPos.y) <= PAN_DROP_TOLERANCE_Y) {
      return "left";
    }
    if (Math.abs(this.x - rightPos.x) <= halfPan && Math.abs(this.y - rightPos.y) <= PAN_DROP_TOLERANCE_Y) {
      return "right";
    }
    return null;
  }

  private placeOnPan(side: PanSide, scale: Scale): void {
    const panPos = side === "left" ? scale.getLeftPanPosition() : scale.getRightPanPosition();
    const xOffset = this.x - panPos.x;
    debugLogger.log(`CARD_PLACED item="${this.item.name}" side=${side} xOffset=${xOffset.toFixed(0)}px weight=${this.item.weightKg}kg`);
    this.placed = true;
    this.cardState = "object";
    this.applyState();
    // Reparenting must happen before further drag or position reads — scale.placeItem
    // adds this into the pan container and writes its local x/y.
    scale.placeItem(side, this, this.item.weightKg, xOffset);
    scale.revealWeight(side, this.item.weightKg);
    this.scene.events.emit(EVENT_CARD_PLACED);
    this.scene.input.setDraggable(this, false);
  }

  private snapToHand(): void {
    this.cardState = "hand";
    this.applyState();
    this.scene.tweens.add({
      targets: this,
      x: this.handX,
      y: this.handY,
      duration: 200,
      ease: "Back.easeOut",
    });
  }

  // Called each frame during drag to apply card↔object transform at the zone boundary.
  private updateStateFromPosition(): void {
    const inCardArea = this.y >= CARD_TRANSFORM_ZONE_Y;
    const target: CardState = inCardArea ? "hand" : "object";
    if (target !== this.cardState) {
      this.cardState = target;
      this.applyState();
    }
  }

  private applyState(): void {
    const isHand = this.cardState === "hand";
    this.cardBg.setVisible(isHand);
    this.illustrationPlaceholder.setVisible(isHand);
    this.nameText.setVisible(isHand);
    this.descText.setVisible(isHand);
    this.weightText.setVisible(isHand);
    this.objectBg.setVisible(!isHand);
  }

  private setObjectVisible(visible: boolean): void {
    this.objectBg.setVisible(visible);
  }

  getState(): CardState {
    return this.cardState;
  }
}
