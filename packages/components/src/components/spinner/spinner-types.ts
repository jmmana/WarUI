import type { WarSpinnerEscalationStep } from './spinner-control.js';
import { TYPES, DOT_MOTIONS, BAR_LAYOUTS, ARTWORK_MOTIONS, IMAGE_MOTIONS, LABEL_POSITIONS, LABEL_SIDES, VARIANTS, COLORS, SCRIMS, STROKE_CAPS, EASINGS, VERTICAL_ALIGNS, ALIGNS, OUTCOMES, TRANSITIONS } from './spinner-constants.js';

export type WarSpinnerType = (typeof TYPES)[number];

export type WarSpinnerDotMotion = (typeof DOT_MOTIONS)[number];

export type WarSpinnerBarLayout = (typeof BAR_LAYOUTS)[number];

export type WarSpinnerArtworkMotion = (typeof ARTWORK_MOTIONS)[number];

export type WarSpinnerImageMotion = (typeof IMAGE_MOTIONS)[number];

export type WarSpinnerLabelPosition =
  | (typeof LABEL_POSITIONS)[number]
  | (typeof LABEL_SIDES)[number];

export type WarSpinnerVariant = (typeof VARIANTS)[number];

export type WarSpinnerColor = (typeof COLORS)[number];

export type WarSpinnerScrim = (typeof SCRIMS)[number];

export type WarSpinnerStrokeCap = (typeof STROKE_CAPS)[number];

export type WarSpinnerEasing = (typeof EASINGS)[number];

export type WarSpinnerVerticalAlign = (typeof VERTICAL_ALIGNS)[number];

export type WarSpinnerAlign = (typeof ALIGNS)[number];

export type WarSpinnerDirection = 'cw' | 'ccw';

export type WarSpinnerOutcome = (typeof OUTCOMES)[number];

export type WarSpinnerTransition = (typeof TRANSITIONS)[number];

export type WarSpinnerButtonLabelMode =
  | 'keep'
  | 'hide'
  | 'replace'
  | (string & {});

export type LayerMode = 'fullscreen' | 'wrap' | 'overlay';

/** Detail of `war-cancel`. */
export interface WarSpinnerCancelDetail {
  /** Milliseconds the spinner has been visible. */
  elapsed: number;
}

/** Result of the last promise given to `trackPromise()`. */
export type WarSpinnerSettled<T = unknown> =
  | { status: 'fulfilled'; value: T }
  | { status: 'rejected'; reason: unknown };

/** Detail of `war-show`, `war-hide` and `war-timeout`. */
export interface WarSpinnerLifecycleDetail {
  /** Why it changed: `mount`, `property`, `api`, `service`, `track`, `outcome`, `dismiss`, `settled`, `tasks`, `timeout` or a custom reason. */
  reason: string;
  /** Milliseconds the spinner has been visible (0 when it shows). */
  elapsed: number;
}

export interface WarSpinnerEscalateDetail {
  step: WarSpinnerEscalationStep;
  index: number;
  elapsed: number;
  message: string | undefined;
}

export interface WarSpinnerStageChangeDetail {
  stage: string;
  index: number;
  previous: string | undefined;
  total: number;
  /** Names of stages passed over when moving forward by more than one. */
  skipped: string[];
}

export interface WarSpinnerRetryDetail {
  attempt: number;
  maxRetries: number;
}

/** Detail of `war-spinner-message-change`. */
export interface WarSpinnerMessageChangeDetail {
  message: string;
  index: number;
  previous: string | undefined;
  total: number;
}
