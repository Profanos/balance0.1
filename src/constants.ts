// Debug — infrastructure only, not a GDD feature
export const DEBUG_MODE = true;

// Platform — GDD §8
export const GAME_WIDTH = 720;
export const GAME_HEIGHT = 1280;
export const BACKGROUND_COLOR = 0x111111;

// Scale position — GDD §4
export const SCALE_CENTER_X = 360;           // px — horizontal center of scale
export const SCALE_CENTER_Y = 480;           // px — pivot point from top

// Scale colors (placeholder primitives — GDD §8)
export const SCALE_COLOR_ARM = 0xdddddd;
export const SCALE_COLOR_PAN = 0xaaaaaa;
export const SCALE_COLOR_PIVOT = 0xffffff;
export const SCALE_COLOR_BASE = 0x888888;
export const SCALE_COLOR_ROPE = 0xdddddd;

// Scale physics — GDD §4
export const SCALE_ARM_LENGTH = 300;         // px each side from center pivot
export const SCALE_ARM_THICKNESS = 12;       // px
export const SCALE_PIVOT_RADIUS = 16;        // px
export const SCALE_BASE_WIDTH = 160;         // px
export const SCALE_BASE_HEIGHT = 40;         // px
export const SCALE_PAN_WIDTH = 200;          // px
export const SCALE_PAN_HEIGHT = 16;          // px
export const SCALE_PAN_ROPE_LENGTH = 160;    // px, visual rope from arm end to pan
export const SCALE_MAX_TILT_DEG = 30;        // degrees — beyond this items begin sliding
export const SCALE_TILT_SPEED = 0.15;        // lerp factor per frame (at 60fps) toward target angle
export const SCALE_TORQUE_SENSITIVITY = 0.02; // converts kg·px torque units to degrees
export const SCALE_WOBBLE_AMPLITUDE = 2;     // degrees, idle wobble when near balance
export const SCALE_WOBBLE_SPEED = 0.003;     // radians per ms

// Item sliding — GDD §4
export const ITEM_SLIDE_THRESHOLD_DEG = 20;  // tilt angle at which items start sliding
export const ITEM_SLIDE_SPEED = 3;           // px per frame at max tilt
export const ITEM_FALL_BOUNDARY = 60;        // px past pan edge triggers fall event

// Scale weight label — GDD §5
export const SCALE_WEIGHT_LABEL_OFFSET = 24; // px below pan surface

// Cards — GDD §5
export const CARD_WIDTH = 160;
export const CARD_HEIGHT = 220;
export const CARD_HAND_Y = 1080;             // px from top — where hand sits
export const CARD_SPACING = 180;             // px between card centers in hand
export const CARD_HAND_MARGIN = 40;          // px screen-edge margin when computing hand layout
export const CARD_DRAG_MOMENTUM_SCALE = 1.0; // multiplier — scales drag lag by weight
export const CARD_TRANSFORM_ZONE_Y = 900;    // px — above this line card → object form
export const CARD_WEIGHT_LABEL = "???";      // displayed while weight is hidden

// UI — shared text styles
export const UI_COLOR_PRIMARY = "#ffffff";
export const UI_COLOR_DIM = "#888888";
export const UI_FONT_TITLE = 96;       // px — main title
export const UI_FONT_SUBTITLE = 36;    // px — prompts and labels
export const UI_FONT_BODY = 28;        // px — descriptions, fun facts
export const UI_FONT_FAMILY = "Arial";

// Levels — GDD §6
export const LEVEL_COUNT = 3;
export const LEVEL_1_ITEM_COUNT = 5;
export const LEVEL_2_ITEM_COUNT = 7;
export const LEVEL_3_ITEM_COUNT = 9;

// Item sprites — GDD §5, §8. Placeholder rectangle/ellipse if files are missing.
export const ITEMS_ASSET_PATH = "assets/items/";
export const CARD_ILLUSTRATION_SIZE = 100; // px, card-face sprite display size (square)
export const OBJECT_SPRITE_SIZE = 80;      // px, object-form sprite display size (square)

// Audio — GDD §8. Placeholder sfx; game must run silently if files are missing.
export const SFX_CARD_PLACED = "sfxCardPlaced";
export const SFX_ITEM_FELL = "sfxItemFell";
export const SFX_LEVEL_WON = "sfxLevelWon";
export const SFX_PATH_CARD_PLACED = "assets/audio/card_placed.mp3";
export const SFX_PATH_ITEM_FELL = "assets/audio/item_fell.mp3";
export const SFX_PATH_LEVEL_WON = "assets/audio/level_won.mp3";
