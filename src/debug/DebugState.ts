import { Item } from "../data/items";

// Shared between GameScene and DebugPanel — GameScene writes, DebugPanel reads/acts
class DebugState {
  currentLevel = 0;
  currentItems: Item[] = [];
  onSkipLevel: ((targetLevel: number) => void) | null = null;
}

export const debugState = new DebugState();
