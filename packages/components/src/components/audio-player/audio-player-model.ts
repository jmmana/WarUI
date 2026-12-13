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
export function audioPlayerFormatTime(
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
export function audioPlayerSpokenTime(seconds: number, locale = 'en'): string {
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

export function audioPlayerClamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** Perceptual gain for a 0..1 slider value. */
export function audioPlayerGain(
  value: number,
  curve: 'logarithmic' | 'linear',
): number {
  const v = audioPlayerClamp(value, 0, 1);
  return curve === 'logarithmic' ? v * v : v;
}

/** Inverse of audioPlayerGain. */
export function audioPlayerSliderFromGain(
  gain: number,
  curve: 'logarithmic' | 'linear',
): number {
  const g = audioPlayerClamp(gain, 0, 1);
  return curve === 'logarithmic' ? Math.sqrt(g) : g;
}

function stamp(raw: string): number {
  const parts = raw.trim().replace(',', '.').split(':').map(Number);
  return parts.reduce((total, part) => total * 60 + (part || 0), 0);
}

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

/** Reduces samples to a fixed number of 0..1 peaks. */
export function audioPlayerPeaks(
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
export function audioPlayerLevel(samples: ArrayLike<number>): {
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

export function audioPlayerExport(
  cues: readonly WarAudioPlayerCue[],
  format: 'txt' | 'vtt' | 'srt' | 'json',
): string {
  const t = (s: number, sep: string) => {
    const ms = Math.round(s * 1000);
    const p = (n: number, w = 2) => String(n).padStart(w, '0');
    return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`;
  };
  if (format === 'json') return JSON.stringify(cues);
  if (format === 'txt') return cues.map((c) => c.text).join('\n');
  const head = format === 'vtt' ? 'WEBVTT\n\n' : '';
  const sep = format === 'vtt' ? '.' : ',';
  return (
    head +
    cues
      .map(
        (c, i) =>
          `${i + 1}\n${t(c.start, sep)} --> ${t(c.end, sep)}\n${c.text}`,
      )
      .join('\n\n')
  );
}

/** Link to a time inside the current page. */
export function audioPlayerShareUrl(
  href: string,
  param: string,
  time: number,
): string {
  const url = new URL(href);
  url.searchParams.set(param, String(Math.floor(time)));
  return url.toString();
}

/** Which text colour role reads best on a surface of given luminance. */
export function audioPlayerContrastRole(luminance: number): 'light' | 'dark' {
  return luminance > 0.4 ? 'dark' : 'light';
}

export function audioPlayerLuminance(r: number, g: number, b: number): number {
  const f = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** Time of the next unfired cue point at or before a time. */
export function audioPlayerDueCues(
  cuePoints: readonly number[],
  fired: ReadonlySet<number>,
  from: number,
  to: number,
): number[] {
  return cuePoints.filter((c) => !fired.has(c) && c > from - 0.0001 && c <= to);
}

export const audioPlayerRtlLanguages = ['ar', 'he', 'fa', 'ur'];

export function audioPlayerIsRtl(locale: string): boolean {
  return audioPlayerRtlLanguages.includes(locale.toLowerCase().split('-')[0] ?? '');
}

export const audioPlayerEqPresets: Record<string, number[]> = {
  flat: [0, 0, 0, 0, 0],
  'voice-boost': [-2, 0, 4, 3, -1],
  'bass-boost': [6, 4, 0, 0, 0],
  podcast: [-3, 1, 4, 2, -2],
};

export const audioPlayerLabels: Record<string, Record<string, string>> = {
  en: {
    play: 'Play',
    pause: 'Pause',
    stop: 'Stop',
    back: 'Skip back',
    forward: 'Skip forward',
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',
    speed: 'Speed',
    seek: 'Seek',
    download: 'Download',
    loading: 'Loading',
    next: 'Next track',
    previous: 'Previous track',
    chapters: 'Chapters',
    transcript: 'Transcript',
    shortcuts: 'Keyboard shortcuts',
    retry: 'Retry',
    player: 'Audio player',
    tapToUnmute: 'Tap to unmute',
    ad: 'Audio description',
    untitled: 'Untitled',
    space: 'Space',
    cmd: 'Cmd',
    ctrl: 'Ctrl',
    scPlay: 'Play or pause',
    scSeekBack: 'Seek back',
    scSeekForward: 'Seek forward',
    scSkipBack: 'Skip back',
    scSkipForward: 'Skip forward',
    scMute: 'Mute',
    scVolumeUp: 'Volume up',
    scVolumeDown: 'Volume down',
    scStart: 'Go to start',
    scEnd: 'Go to end',
  },
  es: {
    play: 'Reproducir',
    pause: 'Pausar',
    stop: 'Detener',
    back: 'Retroceder',
    forward: 'Avanzar',
    mute: 'Silenciar',
    unmute: 'Activar sonido',
    volume: 'Volumen',
    speed: 'Velocidad',
    seek: 'Buscar',
    download: 'Descargar',
    player: 'Reproductor de audio',
    untitled: 'Sin título',
    space: 'Espacio',
    scPlay: 'Reproducir o pausar',
    scMute: 'Silenciar',
  },
  fr: {
    play: 'Lire',
    pause: 'Mettre en pause',
    stop: 'Arrêter',
    volume: 'Volume',
    player: 'Lecteur audio',
  },
  ar: {
    play: 'تشغيل',
    pause: 'إيقاف مؤقت',
    stop: 'إيقاف',
    volume: 'مستوى الصوت',
    player: 'مشغل الصوت',
    untitled: 'بدون عنوان',
    space: 'مسافة',
    scPlay: 'تشغيل أو إيقاف مؤقت',
  },
  ja: { play: '再生', pause: '一時停止', stop: '停止', volume: '音量', player: 'オーディオプレーヤー' },
};

export const audioPlayerShortcuts: [string, string][] = [
  [' ', 'scPlay'],
  ['k', 'scPlay'],
  ['ArrowLeft', 'scSeekBack'],
  ['ArrowRight', 'scSeekForward'],
  ['j', 'scSkipBack'],
  ['l', 'scSkipForward'],
  ['m', 'scMute'],
  ['ArrowUp', 'scVolumeUp'],
  ['ArrowDown', 'scVolumeDown'],
  ['Home', 'scStart'],
  ['End', 'scEnd'],
];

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
