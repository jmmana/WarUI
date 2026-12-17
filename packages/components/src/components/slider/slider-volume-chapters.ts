// --- Area 06: Media, devices, real-time streaming, scheduling, compare, rating, speed, SSR, debug ---

export type WarSliderVolumeCurve = 'linear' | 'perceptual' | 'logarithmic';


/** Maps a normalized `[0, 1]` slider ratio to an audio element volume `[0, 1]` using the selected curve. */
export function sliderRatioToVolume(
  ratio: number,
  curve: WarSliderVolumeCurve = 'perceptual',
): number {
  const r = Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0;
  if (r <= 0) return 0;
  if (r >= 1) return 1;
  if (curve === 'linear') return r;
  if (curve === 'logarithmic') {
    return Math.min(1, Math.max(0, Math.pow(10, (r - 1) * 2)));
  }
  return Math.min(1, Math.max(0, r * r));
}


/** Maps an audio element volume `[0, 1]` back to a normalized `[0, 1]` slider ratio using the selected curve. */
export function volumeToSliderRatio(
  volume: number,
  curve: WarSliderVolumeCurve = 'perceptual',
): number {
  const v = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 0;
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  if (curve === 'linear') return v;
  if (curve === 'logarithmic') {
    return Math.min(1, Math.max(0, 1 + Math.log10(v) / 2));
  }
  return Math.min(1, Math.max(0, Math.sqrt(v)));
}


export interface WarSliderBufferedRange {
  start: number;
  end: number;
}


export interface WarSliderChapter {
  time: number;
  label: string;
  thumbnail?: string;
}


/** Lit attribute converter for `buffered`: accepts numeric end or JSON array of `{ start, end }`. */
export const bufferedConverter = {
  fromAttribute(
    value: string | null,
  ): number | readonly WarSliderBufferedRange[] | null {
    if (value === null) return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('[')) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        return Array.isArray(parsed)
          ? (parsed as readonly WarSliderBufferedRange[])
          : null;
      } catch {
        return null;
      }
    }
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : null;
  },
  toAttribute(
    value: number | readonly WarSliderBufferedRange[] | null,
  ): string | null {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
    if (Array.isArray(value)) {
      return JSON.stringify(value);
    }
    return null;
  },
};


/** Clamps and filters buffered ranges into valid `[min, max]` segments. */
export function normalizeBufferedRanges(
  buffered: number | readonly WarSliderBufferedRange[] | null | undefined,
  min: number,
  max: number,
): WarSliderBufferedRange[] {
  if (buffered === null || buffered === undefined || max <= min) return [];
  if (typeof buffered === 'number') {
    if (!Number.isFinite(buffered)) return [];
    const end = Math.min(max, Math.max(min, buffered));
    return end > min ? [{ start: min, end }] : [];
  }
  if (!Array.isArray(buffered)) return [];
  const items: readonly unknown[] = buffered;
  const out: WarSliderBufferedRange[] = [];
  for (const rawItem of items) {
    if (!rawItem || typeof rawItem !== 'object') continue;
    const item = rawItem as Record<string, unknown>;
    const s = Number(item.start);
    const e = Number(item.end);
    if (!Number.isFinite(s) || !Number.isFinite(e)) continue;
    const start = Math.min(max, Math.max(min, s));
    const end = Math.min(max, Math.max(min, e));
    if (end > start) {
      out.push({ start, end });
    }
  }
  return out;
}


/** Normalizes and sorts video chapters within `[min, max]`. */
export function normalizeChapters(
  chapters: readonly WarSliderChapter[] | null | undefined,
  min: number,
  max: number,
): WarSliderChapter[] {
  if (!Array.isArray(chapters) || max < min) return [];
  const items: readonly unknown[] = chapters;
  const out: WarSliderChapter[] = [];
  for (const rawCh of items) {
    if (!rawCh || typeof rawCh !== 'object') continue;
    const ch = rawCh as Record<string, unknown>;
    const t = Number(ch.time);
    if (!Number.isFinite(t)) continue;
    const time = Math.min(max, Math.max(min, t));
    out.push({
      time,
      label: typeof ch.label === 'string' ? ch.label : '',
      thumbnail: typeof ch.thumbnail === 'string' ? ch.thumbnail : undefined,
    });
  }
  return out.sort((a, b) => a.time - b.time);
}


/** Finds the active chapter for a given playback time. */
export function findActiveChapter(
  time: number,
  chapters: readonly WarSliderChapter[],
): WarSliderChapter | null {
  if (!Number.isFinite(time) || chapters.length === 0) return null;
  let active: WarSliderChapter | null = null;
  for (const ch of chapters) {
    if (time >= ch.time - 1e-6) {
      active = ch;
    } else {
      break;
    }
  }
  return active;
}


/** Formats seconds into `m:ss` or `h:mm:ss` media timestamps. */
export function formatMediaTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}
