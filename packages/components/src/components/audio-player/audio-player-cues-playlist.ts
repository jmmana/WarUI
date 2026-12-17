import { type WarAudioPlayerCue, stamp, audioPlayerClamp } from './audio-player-time-gain.js';

/** Parses WebVTT or SRT text into cues. */
export function audioPlayerParseCues(text: string): WarAudioPlayerCue[] {
  const cues: WarAudioPlayerCue[] = [];
  const blocks = text.replace(/\r/g, '').split(/\n{2,}/);
  for (const block of blocks) {
    const lines = block.split('\n').filter((l) => l.trim());
    const at = lines.findIndex((l) => l.includes('-->'));
    if (at < 0) continue;
    const [a, b] = lines[at]!.split('-->');
    const body = lines.slice(at + 1).join('\n');
    const voice = /^<v\s+([^>]+)>/.exec(body);
    const cue: WarAudioPlayerCue = {
      start: stamp(a ?? '0'),
      end: stamp((b ?? '0').trim().split(/\s/)[0] ?? '0'),
      text: body.replace(/<[^>]+>/g, '').trim(),
    };
    if (voice) cue.speaker = voice[1]!.trim();
    cues.push(cue);
  }
  return cues.sort((x, y) => x.start - y.start);
}


/** Index of the cue active at a time, in O(log n); -1 when none. */
export function audioPlayerFindCue(
  cues: readonly { start: number; end: number }[],
  time: number,
): number {
  let lo = 0;
  let hi = cues.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (cues[mid]!.start <= time) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found >= 0 && time < cues[found]!.end ? found : -1;
}


/** Lowercases, normalizes to NFC and optionally removes accents. */
export function audioPlayerFold(text: string, accents = true): string {
  const base = text.normalize('NFC').toLowerCase();
  return accents
    ? base
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .normalize('NFC')
    : base;
}


export function audioPlayerSearch<T>(
  items: readonly T[],
  query: string,
  text: (item: T) => string,
  accents = true,
): number[] {
  const q = audioPlayerFold(query.trim(), accents);
  if (!q) return [];
  const hits: number[] = [];
  items.forEach((item, i) => {
    if (audioPlayerFold(text(item), accents).includes(q)) hits.push(i);
  });
  return hits;
}


/** Fisher-Yates order of n tracks, current first. */
export function audioPlayerShuffleOrder(
  n: number,
  current: number,
  random: () => number = Math.random,
): number[] {
  const rest = Array.from({ length: n }, (_, i) => i).filter(
    (i) => i !== current,
  );
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [rest[i], rest[j]] = [rest[j]!, rest[i]!];
  }
  return current >= 0 && current < n ? [current, ...rest] : rest;
}


export function audioPlayerMove<T>(list: readonly T[], from: number, to: number): T[] {
  const copy = [...list];
  if (from < 0 || from >= copy.length) return copy;
  const [item] = copy.splice(from, 1);
  copy.splice(audioPlayerClamp(to, 0, copy.length), 0, item as T);
  return copy;
}
