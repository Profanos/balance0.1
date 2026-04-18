import { DEBUG_MODE } from "../constants";
import { debugLogger } from "./DebugLogger";

let container: HTMLDivElement | null = null;

export function initDebugOverlay(): void {
  if (!DEBUG_MODE) return;

  container = document.createElement("div");
  Object.assign(container.style, {
    position: "fixed",
    bottom: "12px",
    right: "12px",
    zIndex: "9999",
    fontFamily: "monospace",
    fontSize: "12px",
  });

  const btn = document.createElement("button");
  btn.textContent = "Copy Log";
  Object.assign(btn.style, {
    padding: "6px 14px",
    background: "#1a1a33",
    color: "#8888ff",
    border: "1px solid #4444aa",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "12px",
  });

  btn.onclick = () => {
    const text = debugLogger.dump();
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = "Copied!";
      setTimeout(() => { btn.textContent = "Copy Log"; }, 1500);
    });
  };

  container.appendChild(btn);
  document.body.appendChild(container);
}
