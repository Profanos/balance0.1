import { DEBUG_MODE, LEVEL_COUNT } from "../constants";
import { debugLogger } from "./DebugLogger";
import { debugState } from "./DebugState";

let panel: HTMLDivElement | null = null;
let isOpen = false;

export function initDebugPanel(): void {
  if (!DEBUG_MODE) return;

  panel = document.createElement("div");
  Object.assign(panel.style, {
    position: "fixed",
    top: "12px",
    left: "12px",
    width: "320px",
    maxHeight: "90vh",
    overflowY: "auto",
    padding: "12px",
    background: "rgba(10, 10, 25, 0.95)",
    color: "#ccccff",
    border: "1px solid #4444aa",
    borderRadius: "6px",
    fontFamily: "monospace",
    fontSize: "12px",
    zIndex: "10000",
    display: "none",
  });
  document.body.appendChild(panel);

  window.addEventListener("keydown", (e) => {
    if (e.key === "\\") {
      e.preventDefault();
      toggle();
    }
  });
}

function toggle(): void {
  if (!panel) return;
  isOpen = !isOpen;
  if (isOpen) {
    render();
    panel.style.display = "block";
  } else {
    panel.style.display = "none";
  }
}

function close(): void {
  if (!panel) return;
  isOpen = false;
  panel.style.display = "none";
}

function render(): void {
  if (!panel) return;
  const p = panel;
  p.innerHTML = "";

  const header = document.createElement("div");
  header.textContent = `DEBUG — Level ${debugState.currentLevel || "?"}  (\\ to close)`;
  header.style.cssText = "font-weight: bold; color: #ffffff; margin-bottom: 10px;";
  p.appendChild(header);

  // Skip Level
  p.appendChild(sectionTitle("Skip to Level"));
  const skipRow = document.createElement("div");
  skipRow.style.cssText = "display: flex; gap: 6px; margin-bottom: 10px;";
  for (let i = 1; i <= LEVEL_COUNT; i++) {
    const b = makeButton(`L${i}`);
    b.onclick = () => {
      if (!debugState.onSkipLevel) return;
      debugLogger.log(`DEBUG_SKIP_LEVEL from=${debugState.currentLevel} to=${i}`);
      debugState.onSkipLevel(i);
      close();
    };
    if (i === debugState.currentLevel) {
      b.style.background = "#2a2a55";
      b.style.color = "#ffffff";
    }
    skipRow.appendChild(b);
  }
  p.appendChild(skipRow);

  // Edit Weights
  p.appendChild(sectionTitle("Edit Weights (current level)"));
  if (debugState.currentItems.length === 0) {
    const empty = document.createElement("div");
    empty.textContent = "No level loaded.";
    empty.style.cssText = "color: #666688; font-style: italic; margin-bottom: 10px;";
    p.appendChild(empty);
  } else {
    debugState.currentItems.forEach((item) => {
      const row = document.createElement("div");
      row.style.cssText = "display: flex; align-items: center; gap: 6px; margin-bottom: 4px;";

      const label = document.createElement("span");
      label.textContent = item.name;
      label.style.cssText = "flex: 1; font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;";

      const input = document.createElement("input");
      input.type = "number";
      input.step = "0.01";
      input.value = String(item.weightKg);
      input.style.cssText = "width: 70px; background: #1a1a33; color: #ccccff; border: 1px solid #4444aa; padding: 2px 4px; font-family: monospace; font-size: 11px;";
      input.onchange = () => {
        const parsed = parseFloat(input.value);
        if (isNaN(parsed)) {
          input.value = String(item.weightKg);
          return;
        }
        const prev = item.weightKg;
        item.weightKg = parsed;
        debugLogger.log(`DEBUG_WEIGHT_EDIT item="${item.name}" ${prev}kg -> ${parsed}kg`);
      };

      const unit = document.createElement("span");
      unit.textContent = "kg";
      unit.style.cssText = "font-size: 11px; color: #8888bb;";

      row.appendChild(label);
      row.appendChild(input);
      row.appendChild(unit);
      p.appendChild(row);
    });
  }

  // Log actions
  p.appendChild(sectionTitle("Log"));
  const logRow = document.createElement("div");
  logRow.style.cssText = "display: flex; gap: 6px;";
  const copyBtn = makeButton("Copy");
  copyBtn.onclick = () => {
    navigator.clipboard.writeText(debugLogger.dump()).then(() => {
      copyBtn.textContent = "Copied!";
      setTimeout(() => { copyBtn.textContent = "Copy"; }, 1200);
    });
  };
  const clearBtn = makeButton("Clear");
  clearBtn.onclick = () => {
    debugLogger.clear();
    debugLogger.log("DEBUG_LOG_CLEARED");
  };
  logRow.appendChild(copyBtn);
  logRow.appendChild(clearBtn);
  p.appendChild(logRow);
}

function sectionTitle(text: string): HTMLDivElement {
  const el = document.createElement("div");
  el.textContent = text;
  el.style.cssText = "font-weight: bold; color: #8888ff; margin-top: 8px; margin-bottom: 4px; border-bottom: 1px solid #333366; padding-bottom: 2px;";
  return el;
}

function makeButton(label: string): HTMLButtonElement {
  const b = document.createElement("button");
  b.textContent = label;
  b.style.cssText = "padding: 4px 10px; background: #1a1a33; color: #8888ff; border: 1px solid #4444aa; border-radius: 3px; cursor: pointer; font-family: monospace; font-size: 11px;";
  return b;
}
