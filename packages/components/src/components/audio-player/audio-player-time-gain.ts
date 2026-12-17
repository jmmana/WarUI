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


export function stamp(raw: string): number {
  const parts = raw.trim().replace(',', '.').split(':').map(Number);
  return parts.reduce((total, part) => total * 60 + (part || 0), 0);
}
