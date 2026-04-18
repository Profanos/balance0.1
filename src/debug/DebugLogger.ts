import { DEBUG_MODE } from "../constants";

interface LogEntry {
  ms: number;
  msg: string;
}

class DebugLogger {
  private entries: LogEntry[] = [];
  private startMs = Date.now();

  log(msg: string): void {
    if (!DEBUG_MODE) return;
    const ms = Date.now() - this.startMs;
    this.entries.push({ ms, msg });
    console.log(`[DBG ${this.ts(ms)}] ${msg}`);
  }

  clear(): void {
    if (!DEBUG_MODE) return;
    this.entries = [];
    this.startMs = Date.now();
  }

  dump(): string {
    if (!DEBUG_MODE) return "";
    const header = `=== Balance! Debug Log ===\n`;
    const lines = this.entries.map(e => `[${this.ts(e.ms)}] ${e.msg}`).join("\n");
    return `${header}\n${lines}\n\n=========================`;
  }

  private ts(ms: number): string {
    const totalSec = Math.floor(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    const msRem = ms % 1000;
    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}.${String(msRem).padStart(3, "0")}`;
  }
}

export const debugLogger = new DebugLogger();
