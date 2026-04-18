import Phaser from "phaser";
import { Pan, PanSide } from "./Pan";
import { debugLogger } from "../debug/DebugLogger";
import {
  SCALE_ARM_LENGTH,
  SCALE_ARM_THICKNESS,
  SCALE_PIVOT_RADIUS,
  SCALE_BASE_WIDTH,
  SCALE_BASE_HEIGHT,
  SCALE_PAN_ROPE_LENGTH,
  SCALE_MAX_TILT_DEG,
  SCALE_TILT_SPEED,
  SCALE_TORQUE_SENSITIVITY,
  SCALE_WOBBLE_AMPLITUDE,
  SCALE_WOBBLE_SPEED,
  ITEM_SLIDE_THRESHOLD_DEG,
  ITEM_SLIDE_SPEED,
  SCALE_COLOR_ARM,
  SCALE_COLOR_PIVOT,
  SCALE_COLOR_BASE,
  SCALE_WEIGHT_LABEL_OFFSET,
  UI_COLOR_PRIMARY,
  UI_FONT_BODY,
  UI_FONT_FAMILY,
} from "../constants";

export const EVENT_ITEM_FELL = "itemFell";

export class Scale {
  private scene: Phaser.Scene;
  private graphics: Phaser.GameObjects.Graphics;
  private pivotX: number;
  private pivotY: number;
  private leftWeightText: Phaser.GameObjects.Text | null = null;
  private rightWeightText: Phaser.GameObjects.Text | null = null;

  private currentAngleDeg: number = 0;
  private locked: boolean = true;
  private wobbleTime: number = 0;
  private lastLoggedAngleDeg: number = 0;

  readonly leftPan: Pan;
  readonly rightPan: Pan;

  constructor(scene: Phaser.Scene, pivotX: number, pivotY: number) {
    this.scene = scene;
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.leftPan = new Pan(scene, "left");
    this.rightPan = new Pan(scene, "right");
    this.graphics = scene.add.graphics();
    this.applyTransforms();
    this.draw();
  }

  // Adds card into the pan's display container and registers its torque contribution.
  placeItem(side: PanSide, card: Phaser.GameObjects.Container, weightKg: number, xOffset: number): void {
    const pan = side === "left" ? this.leftPan : this.rightPan;
    pan.addItem(card, weightKg, xOffset);
  }

  revealWeight(side: PanSide, weightKg: number): void {
    const label = `${weightKg} kg`;
    const style = { fontFamily: UI_FONT_FAMILY, fontSize: UI_FONT_BODY, color: UI_COLOR_PRIMARY };
    if (side === "left") {
      if (!this.leftWeightText) {
        this.leftWeightText = this.scene.add.text(0, 0, label, style).setOrigin(0.5, 0);
      } else {
        this.leftWeightText.setText(label);
      }
    } else {
      if (!this.rightWeightText) {
        this.rightWeightText = this.scene.add.text(0, 0, label, style).setOrigin(0.5, 0);
      } else {
        this.rightWeightText.setText(label);
      }
    }
  }

  unlock(): void {
    this.locked = false;
  }

  isLocked(): boolean {
    return this.locked;
  }

  // Called every frame from GameScene.update()
  update(delta: number): void {
    if (this.locked) {
      this.applyTransforms();
      this.draw();
      return;
    }

    this.wobbleTime += delta;

    // Target angle from net torque
    const netTorque =
      this.rightPan.computeTorque() - this.leftPan.computeTorque();
    const rawTarget = netTorque * SCALE_TORQUE_SENSITIVITY;
    const targetAngle = Phaser.Math.Clamp(
      rawTarget,
      -SCALE_MAX_TILT_DEG,
      SCALE_MAX_TILT_DEG
    );

    // Wobble fades out as tilt increases toward max
    const imbalanceFraction = Math.abs(targetAngle) / SCALE_MAX_TILT_DEG;
    const wobble =
      SCALE_WOBBLE_AMPLITUDE *
      Math.sin(this.wobbleTime * SCALE_WOBBLE_SPEED) *
      (1 - imbalanceFraction);

    // Lerp toward target + wobble, normalized to 60 fps
    const lerpFactor = Math.min(1, SCALE_TILT_SPEED * (delta / 16.667));
    this.currentAngleDeg +=
      (targetAngle + wobble - this.currentAngleDeg) * lerpFactor;

    // Log tilt when angle changes by 5+ degrees (throttled to avoid spam)
    if (Math.abs(this.currentAngleDeg - this.lastLoggedAngleDeg) >= 5) {
      const sliding = Math.abs(this.currentAngleDeg) > ITEM_SLIDE_THRESHOLD_DEG ? " [sliding]" : "";
      debugLogger.log(`TILT angle=${this.currentAngleDeg.toFixed(1)}deg${sliding}`);
      this.lastLoggedAngleDeg = this.currentAngleDeg;
    }

    // Item sliding — only triggers past the threshold
    const absTilt = Math.abs(this.currentAngleDeg);
    if (absTilt > ITEM_SLIDE_THRESHOLD_DEG) {
      const slideFraction =
        (absTilt - ITEM_SLIDE_THRESHOLD_DEG) /
        (SCALE_MAX_TILT_DEG - ITEM_SLIDE_THRESHOLD_DEG);
      const deltaX =
        Math.sign(this.currentAngleDeg) *
        ITEM_SLIDE_SPEED *
        slideFraction *
        (delta / 16.667);

      const leftFell = this.leftPan.slideItems(deltaX);
      const rightFell = this.rightPan.slideItems(deltaX);

      if (leftFell > 0 || rightFell > 0) {
        this.scene.events.emit(EVENT_ITEM_FELL);
      }
    }

    this.applyTransforms();
    this.draw();
  }

  getAngleDeg(): number {
    return this.currentAngleDeg;
  }

  getLeftPanPosition(): { x: number; y: number } {
    return this.computePanWorldPosition(-1);
  }

  getRightPanPosition(): { x: number; y: number } {
    return this.computePanWorldPosition(1);
  }

  // Pan world position = arm end + rotated rod vector.
  // When the scale tilts, the pan swings below the arm end along the rotated rod.
  private computePanWorldPosition(side: -1 | 1): { x: number; y: number } {
    const rad = Phaser.Math.DegToRad(this.currentAngleDeg);
    const armEndX = this.pivotX + side * SCALE_ARM_LENGTH * Math.cos(rad);
    const armEndY = this.pivotY + side * SCALE_ARM_LENGTH * Math.sin(rad);
    const panX = armEndX - SCALE_PAN_ROPE_LENGTH * Math.sin(rad);
    const panY = armEndY + SCALE_PAN_ROPE_LENGTH * Math.cos(rad);
    return { x: panX, y: panY };
  }

  // Push the current tilt into the pan containers; they rotate with their items.
  private applyTransforms(): void {
    const rad = Phaser.Math.DegToRad(this.currentAngleDeg);
    const leftEndX = this.pivotX - SCALE_ARM_LENGTH * Math.cos(rad);
    const leftEndY = this.pivotY - SCALE_ARM_LENGTH * Math.sin(rad);
    const rightEndX = this.pivotX + SCALE_ARM_LENGTH * Math.cos(rad);
    const rightEndY = this.pivotY + SCALE_ARM_LENGTH * Math.sin(rad);
    this.leftPan.updateTransform(leftEndX, leftEndY, rad);
    this.rightPan.updateTransform(rightEndX, rightEndY, rad);
  }

  private draw(): void {
    const g = this.graphics;
    g.clear();

    const rad = Phaser.Math.DegToRad(this.currentAngleDeg);
    const cx = this.pivotX;
    const cy = this.pivotY;

    const leftEndX = cx - SCALE_ARM_LENGTH * Math.cos(rad);
    const leftEndY = cy - SCALE_ARM_LENGTH * Math.sin(rad);
    const rightEndX = cx + SCALE_ARM_LENGTH * Math.cos(rad);
    const rightEndY = cy + SCALE_ARM_LENGTH * Math.sin(rad);

    // Base
    g.fillStyle(SCALE_COLOR_BASE);
    g.fillRect(
      cx - SCALE_BASE_WIDTH / 2,
      cy + SCALE_PIVOT_RADIUS,
      SCALE_BASE_WIDTH,
      SCALE_BASE_HEIGHT
    );

    // Arm
    g.lineStyle(SCALE_ARM_THICKNESS, SCALE_COLOR_ARM);
    g.beginPath();
    g.moveTo(leftEndX, leftEndY);
    g.lineTo(rightEndX, rightEndY);
    g.strokePath();

    // Pivot
    g.fillStyle(SCALE_COLOR_PIVOT);
    g.fillCircle(cx, cy, SCALE_PIVOT_RADIUS);

    // Weight labels track their pan's world position every frame (text stays upright).
    if (this.leftWeightText) {
      const pos = this.getLeftPanPosition();
      this.leftWeightText.setPosition(pos.x, pos.y + SCALE_WEIGHT_LABEL_OFFSET);
    }
    if (this.rightWeightText) {
      const pos = this.getRightPanPosition();
      this.rightWeightText.setPosition(pos.x, pos.y + SCALE_WEIGHT_LABEL_OFFSET);
    }
  }
}
