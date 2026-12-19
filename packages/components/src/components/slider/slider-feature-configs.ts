import { type WarSliderConfirmHandler, parseBooleanOrJsonConverter } from './slider-preview-zoom.js';
import { formatMediaTime } from './slider-volume-chapters.js';

/** Lit attribute converter for `confirm`. */
export const confirmConverter = {
  fromAttribute(value: string | null): boolean | WarSliderConfirmHandler {
    if (value === null) return false;
    const lower = value.trim().toLowerCase();
    return lower === '' || lower === 'true';
  },
  toAttribute(value: unknown): string | null {
    return value === true ? '' : null;
  },
};


export interface WarSliderScheduleRule {
  value?: number | string | Date;
  durationMs?: number;
  returnTo?: number | string | Date;
  startAt?: string | number | Date;
  endAt?: string | number | Date;
  timeZone?: string;
  label?: string;
  autoStart?: boolean;
}


export interface WarSliderScheduleState {
  active: boolean;
  remainingMs: number;
  totalMs: number;
  returnTo: number | string | Date | null;
  label: string;
  timeZone: string;
}


/** Formats remaining schedule milliseconds into a concise `m:ss` or `h:mm:ss` countdown. */
export function formatRemainingDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '0:00';
  const totalSeconds = Math.ceil(ms / 1000);
  return formatMediaTime(totalSeconds);
}


export interface WarSliderCompareConfig {
  beforeSrc?: string;
  afterSrc?: string;
  beforeAlt?: string;
  afterAlt?: string;
  beforeLabel?: string;
  afterLabel?: string;
  aspectRatio?: string;
}


/** Lit attribute converter for `compareImages`. */
export const compareImagesConverter = {
  fromAttribute: (v: string | null) =>
    parseBooleanOrJsonConverter<WarSliderCompareConfig>(v),
  toAttribute: (v: unknown) => (v ? '' : null),
};


export interface WarSliderRatingStop {
  value: number;
  label: string;
  emoji?: string;
}


export const DEFAULT_RATING_EMOJI: readonly string[] = [
  '😠',
  '🙁',
  '😐',
  '🙂',
  '😄',
];


/** Lit attribute converter for `rating`. */
export const ratingConverter = {
  fromAttribute: (v: string | null) =>
    parseBooleanOrJsonConverter<readonly WarSliderRatingStop[]>(v),
  toAttribute: (v: unknown) => (v ? '' : null),
};


export interface WarSliderSpeedPreset {
  label: string;
  value: number;
}


export interface WarSliderSpeedConfig {
  presets?: readonly WarSliderSpeedPreset[];
  defaultSpeed?: number;
  allowPause?: boolean;
  respectReducedMotion?: boolean;
}


export const DEFAULT_SPEED_PRESETS: readonly WarSliderSpeedPreset[] = [
  { label: '0.25x', value: 0.25 },
  { label: '0.5x', value: 0.5 },
  { label: '1x', value: 1 },
  { label: '1.5x', value: 1.5 },
  { label: '2x', value: 2 },
];


/** Lit attribute converter for `speed`. */
export const speedConverter = {
  fromAttribute: (v: string | null) =>
    parseBooleanOrJsonConverter<WarSliderSpeedConfig>(v),
  toAttribute: (v: unknown) => (v ? '' : null),
};


/** Formats a numeric playback speed multiplier cleanly (e.g. `1x`, `0.5x`, or paused label). */
export function formatSpeedValue(
  rawValue: number,
  pausedLabel: string,
): string {
  if (!Number.isFinite(rawValue) || rawValue <= 0) return pausedLabel;
  const rounded = Number(rawValue.toFixed(2));
  return `${rounded}x`;
}
