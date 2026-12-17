import type { WarSliderAnnounceLevel } from './slider-model.js';
import type { WarSliderLazyFeature, WarSliderLazyFeatureStatus } from './slider-reliability.js';

export interface WarSliderStreamDetail {
  value: number | string | Date;
  rawValue: number;
  batchedCount: number;
  droppedWhileDragging: number;
}

/** Detail of `war-slider-device-confirm` when a pending device update is confirmed. */
export interface WarSliderDeviceConfirmDetail {
  value: number | string | Date;
  rawValue: number;
  confirmedValue: number;
}

/** Detail of `war-slider-device-error` when a device update fails and reverts. */
export interface WarSliderDeviceErrorDetail {
  value: number | string | Date;
  rawValue: number;
  revertedTo: number;
  error: string;
}

/** Detail of `war-slider-schedule-start`, `war-slider-schedule-end`, and `war-slider-schedule-cancel`. */
export interface WarSliderScheduleDetail {
  active: boolean;
  value: number | string | Date;
  rawValue: number;
  returnTo: number | string | Date | null;
  remainingMs: number;
  label: string;
}

/** Detail of `war-slider-speed-change` when playback speed or pause state changes. */
export interface WarSliderSpeedDetail {
  speed: number;
  paused: boolean;
  label: string;
  reducedMotion: boolean;
}

/** Detail of `war-slider-hydrate` when an SSR slider hydrates on the client. */
export interface WarSliderHydrateDetail {
  value: number | string | Date;
  rawValue: number;
  min: number;
  max: number;
  matched: boolean;
}

/** Detail of `war-slider-announce` when a grouped polite announcement is emitted. */
export interface WarSliderAnnounceDetail {
  message: string;
  level: WarSliderAnnounceLevel;
  grouped: boolean;
  count: number;
}

/** Detail of `war-slider-change-summary` when a change summary is requested. */
export interface WarSliderChangeSummaryDetail {
  summary: string;
  delta: number;
  from: number | string | Date;
  to: number | string | Date;
  updates: number;
}

/** Detail of `war-slider-keymap-action` when a mapped key triggers a slider action. */
export interface WarSliderKeymapActionDetail {
  key: string;
  action: string;
}

/** Detail of `war-slider-locale-change` when resolved locale or direction changes at runtime. */
export interface WarSliderLocaleChangeDetail {
  locale: string;
  previousLocale: string;
  direction: 'ltr' | 'rtl';
  previousDirection: 'ltr' | 'rtl';
}

/** Detail of `war-slider-error` when an error boundary catches a renderer, adapter, formatter, or handler failure. */
export interface WarSliderErrorDetail {
  source: 'renderer' | 'adapter' | 'formatter' | 'handler';
  message: string;
  error: unknown;
  value: number | string | Date;
  rawValue: number;
  attempts: number;
  recoverable: boolean;
}

/** Detail of `war-slider-feature-load` and `war-slider-feature-error` when lazy feature modules load or fall back. */
export interface WarSliderFeatureDetail {
  feature: WarSliderLazyFeature;
  status: WarSliderLazyFeatureStatus;
  cached: boolean;
  error?: unknown;
}

/** Detail of `war-slider-pause-change` when incremental updates are paused or resumed. */
export interface WarSliderPauseDetail {
  paused: boolean;
  pendingCount: number;
}

/** Strongly typed event map for `<war-slider>` custom events. */
