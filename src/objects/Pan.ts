import Phaser from "phaser";
import {
  SCALE_ARM_LENGTH,
  SCALE_PAN_WIDTH,
  SCALE_PAN_HEIGHT,
  SCALE_PAN_ROPE_LENGTH,
  SCALE_COLOR_PAN,
  SCALE_COLOR_ROPE,
  ITEM_FALL_BOUNDARY,
} from "../constants";

export type PanSide = "left" | "right";

interface PlacedItem {
  card: Phaser.GameObjects.Container;
  weightKg: number;
  xOffset: number;
}

export class Pan {
  readonly side: PanSide;
  readonly container: Phaser.GameObjects.Container;
  // +1 for right pan, -1 for left pan — determines how xOffset affects arm distance
  private readonly sign: 1 | -1;
  private items: PlacedItem[] = [];

  constructor(scene: Phaser.Scene, side: PanSide) {
    this.side = side;
    this.sign = side === "right" ? 1 : -1;

    this.container = scene.add.container(0, 0);

    // Suspension rod: vertical from arm end (container origin) down to pan center
    const rod = scene.add.rectangle(
      0,
      SCALE_PAN_ROPE_LENGTH / 2,
      2,
      SCALE_PAN_ROPE_LENGTH,
      SCALE_COLOR_ROPE
    );
    // Pan surface: horizontal bar whose TOP sits at the end of the rod. Using
    // origin (0.5, 0) keeps the pan's top edge at y=ROPE_LENGTH, matching the
    // previous Graphics-based layout (fillRect was top-origin).
    const panBar = scene.add
      .rectangle(0, SCALE_PAN_ROPE_LENGTH, SCALE_PAN_WIDTH, SCALE_PAN_HEIGHT, SCALE_COLOR_PAN)
      .setOrigin(0.5, 0);

    this.container.add([rod, panBar]);
  }

  // Called by Scale every frame with the current arm-end world position and tilt angle.
  // The container's rotation inherits to all children (rod, pan, placed items).
  updateTransform(armEndX: number, armEndY: number, angleRad: number): void {
    this.container.setPosition(armEndX, armEndY);
    this.container.setRotation(angleRad);
  }

  // Reparents the card into the pan container and records torque data.
  // Card's local y is set so it sits just above the pan surface.
  addItem(card: Phaser.GameObjects.Container, weightKg: number, xOffset: number): void {
    this.container.add(card);
    card.x = xOffset;
    card.y = SCALE_PAN_ROPE_LENGTH - SCALE_PAN_HEIGHT;
    this.items.push({ card, weightKg, xOffset });
  }

  // Torque magnitude this pan exerts around the pivot.
  // Net torque for the scale = rightPan.computeTorque() - leftPan.computeTorque().
  computeTorque(): number {
    return this.items.reduce((sum, item) => {
      const armDistance = SCALE_ARM_LENGTH + this.sign * item.xOffset;
      return sum + item.weightKg * armDistance;
    }, 0);
  }

  // Slides all items by deltaX along the pan's local X axis and updates their visuals.
  // Returns the count of items that fell off.
  slideItems(deltaX: number): number {
    const boundary = SCALE_PAN_WIDTH / 2 + ITEM_FALL_BOUNDARY;
    let fell = 0;
    this.items = this.items.filter((item) => {
      item.xOffset += deltaX;
      item.card.x = item.xOffset;
      if (Math.abs(item.xOffset) > boundary) {
        fell++;
        return false;
      }
      return true;
    });
    return fell;
  }

  getItemCount(): number {
    return this.items.length;
  }

  clear(): void {
    this.items = [];
  }
}
