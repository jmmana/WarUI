import { audioPlayerLabels } from './audio-player-labels.js';

/** A filename safe for downloads, without bidi controls or separators. */
export function audioPlayerSafeFilename(name: string, ext = 'mp3'): string {
  const clean = name
    .replace(/[‎‏‪-‮⁦-⁩]/g, '')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .trim()
    .slice(0, 120);
  return `${clean || 'audio'}.${ext}`;
}


/** Reads title, artist and album from an ID3v2 tag. */
export function audioPlayerParseId3(bytes: Uint8Array): Record<string, string> {
  const out: Record<string, string> = {};
  if (String.fromCharCode(...bytes.slice(0, 3)) !== 'ID3') return out;
  const size =
    ((bytes[6] ?? 0) << 21) |
    ((bytes[7] ?? 0) << 14) |
    ((bytes[8] ?? 0) << 7) |
    (bytes[9] ?? 0);
  const names: Record<string, string> = {
    TIT2: 'title',
    TPE1: 'artist',
    TALB: 'album',
  };
  let at = 10;
  const end = Math.min(bytes.length, 10 + size);
  while (at + 10 < end) {
    const id = String.fromCharCode(...bytes.slice(at, at + 4));
    const len =
      ((bytes[at + 4] ?? 0) << 24) |
      ((bytes[at + 5] ?? 0) << 16) |
      ((bytes[at + 6] ?? 0) << 8) |
      (bytes[at + 7] ?? 0);
    if (!len || !/^[A-Z0-9]{4}$/.test(id)) break;
    const name = names[id];
    if (name)
      out[name] = new TextDecoder()
        .decode(bytes.slice(at + 11, at + 10 + len))
        .replace(/\0/g, '');
    at += 10 + len;
  }
  return out;
}


/** Static markup that reserves the player space before it upgrades. */
export function audioPlayerRenderToString(
  props: Record<string, string | number | boolean> = {},
): string {
  const attrs = Object.entries(props)
    .map(([k, v]) =>
      v === true ? k : `${k}="${String(v).replace(/"/g, '&quot;')}"`,
    )
    .join(' ');
  return `<war-audio-player ${attrs}><template shadowrootmode="open"><div class="root" part="base" role="region" aria-label="${audioPlayerLabels.en!.player}"><div class="skeleton"></div></div></template></war-audio-player>`;
}


/** Defaults shared by every player created afterwards. */
export const audioPlayerConfig: Record<string, unknown> = {};

export function audioPlayerConfigure(values: Record<string, unknown>): void {
  Object.assign(audioPlayerConfig, values);
}
