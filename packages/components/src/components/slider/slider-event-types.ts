import type { NormalizedSliderZone, WarSliderBufferedRange, WarSliderChapter, WarSliderPreset, WarSliderValidationResult } from './slider-model.js';
import type { WarSlider } from './war-slider.js';

export type WarSliderChangeSource = 'user' | 'programmatic' | 'reset' | 'sync';

export type WarSliderInteractionCause =
  | 'pointer'
  | 'track'
  | 'keyboard'
  | 'wheel'
  | 'button'
  | 'hold'
  | 'preset'
  | 'sync'
  | 'programmatic'
  | 'reset';

/** Detail of `war-slider-input-start`, `war-slider-input`, `war-slider-input-end`, and `war-slider-change` events. */
export interface WarSliderEventDetail {
  value: number | string | Date;
  rawValue: number;
  previousValue: number | string | Date;
  programmatic: boolean;
  source: WarSliderChangeSource;
  cause?: WarSliderInteractionCause;
}

/** Detail of `war-slider-hold-complete` and `war-slider-hold-cancel` events. */
export interface WarSliderHoldDetail {
  value: number | string | Date;
  rawValue: number;
  previousValue: number | string | Date;
  duration: number;
}

/** Current visual/pointer/keyboard interaction states exposed by `WarSlider.states`. */
export interface WarSliderInteractionStates {
  hover: boolean;
  pressed: boolean;
  focused: boolean;
  dragging: boolean;
}

/** Detail of the `war-slider-clamp` event when an out-of-range value is attempted. */
export interface WarSliderClampDetail {
  attemptedValue: number;
  clampedValue: number;
  min: number;
  max: number;
  bound: 'min' | 'max';
}

/** Detail of the `war-slider-sync-error` event when a linked input cannot be parsed. */
export interface WarSliderSyncErrorDetail {
  rawInput: string;
  message: string;
}

/** Detail of the `war-slider-zone-change` event when the thumb enters or leaves a zone. */
export interface WarSliderZoneChangeDetail {
  zone: NormalizedSliderZone | null;
  previousZone: NormalizedSliderZone | null;
  value: number | string | Date;
  rawValue: number;
}

/** Detail of the `war-slider-retry` event when the user retries a failed async save. */
export interface WarSliderRetryDetail {
  value: number | string | Date;
  rawValue: number;
}

/** Detail of `war-slider-popover-open`, `war-slider-popover-close`, and `war-slider-popover-apply` events. */
export interface WarSliderPopoverDetail {
  open: boolean;
  value: number | string | Date;
  rawValue: number;
}

/** Detail of `war-slider-focus` and `war-slider-blur` events. */
export interface WarSliderFocusDetail {
  value: number | string | Date;
  rawValue: number;
}

/** Detail of the `war-slider-invalid` event when validation fails. */
export interface WarSliderInvalidDetail {
  value: number | string | Date;
  rawValue: number;
  errors: readonly string[];
  message: string;
}

/** Detail of the `war-slider-preset-select` event when a quick preset is activated. */
export interface WarSliderPresetDetail {
  preset: WarSliderPreset;
  index: number;
  value: number | string | Date;
  rawValue: number;
}

/** Detail of the `war-slider-warning-confirm` event when the user confirms a soft-limit warning. */
export interface WarSliderWarningConfirmDetail {
  value: number | string | Date;
  rawValue: number;
  message: string;
}

/** Detail of the `war-slider-link-update` event when linked sliders rebalance to maintain a total. */
export interface WarSliderLinkUpdateDetail {
  link: string;
  total: number;
  values: readonly number[];
  constrained: boolean;
}

/** Detail of `war-slider-submit`, `war-slider-submit-success`, `war-slider-submit-error`, and `war-slider-submit-cancel` events. */
export interface WarSliderSubmitDetail {
  value: number | string | Date;
  rawValue: number;
  status: 'pending' | 'success' | 'error' | 'canceled';
  message?: string;
  error?: unknown;
}

/** Detail of the `war-slider-restore` event when a persisted value is restored from storage. */
export interface WarSliderRestoreDetail {
  key: string;
  value: number | string | Date;
  rawValue: number;
  savedAt: number;
}

/** Analytics-free local interaction hook payload emitted by `war-slider-interaction`. */
export interface WarSliderInteractionDetail {
  type:
    | 'drag'
    | 'keyboard'
    | 'wheel'
    | 'button'
    | 'track'
    | 'preset'
    | 'hold'
    | 'reset'
    | 'submit';
  value: number | string | Date;
  rawValue: number;
  previousValue: number | string | Date;
  delta: number;
  timestamp: number;
}

/** Sync or async custom validation function for `WarSlider.validators`. */
export type WarSliderValidator = (
  value: number | string | Date,
  rawValue: number,
  element: WarSlider,
) =>
  | boolean
  | string
  | WarSliderValidationResult
  | null
  | undefined
  | Promise<
      boolean | string | WarSliderValidationResult | null | undefined
    >;

/** Sync or async submit handler for `WarSlider.onSubmit`. */
export type WarSliderSubmitHandler = (
  value: number | string | Date,
  rawValue: number,
  element: WarSlider,
) => unknown;

/** Detail of `war-slider-mute-change` when audio mute state changes. */
export interface WarSliderMuteDetail {
  muted: boolean;
  volume: number;
  value: number | string | Date;
  rawValue: number;
}

/** Detail of `war-slider-seek` when a seek position is committed. */
export interface WarSliderSeekDetail {
  time: number;
  value: number | string | Date;
  rawValue: number;
  buffered: readonly WarSliderBufferedRange[];
  chapter: WarSliderChapter | null;
}

/** Detail of `war-slider-zoom-fit` and `war-slider-zoom-reset`. */
export interface WarSliderZoomDetail {
  action: 'fit' | 'reset';
  value: number | string | Date;
  rawValue: number;
}

/** Detail of `war-slider-stream-update` when a batched stream update applies. */
