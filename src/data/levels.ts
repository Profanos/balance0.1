import { Item, ITEMS } from "./items";
import { PanSide } from "../objects/Pan";

export interface LevelData {
  items: Item[];
  prePlacedIndex: number;
  prePlacedSide: PanSide;
  funFact: string;
}

function item(name: string): Item {
  const found = ITEMS.find((i) => i.name === name);
  if (!found) throw new Error(`Item not found in dataset: ${name}`);
  return found;
}

export const LEVELS: LevelData[] = [
  {
    // Level 1 — single-card test. AK-47 matches the fawn exactly (4.5 kg).
    items: [
      item("Newborn Fawn"),
      item("AK-47"),
    ],
    prePlacedIndex: 0,
    prePlacedSide: "left",
    funFact: item("Newborn Fawn").funFact,
  },
  {
    // Level 2 — Medium. Laptop/Brick closeness is the trap.
    items: [
      item("Watermelon"),
      item("Egg"),
      item("Hamster"),
      item("Pineapple"),
      item("Laptop"),
      item("Brick"),
      item("House Cat"),
    ],
    prePlacedIndex: 0,
    prePlacedSide: "right",
    funFact: item("House Cat").funFact,
  },
  {
    // Level 3 — Hard. Gold bar weight shocks; fire extinguisher beats dumbbell.
    items: [
      item("Gold Bar"),
      item("Bicycle Helmet"),
      item("Shoe"),
      item("Globe (desktop)"),
      item("Coconut"),
      item("Textbook"),
      item("Cast Iron Skillet"),
      item("Dumbbell (5 kg)"),
      item("Fire Extinguisher"),
    ],
    prePlacedIndex: 0,
    prePlacedSide: "left",
    funFact: item("Gold Bar").funFact,
  },
];
