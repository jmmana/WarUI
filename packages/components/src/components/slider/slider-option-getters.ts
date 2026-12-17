import { getEffectiveType } from './slider-locale-props.js';
import { compareSliderLabels } from './slider-i18n.js';
import { DEFAULT_RATING_EMOJI, DEFAULT_SPEED_PRESETS, isPreviewEffectMode, normalizeBufferedRanges, normalizeChapters, normalizeStops, resolveBounds, type NormalizedSliderStop, type WarSliderBufferedRange, type WarSliderChapter, type WarSliderPreset, type WarSliderPreviewEffect, type WarSliderRatingStop, type WarSliderSpeedPreset, type WarSliderVolumeCurve } from './slider-model.js';
import type { SliderHost } from './slider-host.js';

/** Computes the normalizedStops value for the slider. */
export function getNormalizedStops(host: SliderHost): NormalizedSliderStop[] {
  const base = normalizeStops(host.stops, host.labelField, host.valueField);
  if (!host.collator || base.length <= 1) return base;
  const opts = typeof host.collator === 'object' ? host.collator : undefined;
  const desc = host.collator === 'desc';
  const sorted = [...base].sort((a, b) => {
    const cmp = compareSliderLabels(a.label, b.label, host.resolvedLocale, opts);
    return desc ? -cmp : cmp;
  });
  return sorted.map((stop, index) => ({ ...stop, index }));
}

/** Computes the effectivePresets value for the slider. */
export function getEffectivePresets(host: SliderHost): WarSliderPreset[] {
  const list = host.presets ? [...host.presets] : [];
  if (!host.collator || list.length <= 1) return list;
  const opts = typeof host.collator === 'object' ? host.collator : undefined;
  const desc = host.collator === 'desc';
  return list.sort((a, b) => {
    const cmp = compareSliderLabels(a.label, b.label, host.resolvedLocale, opts);
    return desc ? -cmp : cmp;
  });
}

/** Computes the effectiveVolumeCurve value for the slider. */
export function getEffectiveVolumeCurve(host: SliderHost): WarSliderVolumeCurve {
  if (host.volumeCurve === 'linear' || host.volumeCurve === 'logarithmic') {
    return host.volumeCurve;
  }
  return 'perceptual';
}

/** Computes the effectiveSpeedConfig value for the slider. */
export function getEffectiveSpeedConfig(host: SliderHost): { enabled: boolean; presets: readonly WarSliderSpeedPreset[]; defaultSpeed: number; allowPause: boolean; respectReducedMotion: boolean; } {
  if (!host.speed) {
    return {
      enabled: false,
      presets: [],
      defaultSpeed: 1,
      allowPause: false,
      respectReducedMotion: true,
    };
  }
  const cfg =
    typeof host.speed === 'object' ? host.speed : {};
  const allowPause = cfg.allowPause !== false;
  const basePresets =
    Array.isArray(cfg.presets) && cfg.presets.length > 0
      ? cfg.presets
      : DEFAULT_SPEED_PRESETS;
  const defaultSpeed =
    typeof cfg.defaultSpeed === 'number' && Number.isFinite(cfg.defaultSpeed)
      ? cfg.defaultSpeed
      : 1;
  return {
    enabled: true,
    presets: basePresets,
    defaultSpeed,
    allowPause,
    respectReducedMotion: cfg.respectReducedMotion !== false,
  };
}

/** Computes the normalizedRatingStops value for the slider. */
export function getNormalizedRatingStops(host: SliderHost): WarSliderRatingStop[] {
  if (!host.rating) return [];
  if (Array.isArray(host.rating)) {
    return (host.rating as readonly WarSliderRatingStop[])
      .filter((s) => s && typeof s === 'object' && Number.isFinite(s.value))
      .map((s, idx) => ({
        value: Number(s.value),
        label: String(s.label ?? s.value),
        emoji: s.emoji ?? DEFAULT_RATING_EMOJI[idx],
      }));
  }
  const labels = [
    host.getMessage('sliderRatingVeryDissatisfied'),
    host.getMessage('sliderRatingDissatisfied'),
    host.getMessage('sliderRatingNeutral'),
    host.getMessage('sliderRatingSatisfied'),
    host.getMessage('sliderRatingVerySatisfied'),
  ];
  return labels.map((label, idx) => ({
    value: idx + 1,
    label,
    emoji: DEFAULT_RATING_EMOJI[idx],
  }));
}

/** Computes the isNeutralUntouched value for the slider. */
export function isNeutralUntouchedState(host: SliderHost): boolean {
  return (
    host.neutralStart &&
    !host.hasExplicitValue &&
    (host.value === null || host.value === undefined || host.value === '')
  );
}

/** Computes the effectivePreviewEffect value for the slider. */
export function getEffectivePreviewEffect(host: SliderHost): WarSliderPreviewEffect | null {
  if (!host.preview) return null;
  if (isPreviewEffectMode(host.preview)) {
    return { mode: host.preview };
  }
  if (
    typeof host.preview === 'object' &&
    !Array.isArray(host.preview) &&
    isPreviewEffectMode((host.preview as WarSliderPreviewEffect).mode)
  ) {
    return host.preview as WarSliderPreviewEffect;
  }
  return null;
}

/** Computes the normalizedBuffered value for the slider. */
export function getNormalizedBuffered(host: SliderHost): WarSliderBufferedRange[] {
  const { min, max } = getBounds(host);
  const source = host.buffered !== null ? host.buffered : host.mediaBuffered;
  return normalizeBufferedRanges(source, min, max);
}

/** Computes the normalizedChapters value for the slider. */
export function getNormalizedChapters(host: SliderHost): WarSliderChapter[] {
  const { min, max } = getBounds(host);
  return normalizeChapters(host.chapters, min, max);
}

/** Computes the isPendingState value for the slider. */
export function isPendingStatus(host: SliderHost): boolean {
  return host.pending || host.isInternalPending;
}

/** Computes the bounds value for the slider. */
export function getBounds(host: SliderHost) {
  if (
    getNormalizedStops(host).length === 0 &&
    getEffectiveType(host) === 'number'
  ) {
    const hasMin = host.min !== null && host.min !== undefined && host.min !== '';
    const hasMax = host.max !== null && host.max !== undefined && host.max !== '';
    if (
      host.seek &&
      host.boundMediaEl &&
      Number.isFinite(host.boundMediaEl.duration) &&
      host.boundMediaEl.duration > 0 &&
      !hasMax
    ) {
      const minVal = hasMin ? Number(host.min) : 0;
      const safeMin = Number.isFinite(minVal) ? minVal : 0;
      return {
        min: safeMin,
        max: Math.max(safeMin + 1, host.boundMediaEl.duration),
      };
    }
    if (!hasMin && !hasMax) {
      if (host.zoom) return { min: 25, max: 400 };
      if (host.rating) {
        const count = Array.isArray(host.rating) ? host.rating.length : 5;
        return { min: 1, max: Math.max(2, count) };
      }
      if (host.speed) {
        return {
          min: host.effectiveSpeedConfig.allowPause ? 0 : 0.25,
          max: 2,
        };
      }
    }
  }
  return resolveBounds(
    host.min,
    host.max,
    getEffectiveType(host),
    getNormalizedStops(host).length,
  );
}
