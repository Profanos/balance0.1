import Phaser from "phaser";

// Placeholder audio wrapper — GDD §8.
// Sfx files are optional. If anything goes wrong (404, HTML fallback served by
// the dev server, wrong content-type, decode failure), the entry is silently
// skipped. We bypass Phaser's loader because its decode-error path surfaces as
// an unhandled promise rejection when dev servers serve HTML for missing files.

export interface SfxEntry {
  readonly key: string;
  readonly path: string;
}

let probeDone = false;

export async function loadSfxIfAvailable(
  scene: Phaser.Scene,
  entries: ReadonlyArray<SfxEntry>
): Promise<void> {
  if (probeDone) return;
  probeDone = true;

  const manager = scene.sound;
  if (!(manager instanceof Phaser.Sound.WebAudioSoundManager)) return;
  const audioCtx = manager.context;

  for (const { key, path } of entries) {
    try {
      const res = await fetch(path);
      if (!res.ok) continue;
      const contentType = res.headers.get("content-type") ?? "";
      if (!contentType.startsWith("audio/")) continue;
      const bytes = await res.arrayBuffer();
      const buffer = await audioCtx.decodeAudioData(bytes);
      scene.cache.audio.add(key, buffer);
    } catch {
      // Silent skip — placeholder sfx are optional per GDD §8.
    }
  }
}

export function playSfx(scene: Phaser.Scene, key: string): void {
  if (scene.cache.audio.exists(key)) {
    scene.sound.play(key);
  }
}
