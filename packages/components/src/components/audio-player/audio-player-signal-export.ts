import type { WarAudioPlayerCue } from './audio-player-time-gain.js';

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
