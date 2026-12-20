
/** Pure helpers of WarAudioPlayer: time, cues, peaks, queue and text. */

export interface WarAudioPlayerCue {
  start: number;
  end: number;
  text: string;
  speaker?: string;
  words?: { start: number; end: number; text: string }[];
}

export interface WarAudioPlayerChapter {
  id?: string;
  title: string;
  startTime: number;
  endTime?: number;
}

export interface WarAudioPlayerTrack {
  id?: string;
  src: string;
  title?: string;
  artist?: string;
  artwork?: string;
  duration?: number;
  favorite?: boolean;
}


/** Formats seconds as m:ss or h:mm:ss with locale digits. */
export function formatAudioPlayerTime(
  seconds: number,
  locale = 'en',
  numberingSystem = '',
): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const options = numberingSystem ? { numberingSystem } : {};
  const two = new Intl.NumberFormat(locale, {
    ...options,
    minimumIntegerDigits: 2,
    useGrouping: false,
  });
  const one = new Intl.NumberFormat(locale, { ...options, useGrouping: false });
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return h
    ? `${one.format(h)}:${two.format(m)}:${two.format(s)}`
    : `${one.format(m)}:${two.format(s)}`;
}


/** Spoken form such as "1 minute 5 seconds". */
export function getAudioPlayerSpokenTime(seconds: number, locale = 'en'): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const parts: string[] = [];
  const unit = (value: number, u: 'hour' | 'minute' | 'second') =>
    new Intl.NumberFormat(locale, {
      style: 'unit',
      unit: u,
      unitDisplay: 'long',
    }).format(value);
  if (safe >= 3600) parts.push(unit(Math.floor(safe / 3600), 'hour'));
  if (safe >= 60) parts.push(unit(Math.floor((safe % 3600) / 60), 'minute'));
  parts.push(unit(safe % 60, 'second'));
  return parts.join(' ');
}


/** Gets audio player clamp. */
export function getAudioPlayerClamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}


/** Perceptual gain for a 0..1 slider value. */
export function getAudioPlayerGain(
  value: number,
  curve: 'logarithmic' | 'linear',
): number {
  const v = getAudioPlayerClamp(value, 0, 1);
  return curve === 'logarithmic' ? v * v : v;
}


/** Inverse of audioPlayerGain. */
export function getAudioPlayerSliderFromGain(
  gain: number,
  curve: 'logarithmic' | 'linear',
): number {
  const g = getAudioPlayerClamp(gain, 0, 1);
  return curve === 'logarithmic' ? Math.sqrt(g) : g;
}


/** Gets stamp. */
export function getStamp(raw: string): number {
  const parts = raw.trim().replace(',', '.').split(':').map(Number);
  return parts.reduce((total, part) => total * 60 + (part || 0), 0);
}


/** Parses WebVTT or SRT text into cues. */
export function parseAudioPlayerCues(text: string): WarAudioPlayerCue[] {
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
      start: getStamp(a ?? '0'),
      end: getStamp((b ?? '0').trim().split(/\s/)[0] ?? '0'),
      text: body.replace(/<[^>]+>/g, '').trim(),
    };
    if (voice) cue.speaker = voice[1]!.trim();
    cues.push(cue);
  }
  return cues.sort((x, y) => x.start - y.start);
}


/** Index of the cue active at a time, in O(log n); -1 when none. */
export function getAudioPlayerCue(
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
export function getAudioPlayerFold(text: string, accents = true): string {
  const base = text.normalize('NFC').toLowerCase();
  return accents
    ? base
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .normalize('NFC')
    : base;
}


/** Gets audio player search. */
export function getAudioPlayerSearch<T>(
  items: readonly T[],
  query: string,
  text: (item: T) => string,
  accents = true,
): number[] {
  const q = getAudioPlayerFold(query.trim(), accents);
  if (!q) return [];
  const hits: number[] = [];
  items.forEach((item, i) => {
    if (getAudioPlayerFold(text(item), accents).includes(q)) hits.push(i);
  });
  return hits;
}


/** Fisher-Yates order of n tracks, current first. */
export function getAudioPlayerShuffleOrder(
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


/** Gets audio player move. */
export function getAudioPlayerMove<T>(list: readonly T[], from: number, to: number): T[] {
  const copy = [...list];
  if (from < 0 || from >= copy.length) return copy;
  const [item] = copy.splice(from, 1);
  copy.splice(getAudioPlayerClamp(to, 0, copy.length), 0, item as T);
  return copy;
}


/** Reduces samples to a fixed number of 0..1 peaks. */
export function getAudioPlayerPeaks(
  samples: ArrayLike<number>,
  count: number,
): number[] {
  const out: number[] = [];
  const size = Math.max(1, Math.floor(samples.length / Math.max(1, count)));
  for (let i = 0; i < count; i++) {
    let max = 0;
    for (let j = i * size; j < Math.min(samples.length, (i + 1) * size); j++)
      max = Math.max(max, Math.abs(samples[j] ?? 0));
    out.push(Math.min(1, max));
  }
  return out;
}


/** Peak and RMS level in dBFS. */
export function getAudioPlayerLevel(samples: ArrayLike<number>): {
  peakDb: number;
  rmsDb: number;
} {
  let peak = 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = Math.abs(samples[i] ?? 0);
    peak = Math.max(peak, v);
    sum += v * v;
  }
  const db = (v: number) => (v <= 0 ? -Infinity : 20 * Math.log10(v));
  return {
    peakDb: db(peak),
    rmsDb: db(samples.length ? Math.sqrt(sum / samples.length) : 0),
  };
}

/** Keeps the original public name audioPlayerFormatTime as an alias of formatAudioPlayerTime. */
export { formatAudioPlayerTime as audioPlayerFormatTime };

/** Keeps the original public name audioPlayerParseCues as an alias of parseAudioPlayerCues. */
export { parseAudioPlayerCues as audioPlayerParseCues };

/** Keeps the original public name audioPlayerFindCue as an alias of getAudioPlayerCue. */
export { getAudioPlayerCue as audioPlayerFindCue };
