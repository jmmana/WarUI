import type {
  CSSResultGroup,
  PropertyDeclaration,
  PropertyValues,
  TemplateResult,
} from 'lit';
import { adoptStyles, css, html, nothing, render } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { resolveDirection, resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { WarUITestMode, devWarn, isDevMode } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WAR_SIZES, clamp, enumOr } from '../../base/variants.js';
import {
  Announcer,
  DEFAULT_ANNOUNCE_INTERVAL_MS,
  attributeOnUnlessFalse,
  contrastRatio,
  formatValueText,
  milestoneFor,
  parseRoleMode,
  type WarSpinnerRoleMode,
} from './spinner-a11y.js';
import {
  createFormatter,
  hasOverride,
  interpolate,
  resolveStrings,
  type WarSpinnerI18n,
  type WarSpinnerStrings,
} from './spinner-i18n.js';
import { renderRing, ringStyles } from './ring.js';
import {
  DEFAULT_ORBIT_SPEEDS,
  boundedInt,
  formatValue,
  fractionOf,
  joinSyncGroup,
  leaveSyncGroup,
  ms,
  normalizeAngle,
  normalizeDirection,
  parseGradientStops,
  parseLength,
  parseMessages,
  parseNumberList,
  type SpinnerContext,
  type ValueFormatter,
} from './spinner-shared.js';
import { renderText, resolveFrames, textStyles } from './text.js';
import {
  DEFAULT_ESCALATION_STEPS,
  clearPersisted,
  defaultEtaEstimator,
  formatEta,
  normalizeStages,
  normalizeSteps,
  pushSample,
  readPersisted,
  stageText,
  summarizeTasks,
  taskSummaryText,
  writePersisted,
  type WarSpinnerEscalationStep,
  type WarSpinnerEtaEstimator,
  type WarSpinnerProgressSample,
  type WarSpinnerStage,
  type WarSpinnerTask,
  type WarSpinnerTaskSummary,
} from './spinner-control.js';
import {
  ANCHOR_PLACEMENTS,
  ButtonScope,
  HoldCounter,
  InertScope,
  ShowGate,
  computeAnchorPosition,
  isAnchorVisible,
  sanitizeMs,
  siblingsUpTo,
  type WarSpinnerHandle,
  type WarSpinnerPlacement,
} from './spinner-overlay.js';
import { warSpinnerService } from './spinner-service.js';
import {
  parseTheme,
  resolveScheme,
  watchTheme,
} from './spinner-theme.js';
import { spinnerProviderValues, watchSpinnerConfig } from './spinner-config.js';
import type { WarSpinnerEventMap } from './framework.js';
import { registerSpinnerTokens } from './spinner-tokens.js';
import {
  WAR_SPINNER_REFERENCE_STATES,
  auditSpinnerCsp,
  isSpinnerDevEnvironment,
  normalizeSpinnerMode,
  sanitizeSpinnerValue,
  validateSpinnerConfig,
  type WarSpinnerDiagnostics,
  type WarSpinnerDiagnosticsEventDetail,
  type WarSpinnerStallDetail,
  type WarSpinnerState,
} from './spinner-reliability.js';
import { defineFeatures } from '../../base/features.js';

registerSpinnerTokens();

const TYPES = ['ring', 'dots', 'bars', 'pulse', 'orbit', 'text'] as const;
const DOT_MOTIONS = ['bounce', 'pulse', 'orbit'] as const;
const BAR_LAYOUTS = ['linear', 'radial'] as const;
const ARTWORK_MOTIONS = ['rotate', 'pulse', 'bounce', 'none'] as const;
const IMAGE_MOTIONS = ['fade', 'scale', 'turn', 'none'] as const;
const LABEL_POSITIONS = ['center', 'outside'] as const;
const LABEL_SIDES = ['top', 'bottom', 'start', 'end'] as const;
const VARIANTS = [
  'primary',
  'neutral',
  'success',
  'warning',
  'danger',
  'inverse',
] as const;
const COLORS = [
  'primary',
  'neutral',
  'success',
  'warning',
  'danger',
  'current',
] as const;
const SCRIMS = ['dim', 'blur', 'clear'] as const;
const DEFAULT_STROKE_WIDTH = 8;
/** Largest stroke (viewBox units) of `xs` and `sm`, which keeps the centre of the ring open. */
const SMALL_STROKE_LIMIT = 40;
const STROKE_CAPS = ['round', 'square', 'flat'] as const;
const EASINGS = [
  'linear',
  'ease',
  'ease-in',
  'ease-out',
  'ease-in-out',
  'steps',
] as const;
const VERTICAL_ALIGNS = [
  'baseline',
  'middle',
  'text-top',
  'text-bottom',
  'top',
  'bottom',
] as const;
const ALIGNS = ['center', 'start', 'end', 'top', 'bottom'] as const;
const OUTCOMES = ['success', 'error'] as const;
const TRANSITIONS = ['fade', 'scale', 'none'] as const;
const DEFAULT_ENTER_MS = 200;
const DEFAULT_LEAVE_MS = 150;
const DEFAULT_BACKDROP_OPACITY = 0.7;
const DEFAULT_OUTCOME_MS = 1500;
const DEFAULT_SLOW_AFTER_MS = 5000;
const DEFAULT_TRANSITION_MS = 300;
const DEFAULT_DURATION_MS = 1000;
const DEFAULT_MESSAGE_INTERVAL_MS = 4000;
const MIN_MESSAGE_INTERVAL_MS = 1000;
const STEP_COUNT = 12;
let nextGradientId = 1;
let nextAnchorId = 1;
function supportsColor(value: string): boolean {
  const css = (globalThis as { CSS?: { supports?: (p: string, v: string) => boolean } }).CSS;
  return css?.supports?.('color', value) ?? true;
}
const attributeUnlessFalse = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: unknown) => (value ? '' : 'false'),
};

export type { WarSpinnerI18n, WarSpinnerStrings } from './spinner-i18n.js';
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
export type { WarSpinnerTheme } from './spinner-theme.js';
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
export type { WarSpinnerHandle, WarSpinnerPlacement } from './spinner-overlay.js';

type LayerMode = 'fullscreen' | 'wrap' | 'overlay';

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

/**
 * Busy indicator and progress ring with several swappable animation types.
 * @tag war-spinner
 * @attr {WarSpinnerType} type - `ring | dots | bars | pulse | orbit | text`; invalid values fall back to `ring`.
 * @attr {string} size - `xs | sm | md | lg | xl` presets (diameter, stroke and label scale together), or any CSS length such as `24`, `1.5em` or `50%`; anything else falls back to `md`. Percentages follow the parent width and keep the shape square.
 * @attr {WarSpinnerVariant} variant - `primary | neutral | success | warning | danger | inverse`; colour and track follow the theme, unknown values fall back to `primary`. Never carries meaning on its own.
 * @attr {WarSpinnerColor} color - Semantic tone: `primary | neutral | success | warning | danger | current`. Wins over `variant`; `current` follows the text colour of the parent, so a spinner in a button matches the button label. Unknown values are ignored. Never carries meaning on its own.
 * @attr {WarSpinnerTheme} theme - `auto | light | dark` (default `auto`). `auto` follows an ancestor `data-war-theme`, `data-theme` or `.dark` / `.light` class (also when it changes later) and then `prefers-color-scheme`; `light` and `dark` force one scheme for this instance.
 * @attr {string} label-placement - `bottom | end | top | start` side of the visible label, mirrored in `dir="rtl"`. Wins over a side given by `label-position`; an empty label leaves no label and no gap.
 * @attr {string} locale - BCP 47 tag for the built-in strings and number formats (`es`, `ar-SA-u-nu-arab`). Order: `locale`, `i18n.locale`, `WarUIConfig.locale`, the nearest `lang` ancestor, `en`. Regional tags use their base dictionary (`es-MX` uses `es`); unknown tags fall back to the next source. Changes of `lang` and `dir` on the page are observed while mounted and never reset `value` or `spinning`.
 * @attr {string} dir - Native `ltr | rtl | auto`. `auto` takes the direction of the locale script; `start` and `end` label placements mirror in `rtl` with logical CSS only.
 * @prop {WarSpinnerI18n} i18n - Partial override of the built-in strings (`loadingLabel`, `progressLabel`, `progressValueText` with `{value}`, `completedLabel`, `cancelLabel`, `countOfTotal`, `stepOfTotal` with `{current}` and `{total}`, `slowHint`, `progressRoleDescription`, `statusRoleDescription`). Keys that are left out keep their built-in text. A `label`, `cancel-label` or `completion-text` that still has its English default is localized.
 * @attr {string} numbering-system - Numeral script of the readouts (`latn`, `arab`, `arabext`, `deva`, `thai`); `-u-nu-` locale extensions also work. An unsupported value falls back to `latn`. `aria-valuenow` always stays a Latin number.
 * @prop {Intl.NumberFormatOptions} formatOptions - Options given to `Intl.NumberFormat(locale, formatOptions)` for readouts (compact notation, fraction digits, `useGrouping`). Invalid values are ignored. Plain numbers keep up to two decimals and no grouping by default.
 * @attr {boolean} isolate-bidi - Wraps the visible label in `<bdi>` so Latin tokens and punctuation inside right-to-left text keep their order (default true); `isolate-bidi="false"` turns it off.
 * @attr {number} current-step - Current step, with `total-steps`. Without a non-zero `value` the progress is `Math.round(current-step / total-steps * 100)`, never NaN; the readout is `Step 3 of 8` in the active locale.
 * @attr {number} total-steps - Number of steps. Zero or negative gives 0 percent; a larger `current-step` counts as complete.
 * @attr {number} show-elapsed-after-ms - Milliseconds of continuous `spinning` after which a polite `aria-live` hint appears; the timer is cleared when spinning stops or the element is removed.
 * @attr {string} slow-hint-label - Text of that hint (default: the localized `slowHint`).
 * @attr {boolean} localize-role - Also sets `aria-roledescription` from `i18n` (`progressRoleDescription` / `statusRoleDescription`) for the built-in language. It is always set when `i18n` supplies one; `role="none"` removes it.
 * @attr {string} scrim - `dim | blur | clear` treatment of the overlay backdrop (default `dim`). `blur` becomes a plain dimmed surface under `prefers-reduced-transparency` and `forced-colors`; `clear` removes the backdrop and shows only the centred spinner.
 * @attr {boolean} show-card - Wraps the spinner and label of `overlay` and `fullscreen` in an elevated card (`--war-spinner-card-radius`, `--war-spinner-card-padding`).
 * @attr {string} print-mode - `hide | as-is` (default `hide`): spinners and overlays are not printed. The space of an inline spinner is kept, so printed content does not shift.
 * @attr {boolean} spin-custom-slot - Motion of a `slot="indicator"` graphic: `true` rotates it, `false` pulses it gently. Without it `artwork-motion` applies. Reduced motion stops both.
 * @attr {number} stroke-width - Ring stroke as a percentage of the size, 0 to 50 (default 8, or `--war-spinner-stroke-width`); thick strokes shrink the ring so they stay inside the box. `xs` and `sm` never exceed 40 so the centre stays open.
 * @attr {string} stroke-cap - `round | square | flat` ends of the ring arc (default `round`).
 * @attr {boolean} track - Draws the faint ring track (default true); `track="false"` hides it.
 * @attr {string} track-color - Any CSS colour for the track; follows the variant by default.
 * @attr {number} track-opacity - Track opacity, 0 to 1 (default 1).
 * @attr {boolean} gradient - Paints the ring arc with a multi-colour gradient instead of a solid colour.
 * @attr {string} gradient-stops - Comma or pipe separated CSS colours for the gradient stops (also accepts an array property).
 * @attr {number} gradient-angle - Rotation angle of the gradient in degrees (default 0).
 * @attr {number} duration - Milliseconds of one cycle, 16 to 600000 (default 1000); invalid or non-positive values use the default.
 * @attr {WarSpinnerEasing} easing - `linear | ease | ease-in | ease-out | ease-in-out | steps` for the turning ring and artwork.
 * @attr {number} speed - Pace multiplier, 0.1 to 10 (default 1); `2` turns twice as fast (the duration is divided). Reduced motion overrides it.
 * @attr {WarSpinnerDirection} direction - `cw | ccw` (`clockwise | counter-clockwise`) rotation direction (default `cw`); no semantic meaning (JS property `spinDirection`).
 * @attr {number} phase - Starting rotation offset in degrees (default 0).
 * @attr {string} sync-group - Shared clock name so spinners in the same group turn in unison even when mounted late.
 * @attr {string} messages - Pipe-separated or JSON array list of rotating tips shown under the spinner (also accepts an array property).
 * @attr {number} message-interval - Milliseconds between rotating tips, 1000 to 600000 (default 4000).
 * @attr {string} label - Text alternative announced to assistive technology (default `Loading`). Shown as visible text when `label-position` is a side.
 * @attr {string} label-gap - Space between the drawing and the visible label, a CSS length or a number of pixels.
 * @attr {boolean} inline - Sits in a line of text: 1em tall (unless a size preset is set), aligned to the baseline and never taller than the line.
 * @attr {WarSpinnerVerticalAlign} vertical-align - `baseline | middle | text-top | text-bottom | top | bottom` for `inline` (default `baseline`).
 * @attr {WarSpinnerAlign} align - `center | start | end | top | bottom` places the spinner inside its parent without wrapper markup; implies `fill`.
 * @attr {boolean} fill - Fills the parent's free space (flex, grid or block) and centres the spinner unless `align` says otherwise.
 * @attr {boolean} spinning - Runs the animation (default true); `spinning="false"` pauses it in place.
 * @attr {number} arc-length - Ring arc in degrees, 0 to 360 (default 90).
 * @attr {boolean} breathe - The ring arc grows and shrinks while it turns.
 * @attr {number} dot-count - Dots, 3 to 12 (default 3).
 * @attr {WarSpinnerDotMotion} dot-motion - `bounce | pulse | orbit`.
 * @attr {number} bar-count - Bars, 1 to 12 (default 5).
 * @attr {number} bar-width - Bar thickness as a percentage of the size, 2 to 30 (default 12).
 * @attr {number} phase-delay - Milliseconds of phase between neighbouring bars, 0 to 1000 (default 120).
 * @attr {WarSpinnerBarLayout} bar-layout - `linear | radial`.
 * @attr {number} ripple-count - Ripples, 1 to 5 (default 2).
 * @attr {number} interval - Milliseconds between ripples, 100 to 10000 (default 800).
 * @attr {number} orbits - Orbits, 1 to 3 (default 2).
 * @attr {string} orbit-speeds - Comma separated signed turns per second, one per orbit; negative reverses, 0 stops.
 * @attr {boolean} determinate - Draws a progress ring from `value`, `min` and `max` and exposes `role="progressbar"`.
 * @attr {number} value - Current progress; clamped to the range, invalid values count as `min`.
 * @attr {number} min - Range start (default 0).
 * @attr {number} max - Range end (default 100).
 * @attr {number} transition-duration - Milliseconds of the settle and fill transitions, 0 to 10000 (default 300).
 * @attr {boolean} show-value - Prints the progress label.
 * @attr {string} value-format - `percent` (default), `value` or a template using `{value}`, `{percent}`, `{min}`, `{max}`.
 * @attr {WarSpinnerLabelPosition} label-position - `center | outside` place the progress value; `top | bottom | start | end` show the `label` text on that side of the spinner.
 * @attr {number} segments - Splits the ring into 1 to 24 segments (0 disables).
 * @attr {number} active-segments - Lit segments, clamped to the segment count.
 * @attr {number} segment-gap - Gap between segments in degrees, 0 to 30 (default 8).
 * @attr {WarSpinnerArtworkMotion} artwork-motion - `rotate | pulse | bounce | none` for slotted artwork.
 * @attr {string} src - Image or logo shown instead of the drawn type; a failed load falls back to the ring.
 * @attr {WarSpinnerImageMotion} image-motion - `fade | scale | turn | none`.
 * @attr {boolean} reveal-progress - Reveals the image from the bottom in proportion to `value`.
 * @attr {number} frame-interval - Milliseconds per text frame, 16 to 5000 (default 80).
 * @attr {string} frames - Text frames: a set name (`braille | line | arc | bounce`) or a `|` separated list. Also accepts an array property.
 * @attr {boolean} active - Visible and busy (default true); `active="false"` hides the spinner and clears the busy state. `show()` and `hide()` mirror it.
 * @attr {string} name - Registers the spinner with `warSpinnerService` under this name.
 * @attr {number} timeout - Milliseconds of visibility after which `war-timeout` fires once (0 disables).
 * @attr {boolean} paused - Freezes the motion in place while the spinner stays visible; the label says it is paused.
 * @attr {string} paused-text - Text added to the label while paused (default `paused`).
 * @attr {string} outcome - `success | error` shows a check or a cross; `showOutcome()` also hides the spinner after `outcome-duration`.
 * @attr {number} outcome-duration - Milliseconds the outcome stays (default 1500, 0 keeps it until dismissed).
 * @attr {boolean} track-outcome - `trackPromise()` ends with a success or error outcome instead of hiding.
 * @attr {string} success-message - Text of the success outcome (default `Done`).
 * @attr {string} error-message - Text of the error outcome (default `Failed`).
 * @attr {boolean} escalation - Changes the message after the `escalationSteps` thresholds (default steps at 10 s and 30 s).
 * @attr {boolean} retryable - Offers a retry button after an error outcome.
 * @attr {number} max-retries - Maximum retries; no limit when absent.
 * @attr {string} retry-label - Text of the retry button (default `Retry`).
 * @attr {string} current-stage - Name of the current stage in `stages`.
 * @attr {string} eta-format - Shows the estimated time left with this template (`{time}`, `{seconds}`), for example `about {time} left`.
 * @attr {number} slow-after - Milliseconds after which a running task counts as slow (default 5000).
 * @attr {boolean} persist - Stores the active state under `persist-key` so another spinner with the same key continues it.
 * @attr {string} persist-key - Key of the stored state.
 * @attr {boolean} loading - Overlay and wrapper flag: covers the content with the backdrop and spinner while true. Wrapper mode (child content inside the element), `overlay` and `fullscreen` use it instead of `active`.
 * @attr {boolean} overlay - Covers its container (the parent, or `target`) with a translucent layer and a centred spinner. The container's content does not move and its rounded corners are respected; a static container becomes `position: relative` while covered. The covered region is marked `aria-busy`.
 * @attr {string} target - CSS selector (or an element through the property) of the container to cover with `overlay`; defaults to the parent. A target that is not the parent is tracked on scroll and resize.
 * @attr {boolean} fullscreen - Covers the whole viewport above other layers until `loading` ends; `document.body` is marked busy.
 * @attr {number} z-index - Stacking order of the layer (default 1 for `overlay`, 1000 for `fullscreen`).
 * @attr {string} backdrop-color - Any CSS colour for the layer behind the spinner; follows the theme surface by default.
 * @attr {number} backdrop-opacity - Backdrop opacity, 0 to 1 (default 0.7); independent from the blur. 0 keeps the layer invisible but blocking.
 * @attr {number} backdrop-blur - Backdrop blur in pixels, 0 to 40 (default 0, off); ignored where `backdrop-filter` is unsupported.
 * @attr {boolean} block-interaction - Makes the covered content `inert` (pointer, keyboard and screen reader virtual cursor) while the layer is visible (default true); focus returns to the element that had it afterwards. `block-interaction="false"` lets events through.
 * @attr {number} delay - Milliseconds to wait before showing; work that ends sooner never shows (or announces) the spinner. 0, negative and invalid values show immediately.
 * @attr {number} min-duration - Milliseconds the spinner stays once shown; an earlier hide request is queued until then.
 * @attr {WarSpinnerTransition} transition - `fade | scale | none` effect of the overlay layer (default `fade`); reduced motion removes it.
 * @attr {number} enter-duration - Milliseconds of the enter effect, 0 to 10000 (default 200).
 * @attr {number} leave-duration - Milliseconds of the leave effect, 0 to 10000 (default 150). The busy state does not wait for it.
 * @attr {string} role - `auto | progressbar | status | none` (default `auto`): `auto` exposes `progressbar` with `aria-valuenow` when `determinate` and `status` otherwise. An indeterminate `progressbar` never reports `aria-valuenow`, so it is not read as 0%. The attribute on the host is rewritten with the resolved role.
 * @attr {string} value-text-template - Text for `aria-valuetext`: a template using `{value}`, `{percent}`, `{min}`, `{max}` or a literal such as `Uploading 3 of 10 files`. Indeterminate spinners only get an `aria-valuetext` when this is set.
 * @attr {boolean} decorative - Marks the spinner `aria-hidden="true"` with no role or name, for use inside a button or pill that already says it is busy. The animation and reduced-motion handling stay (default false).
 * @attr {boolean} respect-reduced-motion - Stops the animation under `prefers-reduced-motion: reduce` and follows changes while mounted (default true); `respect-reduced-motion="false"` keeps the animation.
 * @attr {boolean} announce - Speaks a start text, the 25/50/75% milestones and `completion-text` through a polite live region (default false). Never speaks for `size="xs"` or `decorative`.
 * @attr {number} announce-interval-ms - Minimum milliseconds between two spoken updates (default 2500); the latest pending text is spoken when the interval ends.
 * @attr {string} completion-text - Text spoken once when progress reaches the maximum or the spinner stops (default `Complete`).
 * @attr {boolean} cancelable - Shows a cancel button that raises `war-cancel`; `Escape` does the same while it is visible, and focus returns to the element that had it before the spinner showed. `cancelable="false"` is the default.
 * @attr {number} cancel-delay - Milliseconds after the spinner shows before the cancel button appears (default 0).
 * @attr {string} cancel-label - Text of the cancel button (default `Cancel`).
 * @attr {boolean} button-mode - Small inline spinner for buttons: preserves width, marks the button `aria-busy` and `aria-disabled` so focus stays on it, and ignores repeated clicks while loading.
 * @attr {WarSpinnerButtonLabelMode} label-while-loading - Button label behaviour while loading: `keep` (default), `hide`, `replace`, or custom replacement text.
 * @attr {boolean} preserve-width - Keeps the button's width while loading in `button-mode` (default true); `preserve-width="false"` turns it off.
 * @attr {string} anchor - CSS selector (or Element property) to attach the spinner to anywhere on the page; follows scroll and resize and hides when the anchor is removed or hidden.
 * @attr {WarSpinnerPlacement} placement - `center | top | bottom | start | end | top-start | top-end | bottom-start | bottom-end` position relative to `anchor` (default `center`).
 * @attr {boolean} portal - Renders the spinner in a portal layer on `document.body` outside clipped or transformed ancestors.
 * @fires war-cancel - The cancel button was pressed (once per time the spinner is shown); detail `{ elapsed }`. Nothing is cancelled by the spinner itself.
 * @fires war-countchange - The number of holds from `acquire()` changed; detail `{ count }`.
 * @fires war-show - The spinner became visible; detail `{ reason, elapsed }`.
 * @fires war-hide - The spinner was hidden; detail `{ reason, elapsed }` with the time it was visible.
 * @fires war-timeout - Visible longer than `timeout`; detail `{ reason, elapsed }`.
 * @fires war-modechange - `determinate` changed; detail `{ determinate }`.
 * @fires war-settle - A tracked promise settled; detail `{ result, pending }`.
 * @fires war-escalate - An escalation step was reached; detail `{ step, index, elapsed, message }`.
 * @fires war-stagechange - `currentStage` moved to a known stage; detail `{ stage, index, previous, total, skipped }`.
 * @fires war-retry - Retry was requested (cancelable); detail `{ attempt, maxRetries }`.
 * @fires war-taskchange - A task was added, finished or became slow; detail is the task summary.
 * @fires war-restore - State was restored from `persist-key`; detail `{ active, elapsed }`.
 * @attr {string} mode - Display mode: `inline | overlay | fullscreen` (default `inline`). Invalid values fall back to `inline`.
 * @attr {boolean} auto-position-parent - Automatically sets `position: relative` on a static parent container while `mode="overlay"` is active and restores it on teardown (default true).
 * @attr {boolean} smooth-progress - Smoothly interpolates discrete determinate `value` updates (default true); `smooth-progress="false"`, `prefers-reduced-motion: reduce` and `WarUITestMode.instantTransitions` snap instantaneously (`0ms`).
 * @attr {number} stall-timeout-ms - Optional watchdog timeout in milliseconds; emits `war-spinner-stall` once if `spinning` stays active without progress advancement.
 * @fires war-spinner-message-change - The rotating tip changed; detail `{ message, index, previous, total }`.
 * @fires war-spinner-stall - Spinning remained active past `stall-timeout-ms` without progress advancement; detail `{ elapsedMs, value }`.
 * @fires war-spinner-diagnostics - Emitted when `WarSpinner.diagnosticsEnabled` is true and a configuration diagnostic is detected; detail `{ code, message, warnings }`.
 * @slot artwork - Custom element or SVG used as the moving part.
 * @slot indicator - Same as `artwork`: a brand mark or custom SVG, clamped to `--war-spinner-size`. A decorative `<svg>` without a name is marked `aria-hidden="true"`.
 * @slot label - Custom visible label content (falls back to `label`).
 * @slot - Wrapper mode: content that is covered while `loading`. Its layout is not changed; the element is the only box added.
 * @csspart overlay - The layer of `overlay`, `fullscreen` and wrapper mode.
 * @csspart backdrop - The translucent backdrop inside the layer.
 * @csspart panel - Holds the spinner and the cancel button inside the layer.
 * @csspart cancel - The cancel button.
 * @csspart cancel-button - The cancel button (also exposed as `cancel`).
 * @csspart indicator - The drawn indicator of every type (also exposed under its own name such as `ring` or `dots`).
 * @csspart progress-arc - The moving or filled arc of the ring.
 * @csspart card - The card of `show-card`.
 * @csspart base - Wrapper around the drawing and the label.
 * @csspart value - Progress label.
 * @csspart label - Status text; visually hidden unless `label-position` is a side.
 * @csspart track - Ring track circle.
 * @csspart tip - Rotating tip message rendered below the spinner.
 * @cssprop --war-spinner-size - Width and height of the drawing (any length, including `1em`).
 * @cssprop --war-spinner-color - Colour of the moving part.
 * @cssprop --war-spinner-track - Colour of the ring track.
 * @cssprop --war-spinner-track-color - Same as `--war-spinner-track`.
 * @cssprop --war-spinner-duration - Duration of one cycle (default 1s).
 * @cssprop --war-spinner-speed - Typed duration of one cycle; an invalid value computes to 1s.
 * @cssprop --war-spinner-stroke-width - Ring stroke in viewBox units, a percentage of the size (default 8).
 * @cssprop --war-spinner-gap - Space between the drawing and the label.
 * @cssprop --war-spinner-label-size - Font size of the visible label.
 * @cssprop --war-spinner-label-color - Colour of the visible label.
 * @cssprop --war-spinner-label-font - Font family of the label (default `--war-font-sans`).
 * @cssprop --war-spinner-backdrop-bg - Complete background of the overlay backdrop.
 * @cssprop --war-spinner-backdrop-blur - Blur radius of `scrim="blur"` (default 8px).
 * @cssprop --war-spinner-card-radius - Corner radius of the card.
 * @cssprop --war-spinner-card-padding - Padding of the card.
 */
export class WarSpinner extends WarElement {
  static override properties = {
    type: { reflect: true },
    size: { reflect: true },
    variant: { reflect: true },
    color: { reflect: true },
    theme: {},
    labelPlacement: { attribute: 'label-placement' },
    scrim: { reflect: true },
    showCard: { type: Boolean, attribute: 'show-card' },
    printMode: { attribute: 'print-mode', reflect: true },
    spinCustomSlot: {
      attribute: 'spin-custom-slot',
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },
    strokeWidth: { type: Number, attribute: 'stroke-width' },
    strokeCap: { attribute: 'stroke-cap' },
    track: { converter: attributeUnlessFalse },
    trackColor: { attribute: 'track-color' },
    trackOpacity: { type: Number, attribute: 'track-opacity' },
    gradient: { type: Boolean, reflect: true },
    gradientStops: { attribute: 'gradient-stops' },
    gradientAngle: { type: Number, attribute: 'gradient-angle' },
    duration: { type: Number },
    easing: {},
    speed: { type: Number },
    spinDirection: { attribute: 'direction' },
    phase: { type: Number },
    syncGroup: { attribute: 'sync-group' },
    messages: {},
    messageInterval: { type: Number, attribute: 'message-interval' },
    labelGap: { attribute: 'label-gap' },
    inline: { type: Boolean, reflect: true },
    verticalAlign: { attribute: 'vertical-align' },
    align: { reflect: true },
    fill: { type: Boolean, reflect: true },
    label: {},
    spinning: {
      reflect: true,
      converter: attributeUnlessFalse,
    },
    arcLength: { type: Number, attribute: 'arc-length' },
    breathe: { type: Boolean, reflect: true },
    dotCount: { type: Number, attribute: 'dot-count' },
    dotMotion: { attribute: 'dot-motion' },
    barCount: { type: Number, attribute: 'bar-count' },
    barWidth: { type: Number, attribute: 'bar-width' },
    phaseDelay: { type: Number, attribute: 'phase-delay' },
    barLayout: { attribute: 'bar-layout' },
    rippleCount: { type: Number, attribute: 'ripple-count' },
    interval: { type: Number },
    orbits: { type: Number },
    orbitSpeeds: { attribute: 'orbit-speeds' },
    determinate: { type: Boolean, reflect: true },
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    transitionDuration: { type: Number, attribute: 'transition-duration' },
    showValue: { type: Boolean, attribute: 'show-value' },
    valueFormat: { attribute: 'value-format' },
    labelPosition: { attribute: 'label-position' },
    segments: { type: Number },
    activeSegments: { type: Number, attribute: 'active-segments' },
    segmentGap: { type: Number, attribute: 'segment-gap' },
    artworkMotion: { attribute: 'artwork-motion' },
    src: {},
    imageMotion: { attribute: 'image-motion' },
    revealProgress: { type: Boolean, attribute: 'reveal-progress' },
    frameInterval: { type: Number, attribute: 'frame-interval' },
    frames: {},
    active: { reflect: true, converter: attributeUnlessFalse },
    name: { reflect: true },
    timeout: { type: Number },
    paused: { type: Boolean, reflect: true },
    pausedText: { attribute: 'paused-text' },
    outcome: { reflect: true },
    outcomeDuration: { type: Number, attribute: 'outcome-duration' },
    trackOutcome: { type: Boolean, attribute: 'track-outcome' },
    successMessage: { attribute: 'success-message' },
    errorMessage: { attribute: 'error-message' },
    escalation: { type: Boolean },
    escalationSteps: { attribute: false },
    retryable: { type: Boolean },
    maxRetries: { type: Number, attribute: 'max-retries' },
    retryLabel: { attribute: 'retry-label' },
    stages: { attribute: false },
    currentStage: { attribute: 'current-stage' },
    etaFormat: { attribute: 'eta-format' },
    etaEstimator: { attribute: false },
    slowAfter: { type: Number, attribute: 'slow-after' },
    persist: { type: Boolean },
    persistKey: { attribute: 'persist-key' },
    loading: { type: Boolean, reflect: true },
    mode: { reflect: true },
    autoPositionParent: {
      attribute: 'auto-position-parent',
      converter: attributeUnlessFalse,
    },
    smoothProgress: {
      attribute: 'smooth-progress',
      converter: attributeUnlessFalse,
    },
    stallTimeoutMs: { type: Number, attribute: 'stall-timeout-ms' },
    overlay: { type: Boolean, reflect: true },
    target: {},
    fullscreen: { type: Boolean, reflect: true },
    zIndex: { type: Number, attribute: 'z-index' },
    backdropColor: { attribute: 'backdrop-color' },
    backdropOpacity: { type: Number, attribute: 'backdrop-opacity' },
    backdropBlur: { type: Number, attribute: 'backdrop-blur' },
    blockInteraction: {
      attribute: 'block-interaction',
      converter: attributeUnlessFalse,
    },
    delay: { type: Number },
    minDuration: { type: Number, attribute: 'min-duration' },
    transition: {},
    enterDuration: { type: Number, attribute: 'enter-duration' },
    leaveDuration: { type: Number, attribute: 'leave-duration' },
    buttonMode: { type: Boolean, attribute: 'button-mode', reflect: true },
    labelWhileLoading: { attribute: 'label-while-loading' },
    preserveWidth: { attribute: 'preserve-width', converter: attributeUnlessFalse },
    anchor: {},
    placement: { reflect: true },
    portal: { type: Boolean, reflect: true },
    cancelable: { converter: attributeOnUnlessFalse },
    roleMode: {
      attribute: 'role',
      converter: { fromAttribute: parseRoleMode },
    },
    ariaLabelledby: { attribute: 'aria-labelledby' },
    valueTextTemplate: { attribute: 'value-text-template' },
    decorative: { converter: attributeOnUnlessFalse },
    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      converter: attributeUnlessFalse,
    },
    announce: { converter: attributeOnUnlessFalse },
    announceIntervalMs: { type: Number, attribute: 'announce-interval-ms' },
    completionText: { attribute: 'completion-text' },
    announcement: { state: true },
    motionReduced: { state: true },
    cancelDelay: { type: Number, attribute: 'cancel-delay' },
    cancelLabel: { attribute: 'cancel-label' },
    locale: {},
    i18n: { attribute: false },
    numberingSystem: { attribute: 'numbering-system' },
    formatOptions: { attribute: false },
    isolateBidi: { attribute: 'isolate-bidi', converter: attributeUnlessFalse },
    currentStep: { type: Number, attribute: 'current-step' },
    totalSteps: { type: Number, attribute: 'total-steps' },
    showElapsedAfterMs: { type: Number, attribute: 'show-elapsed-after-ms' },
    slowHintLabel: { attribute: 'slow-hint-label' },
    localizeRole: { attribute: 'localize-role', converter: attributeOnUnlessFalse },
    localeStamp: { state: true },
    slowHintShown: { state: true },
    presented: { state: true },
    holdCount: { state: true },
    cancelReady: { state: true },
    cancelSent: { state: true },
    outcomeStamp: { state: true },
    outcomeMessage: { state: true },
    escalationIndex: { state: true },
    restored: { state: true },
    revision: { state: true },
    frame: { state: true },
    imageFailed: { state: true },
    artworkVersion: { state: true },
    messageIndex: { state: true },
  };

  /** Loaded when one of their properties is set; `spinner/full` loads all. */
  static override features = defineFeatures({
    drawings: {
      props: {
        type: 'ring',
        dotCount: 3,
        dotMotion: 'bounce',
        barCount: 5,
        barWidth: 12,
        phaseDelay: 120,
        barLayout: 'linear',
        rippleCount: 2,
        orbits: 2,
        orbitSpeeds: undefined,
        src: undefined,
        imageMotion: 'fade',
        revealProgress: false,
        frames: undefined,
        frameInterval: 80,
      },
      load: () => import('./features/drawings.js'),
    },
  });

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      @media (prefers-reduced-motion: reduce) {
        :host(:not([data-keep-motion])) *,
        :host(:not([data-keep-motion])) *::before,
        :host(:not([data-keep-motion])) *::after {
          animation: none !important;
          transition: none !important;
        }
      }
      :host([data-reduced-motion]:not([data-keep-motion])) .ring.turning,
      :host([data-reduced-motion]:not([data-keep-motion])) .arc.breathe,
      :host([data-reduced-motion]:not([data-keep-motion])) .dots i,
      :host([data-reduced-motion]:not([data-keep-motion])) .bars i,
      :host([data-reduced-motion]:not([data-keep-motion])) .pulse .ripple,
      :host([data-reduced-motion]:not([data-keep-motion])) .orbits .orbit,
      :host([data-reduced-motion]:not([data-keep-motion])) .artwork,
      :host([data-reduced-motion]:not([data-keep-motion])) .layer,
      :host([data-reduced-motion]:not([data-keep-motion])) .panel {
        animation: none !important;
        transition: none !important;
      }
      :host([data-instant-transitions]) *,
      :host([data-instant-transitions]) *::before,
      :host([data-instant-transitions]) *::after {
        transition-duration: 0ms !important;
      }
      :host([data-war-spinning='false']) .ring.turning,
      :host([data-war-spinning='false']) .dots i,
      :host([data-war-spinning='false']) .bars i,
      :host([data-war-spinning='false']) .pulse .ripple,
      :host([data-war-spinning='false']) .orbits .orbit,
      :host([data-war-spinning='false']) .artwork {
        animation-name: none;
        animation-play-state: paused;
      }
      :host([data-war-spinning='false']) .ring .arc.breathe,
      :host([data-page-hidden]) .ring.turning,
      :host([data-page-hidden]) .ring .arc.breathe,
      :host([data-page-hidden]) .dots i,
      :host([data-page-hidden]) .bars i,
      :host([data-page-hidden]) .pulse .ripple,
      :host([data-page-hidden]) .orbits .orbit,
      :host([data-page-hidden]) .artwork {
        animation-play-state: paused;
      }
    `,
    css`
      :host {
        position: relative;
        display: inline-flex;
        align-items: center;
        vertical-align: middle;
        max-inline-size: 100%;
        box-sizing: border-box;
        color: var(
          --war-spinner-color,
          var(--war-spinner-variant-color, var(--war-color-primary))
        );
        --war-spinner-size: 2rem;
        --war-spinner-duration: var(--war-spinner-speed, 1s);
      }
      :host([data-resolved-theme='light']) {
        color-scheme: light;
      }
      :host([data-resolved-theme='dark']) {
        color-scheme: dark;
      }
      @media print {
        :host(:not([print-mode='as-is'])) .unit,
        :host(:not([print-mode='as-is'])) .layer {
          visibility: hidden !important;
        }
      }
      :host([variant='neutral']) {
        --war-spinner-variant-color: var(--war-color-on-surface);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-on-surface) 18%,
          transparent
        );
      }
      :host([variant='success']) {
        --war-spinner-variant-color: var(--war-color-success);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-success) 22%,
          transparent
        );
      }
      :host([variant='warning']) {
        --war-spinner-variant-color: var(--war-color-warning);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-warning) 22%,
          transparent
        );
      }
      :host([variant='danger']) {
        --war-spinner-variant-color: var(--war-color-danger);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-danger) 22%,
          transparent
        );
      }
      :host([variant='inverse']) {
        --war-spinner-variant-color: var(--war-color-surface);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-surface) 30%,
          transparent
        );
      }
      :host([color='primary']) {
        --war-spinner-variant-color: var(--war-color-primary);
        --war-spinner-variant-track: var(--war-color-border-subtle);
      }
      :host([color='neutral']) {
        --war-spinner-variant-color: var(--war-color-on-surface);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-on-surface) 18%,
          transparent
        );
      }
      :host([color='success']) {
        --war-spinner-variant-color: var(--war-color-success);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-success) 22%,
          transparent
        );
      }
      :host([color='warning']) {
        --war-spinner-variant-color: var(--war-color-warning);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-warning) 22%,
          transparent
        );
      }
      :host([color='danger']) {
        --war-spinner-variant-color: var(--war-color-danger);
        --war-spinner-variant-track: color-mix(
          in srgb,
          var(--war-color-danger) 22%,
          transparent
        );
      }
      :host([color='current']) {
        --war-spinner-variant-color: currentColor;
        --war-spinner-variant-track: color-mix(
          in srgb,
          currentColor 22%,
          transparent
        );
        color: inherit;
      }
      :host([inline]) {
        --war-spinner-size: 1em;
        vertical-align: var(--war-spinner-valign, baseline);
        margin-inline: 0.25em;
        line-height: 0;
      }
      :host([size='xs']) {
        --war-spinner-size: 1rem;
        --war-spinner-label-size: var(--war-font-size-xs, 0.75rem);
      }
      :host([size='sm']) {
        --war-spinner-size: 1.5rem;
        --war-spinner-label-size: var(--war-font-size-xs, 0.75rem);
      }
      :host([size='lg']) {
        --war-spinner-size: 3rem;
        --war-spinner-label-size: var(--war-font-size-md, 1rem);
      }
      :host([size='xl']) {
        --war-spinner-size: 4rem;
        --war-spinner-label-size: var(--war-font-size-lg, 1.125rem);
      }
      :host([fill]),
      :host([align]) {
        display: flex;
        flex: 1 1 auto;
        align-self: stretch;
        justify-self: stretch;
        align-items: center;
        justify-content: center;
        inline-size: 100%;
        block-size: 100%;
        min-block-size: var(--war-spinner-size);
      }
      :host([align='start']) {
        justify-content: flex-start;
      }
      :host([align='end']) {
        justify-content: flex-end;
      }
      :host([align='top']) {
        align-items: flex-start;
      }
      :host([align='bottom']) {
        align-items: flex-end;
      }
      :host([data-relative]) {
        display: flex;
        inline-size: var(--war-spinner-relative-size);
      }
      :host([data-relative]) .unit,
      :host([data-relative]) .stage {
        inline-size: 100%;
      }
      :host([data-relative]) .ring {
        block-size: auto;
      }
      .unit {
        display: inline-flex;
        align-items: center;
        gap: var(--war-spinner-gap, var(--war-space-xs));
        min-inline-size: 0;
        max-inline-size: 100%;
      }
      .unit.top {
        flex-direction: column-reverse;
      }
      .unit.bottom {
        flex-direction: column;
      }
      .unit.start {
        flex-direction: row-reverse;
      }
      .label {
        min-inline-size: 0;
        font-family: var(--war-spinner-label-font, var(--war-font-sans, inherit));
        font-size: var(--war-spinner-label-size, var(--war-font-size-sm));
        color: var(--war-spinner-label-color, var(--war-color-on-surface));
        overflow-wrap: anywhere;
        text-align: start;
        unicode-bidi: plaintext;
        font-variant-numeric: tabular-nums;
      }
      .label,
      .message {
        line-height: 1.35;
      }
      .label:is(:lang(ar), :lang(he), :lang(ja), :lang(zh), :lang(ko)),
      .message:is(:lang(ar), :lang(he), :lang(ja), :lang(zh), :lang(ko)) {
        line-height: 1.55;
      }
      .label bdi {
        unicode-bidi: isolate;
      }
      .unit.top .label,
      .unit.bottom .label {
        text-align: center;
      }
      .stage[data-easing] .ring.turning,
      .stage[data-easing] .artwork.rotate {
        animation-timing-function: var(--war-spinner-easing);
      }
      .stage {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        white-space: nowrap;
        clip-path: inset(50%);
      }
      .value {
        font-family: var(--war-spinner-label-font, var(--war-font-sans, inherit));
        font-size: var(--war-font-size-sm);
        font-variant-numeric: tabular-nums;
        color: var(--war-spinner-label-color, var(--war-color-on-surface));
        overflow-wrap: anywhere;
      }
      .value.center {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        padding: 18%;
        overflow: hidden;
        text-align: center;
        line-height: 1.1;
        font-size: calc(
          var(--war-spinner-size) * 0.26 * var(--war-spinner-value-scale, 1)
        );
      }
      :host([size='xs']) .value.center {
        display: none;
      }
      .artwork {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: var(--war-spinner-size);
        block-size: var(--war-spinner-size);
        overflow: hidden;
        animation-duration: var(--war-spinner-duration);
        animation-iteration-count: infinite;
        animation-timing-function: linear;
        animation-play-state: var(--war-spinner-play-state, running);
      }
      .artwork[hidden] {
        display: none;
      }
      .artwork ::slotted(*) {
        max-inline-size: 100%;
        max-block-size: 100%;
      }
      .artwork ::slotted(svg) {
        inline-size: 100%;
        block-size: 100%;
      }
      .artwork.rotate {
        animation-name: war-spinner-spin-plain;
        animation-direction: var(--war-spinner-direction, normal);
        animation-delay: var(--war-spinner-delay, 0ms);
      }
      .artwork.pulse {
        animation-name: war-spinner-artwork-pulse;
        animation-timing-function: ease-in-out;
      }
      .artwork.bounce {
        animation-name: war-spinner-artwork-bounce;
        animation-timing-function: ease-in-out;
      }
      @keyframes war-spinner-artwork-pulse {
        0%,
        100% {
          opacity: 0.4;
          transform: scale(0.85);
        }
        50% {
          opacity: 1;
          transform: scale(1);
        }
      }
      @keyframes war-spinner-artwork-bounce {
        0%,
        100% {
          transform: translateY(0);
        }
        50% {
          transform: translateY(calc(var(--war-spinner-size) / -4));
        }
      }
      @keyframes war-spinner-spin-plain {
        to {
          transform: rotate(1turn);
        }
      }
      :host([outcome='success']) {
        --war-spinner-variant-color: var(--war-color-success);
      }
      :host([outcome='error']) {
        --war-spinner-variant-color: var(--war-color-danger);
      }
      .mark {
        inline-size: var(--war-spinner-size);
        block-size: var(--war-spinner-size);
        fill: none;
        stroke: currentColor;
        stroke-width: 2.5;
        stroke-linecap: round;
        stroke-linejoin: round;
      }
      .message {
        font-size: var(--war-spinner-label-size, var(--war-font-size-sm));
        color: var(--war-spinner-label-color, var(--war-color-on-surface));
        overflow-wrap: anywhere;
      }
      .message:empty {
        display: none;
      }
      .eta {
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: tabular-nums;
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
      }
      .with-tip {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: var(--war-space-xs);
        max-inline-size: 100%;
      }
      .tip {
        font-family: var(--war-spinner-label-font, var(--war-font-sans, inherit));
        font-size: var(--war-spinner-label-size, var(--war-font-size-sm));
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        overflow-wrap: anywhere;
        max-inline-size: 100%;
        text-align: center;
        line-height: 1.35;
        animation: war-spinner-tip-fade var(--war-duration-normal, 250ms) ease;
      }
      .tip:is(:lang(ar), :lang(he), :lang(ja), :lang(zh), :lang(ko)) {
        line-height: 1.55;
      }
      @keyframes war-spinner-tip-fade {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      .retry,
      .cancel {
        font: inherit;
        font-size: var(--war-font-size-sm);
        padding-block: var(--war-space-xs);
        padding-inline: var(--war-space-sm);
        color: var(--war-color-on-surface);
        background: var(--war-color-surface);
        border: var(--war-border-width) solid var(--war-color-border-subtle);
        border-radius: var(--war-radius-md);
        cursor: pointer;
      }
      .cancel {
        min-inline-size: 44px;
        min-block-size: 44px;
        max-inline-size: 100%;
        margin-inline-start: var(--war-space-xs);
        overflow-wrap: anywhere;
      }
      :host([data-idle]:not([data-layer]):not([button-mode][data-wrapped])) {
        display: none !important;
      }
      :host([button-mode]) {
        --war-spinner-size: 1em;
        vertical-align: middle;
        min-inline-size: 0;
        max-inline-size: 100%;
      }
      :host([button-mode]:not([color]):not([variant='neutral']):not([variant='success']):not([variant='warning']):not([variant='danger']):not([variant='inverse'])) {
        --war-spinner-variant-color: currentColor;
        --war-spinner-variant-track: color-mix(in srgb, currentColor 22%, transparent);
        color: inherit;
      }
      .button-wrap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-spinner-gap, var(--war-space-xs));
        min-inline-size: 0;
        max-inline-size: 100%;
      }
      .button-spinner[hidden],
      .button-content[hidden] {
        display: none;
      }
      .button-label {
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      :host([data-anchored]),
      :host([data-war-spinner-portal]) {
        display: contents;
      }
      :host([portal]:not([data-wrapped])) {
        display: none;
      }
      .anchored {
        position: fixed;
        inset-block-start: var(--war-spinner-anchor-top, 0px);
        inset-inline-start: var(--war-spinner-anchor-start, 0px);
        transform: var(--war-spinner-anchor-transform, translate(-50%, -50%));
        z-index: var(--war-spinner-layer-z, 1000);
        pointer-events: none;
      }
      .anchored[data-interactive] {
        pointer-events: auto;
      }
      :host([data-layer]) {
        display: contents;
        border-radius: inherit;
      }
      :host([data-layer][data-wrapped]) {
        display: block;
        position: relative;
      }
      .layer {
        position: absolute;
        inset: 0;
        z-index: var(--war-spinner-layer-z, 1);
        container-type: size;
        display: grid;
        place-items: center;
        border-radius: inherit;
        overflow: hidden;
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
        transition:
          opacity var(--war-spinner-leave, 150ms) ease,
          visibility 0s linear var(--war-spinner-leave, 150ms);
      }
      @container (max-block-size: 119px) {
        .panel {
          gap: var(--war-space-2xs, 0.25rem);
        }
        .panel[data-card] {
          padding: var(--war-space-xs, 0.375rem);
        }
        .panel .unit {
          --war-spinner-size: 1.5rem;
        }
      }
      .layer[data-compact-overlay] .panel {
        gap: var(--war-space-2xs, 0.25rem);
      }
      .layer[data-compact-overlay] .panel[data-card] {
        padding: var(--war-space-xs, 0.375rem);
      }
      .layer[data-compact-overlay] .panel .unit {
        --war-spinner-size: 1.5rem;
      }
      .layer.fullscreen {
        position: fixed;
        z-index: var(--war-spinner-layer-z, 1000);
        block-size: 100vh;
        block-size: 100dvh;
      }
      .layer.rect {
        position: fixed;
        inset: auto;
        inset-block-start: var(--war-spinner-rect-top, 0);
        inset-inline-start: var(--war-spinner-rect-start, 0);
        inline-size: var(--war-spinner-rect-inline, 0);
        block-size: var(--war-spinner-rect-block, 0);
        border-radius: var(--war-spinner-rect-radius, 0);
      }
      .layer[data-open] {
        opacity: 1;
        visibility: visible;
        transition:
          opacity var(--war-spinner-enter, 200ms) ease,
          visibility 0s;
      }
      .layer[data-open][data-block] {
        pointer-events: auto;
      }
      .layer[data-transition='none'],
      .layer[data-transition='none'] .panel {
        transition: none;
      }
      .panel {
        position: relative;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        gap: var(--war-space-sm);
        max-inline-size: 100%;
        box-sizing: border-box;
        transition: transform var(--war-spinner-leave, 150ms) ease;
      }
      .layer[data-transition='scale'] .panel {
        transform: scale(0.9);
      }
      .layer[data-transition='scale'][data-open] .panel {
        transform: scale(1);
        transition: transform var(--war-spinner-enter, 200ms) ease;
      }
      .panel[data-chip] {
        padding: var(--war-spinner-card-padding, var(--war-space-sm));
        border-radius: var(--war-spinner-card-radius, var(--war-radius-md));
        background: var(--war-color-surface);
      }
      .panel[data-card] {
        max-inline-size: 100%;
        padding: var(--war-spinner-card-padding, var(--war-space-md));
        border-radius: var(--war-spinner-card-radius, var(--war-radius-lg));
        border: var(--war-border-width) solid var(--war-color-border-subtle);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        box-shadow: var(--war-elevation-md, none);
      }
      .backdrop {
        position: absolute;
        inset: 0;
        background: var(
          --war-spinner-backdrop-bg,
          color-mix(
            in srgb,
            var(--war-spinner-backdrop-color, var(--war-color-surface))
              calc(var(--war-spinner-backdrop-opacity, 0.7) * 100%),
            transparent
          )
        );
      }
      .layer[data-scrim='clear'] .backdrop {
        background: transparent;
      }
      @supports (backdrop-filter: blur(1px)) {
        .backdrop {
          backdrop-filter: blur(var(--war-spinner-backdrop-blur, 0px));
        }
        .layer[data-scrim='blur'] .backdrop {
          backdrop-filter: blur(var(--war-spinner-backdrop-blur, 8px));
        }
      }
      @media (prefers-reduced-transparency: reduce) {
        .backdrop,
        .layer[data-scrim='blur'] .backdrop {
          backdrop-filter: none;
        }
        .layer:not([data-scrim='clear']) .backdrop {
          background: var(
            --war-spinner-backdrop-bg,
            color-mix(
              in srgb,
              var(--war-spinner-backdrop-color, var(--war-color-surface)) 92%,
              transparent
            )
          );
        }
      }
      .cancel {
        pointer-events: auto;
      }
      .cancel:focus-visible,
      .retry:focus-visible {
        outline: var(--war-focus-width, 2px) solid
          var(--war-spinner-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: var(--war-spinner-focus-ring-offset, 2px);
        position: relative;
        z-index: 1;
      }
      .cancel:focus:not(:focus-visible),
      .retry:focus:not(:focus-visible) {
        outline: none;
      }
      .panel {
        overflow: visible;
      }
      .cancel[aria-disabled='true'] {
        cursor: default;
        opacity: 0.6;
      }
      @media (forced-colors: active) {
        .backdrop {
          background: Canvas;
          opacity: 0.85;
          backdrop-filter: none;
        }
        :host {
          color: CanvasText;
        }
        .ring .track {
          stroke: GrayText;
        }
        .ring .arc,
        .ring .segment.active {
          stroke: currentColor !important;
        }
        .stage {
          color: Highlight;
          forced-color-adjust: none;
        }
        .label,
        .value,
        .message,
        .eta,
        .tip {
          color: CanvasText;
        }
        .panel {
          border: 1px solid CanvasText;
          background: Canvas;
        }
        .cancel,
        .retry {
          color: ButtonText;
          background: ButtonFace;
          border-color: ButtonText;
        }
        .cancel:focus-visible,
        .retry:focus-visible {
          outline-color: Highlight;
        }
      }
    `,
    ringStyles,
    textStyles,
  ];

  declare type: string;
  declare size: string;
  declare variant: string;
  declare color: string | undefined;
  declare theme: string;
  declare labelPlacement: string | undefined;
  declare scrim: string | undefined;
  declare showCard: boolean;
  declare printMode: string | undefined;
  declare spinCustomSlot: boolean | undefined;
  declare strokeWidth: number;
  declare strokeCap: string;
  declare track: boolean;
  declare trackColor: string | undefined;
  declare trackOpacity: number;
  declare gradient: boolean;
  declare gradientStops: string | readonly string[] | undefined;
  declare gradientAngle: number;
  declare duration: number | undefined;
  declare easing: string | undefined;
  declare speed: number;
  declare spinDirection: string;
  declare phase: number;
  declare syncGroup: string | undefined;
  declare messages: string | readonly string[] | undefined;
  declare messageInterval: number;
  declare labelGap: string | undefined;
  declare inline: boolean;
  declare verticalAlign: string | undefined;
  declare align: string | undefined;
  declare fill: boolean;
  declare label: string;
  declare spinning: boolean;
  declare arcLength: number;
  declare breathe: boolean;
  declare dotCount: number;
  declare dotMotion: string;
  declare barCount: number;
  declare barWidth: number;
  declare phaseDelay: number;
  declare barLayout: string;
  declare rippleCount: number;
  declare interval: number;
  declare orbits: number;
  declare orbitSpeeds: string | readonly number[] | undefined;
  declare determinate: boolean;
  declare value: number;
  declare min: number;
  declare max: number;
  declare transitionDuration: number | undefined;
  declare showValue: boolean;
  declare valueFormat: string | undefined;
  declare labelPosition: string;
  declare segments: number;
  declare activeSegments: number;
  declare segmentGap: number;
  declare artworkMotion: string;
  declare src: string | undefined;
  declare imageMotion: string;
  declare revealProgress: boolean;
  declare frameInterval: number;
  declare frames: string | readonly string[] | undefined;
  declare active: boolean;
  declare name: string;
  declare timeout: number | undefined;
  declare paused: boolean;
  declare pausedText: string;
  declare outcome: string | undefined;
  declare outcomeDuration: number | undefined;
  declare trackOutcome: boolean;
  declare successMessage: string;
  declare errorMessage: string;
  declare escalation: boolean;
  declare escalationSteps: readonly WarSpinnerEscalationStep[] | undefined;
  declare retryable: boolean;
  declare maxRetries: number | undefined;
  declare retryLabel: string;
  declare stages: readonly WarSpinnerStage[] | undefined;
  declare currentStage: string | undefined;
  declare etaFormat: string | undefined;
  declare etaEstimator: WarSpinnerEtaEstimator | undefined;
  declare slowAfter: number | undefined;
  declare persist: boolean;
  declare persistKey: string | undefined;
  declare loading: boolean;
  declare mode: 'inline' | 'overlay' | 'fullscreen';
  declare autoPositionParent: boolean;
  declare smoothProgress: boolean;
  declare stallTimeoutMs: number | undefined;
  declare overlay: boolean;
  declare target: string | Element | null | undefined;
  declare fullscreen: boolean;
  declare zIndex: number | undefined;
  declare backdropColor: string | undefined;
  declare backdropOpacity: number | undefined;
  declare backdropBlur: number | undefined;
  declare blockInteraction: boolean;
  declare delay: number | undefined;
  declare minDuration: number | undefined;
  declare transition: string;
  declare enterDuration: number | undefined;
  declare leaveDuration: number | undefined;
  declare buttonMode: boolean;
  declare labelWhileLoading: WarSpinnerButtonLabelMode;
  declare preserveWidth: boolean;
  declare anchor: string | Element | null | undefined;
  declare placement: WarSpinnerPlacement;
  declare portal: boolean;
  declare cancelable: boolean;
  declare roleMode: WarSpinnerRoleMode;
  declare ariaLabelledby: string | undefined;
  declare valueTextTemplate: string | undefined;
  declare decorative: boolean;
  declare respectReducedMotion: boolean;
  declare announce: boolean;
  declare announceIntervalMs: number;
  declare completionText: string;
  declare announcement: string;
  declare motionReduced: boolean;
  /** Set to true to print development hints (also on with `setDevMode(true)`). */
  static development = false;
  /** Enables local diagnostics recording and `war-spinner-diagnostics` events. */
  static diagnosticsEnabled = false;
  /** Standard reference states for screenshot, accessibility and reliability tests. */
  static readonly referenceStates = WAR_SPINNER_REFERENCE_STATES;
  declare cancelDelay: number | undefined;
  declare cancelLabel: string;
  declare locale: string | undefined;
  declare i18n: WarSpinnerI18n | undefined;
  declare numberingSystem: string | undefined;
  declare formatOptions: Intl.NumberFormatOptions | undefined;
  declare isolateBidi: boolean;
  declare currentStep: number | undefined;
  declare totalSteps: number | undefined;
  declare showElapsedAfterMs: number | undefined;
  declare slowHintLabel: string | undefined;
  declare localizeRole: boolean;
  declare private localeStamp: number;
  declare private slowHintShown: boolean;
  declare private presented: boolean;
  declare private holdCount: number;
  declare private cancelReady: boolean;
  declare private cancelSent: boolean;
  declare private outcomeStamp: number;
  declare private outcomeMessage: string | undefined;
  declare private escalationIndex: number;
  declare private restored: boolean;
  declare private revision: number;
  declare private frame: number;
  declare private imageFailed: boolean;
  declare private artworkVersion: number;
  declare private messageIndex: number;
  private readonly gradientId = `war-spinner-grad-${nextGradientId++}`;
  private activeSyncGroup: string | undefined;
  private syncOffsetMs = 0;
  private messageTimer: ReturnType<typeof setInterval> | undefined;
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  private reported: boolean | undefined;
  private nextReason: string | undefined;
  private activeSince: number | undefined;
  private reportedMode: boolean | undefined;
  private reportedStage: string | undefined;
  private pendingPromises = 0;
  private lastSettled: WarSpinnerSettled | undefined;
  private attempts = 0;
  private retrying = false;
  private samples: WarSpinnerProgressSample[] = [];
  private readonly taskMap = new Map<string, WarSpinnerTask>();
  private unregister: (() => void) | undefined;
  private registeredName: string | undefined;
  private persistedKey: string | undefined;
  private timer: ReturnType<typeof setInterval> | undefined;
  private settleFrom: number | undefined;
  private readonly hostVars = new Set<string>();
  private readonly gate = new ShowGate((visible) => {
    this.presented = visible;
  });
  private readonly holds = new HoldCounter((count) => {
    this.holdCount = count;
    this.emit('countchange', { count });
  });
  private readonly inertScope = new InertScope();
  private writingRole = false;
  private userAriaLabel: string | null = null;
  private autoAriaLabelSet = false;
  private labelObserver: MutationObserver | undefined;
  private observedLabelIds = '';
  private bridgedLabelText = '';
  private readonly announcer = new Announcer((text) => {
    this.announcement = text;
  });
  private startSpoken = false;
  private milestoneSpoken = 0;
  private completionSpoken = false;
  private trigger: HTMLElement | undefined;
  private restoreAfterCancel = false;
  private escapeDocument: Document | undefined;
  private motionQuery: MediaQueryList | undefined;
  private readonly warned = new Set<string>();
  private readonly diagnosticMessages: string[] = [];
  private pageHidden = false;
  private visibilityDocument: Document | undefined;
  private stallStartedAt: number | undefined;
  private stallRemainingMs: number | undefined;
  private stallFired = false;
  private lastStallValue: number | undefined;
  private slowHintStartedAt: number | undefined;
  private slowHintRemainingMs: number | undefined;
  private wrapped = false;
  private childObserver: MutationObserver | undefined;
  private busyTarget: Element | undefined;
  private busyPrevious: string | null = null;
  private positioned: { element: HTMLElement; previous: string } | undefined;
  private rectCleanup: (() => void) | undefined;
  private readonly buttonScope = new ButtonScope();
  private pendingButtonWidth: number | undefined;
  private anchorAvailable = true;
  private anchorCleanup: (() => void) | undefined;
  private anchorObserver: MutationObserver | undefined;
  private anchorTarget: Element | undefined;
  private anchorBusyPrevious: string | null = null;
  private anchorGeneratedId: string | undefined;
  private portalHost: HTMLElement | undefined;
  private portalRoot: ShadowRoot | undefined;
  private portalTemplate: TemplateResult | typeof nothing = nothing;
  private defaultsInitialized = false;
  private applyingConfigDefaults = false;
  private readonly explicitConfigProps = new Set<string>();
  private readonly appliedConfigValues: Record<string, string> = {};
  private slottedLabel = false;

  constructor() {
    super();
    const preUpgrade: Record<string, unknown> = {};
    for (const key of Object.keys(WarSpinner.properties)) {
      if (Object.prototype.hasOwnProperty.call(this, key)) {
        preUpgrade[key] = (this as unknown as Record<string, unknown>)[key];
        delete (this as unknown as Record<string, unknown>)[key];
      }
    }
    this.loading = false;
    this.mode = 'inline';
    this.autoPositionParent = true;
    this.smoothProgress = true;
    this.overlay = false;
    this.fullscreen = false;
    this.blockInteraction = true;
    this.transition = 'fade';
    this.buttonMode = false;
    this.labelWhileLoading = 'keep';
    this.preserveWidth = true;
    this.placement = 'center';
    this.portal = false;
    this.cancelable = false;
    this.roleMode = 'auto';
    this.decorative = false;
    this.respectReducedMotion = true;
    this.announce = false;
    this.announceIntervalMs = DEFAULT_ANNOUNCE_INTERVAL_MS;
    this.completionText = 'Complete';
    this.announcement = '';
    this.motionReduced = false;
    this.cancelLabel = 'Cancel';
    this.isolateBidi = true;
    this.localizeRole = false;
    this.localeStamp = 0;
    this.slowHintShown = false;
    this.presented = false;
    this.holdCount = 0;
    this.cancelReady = false;
    this.cancelSent = false;
    this.type = 'ring';
    this.size = 'md';
    this.variant = 'primary';
    this.theme = 'auto';
    this.showCard = false;
    this.strokeWidth = DEFAULT_STROKE_WIDTH;
    this.strokeCap = 'round';
    this.track = true;
    this.trackOpacity = 1;
    this.gradient = false;
    this.gradientAngle = 0;
    this.speed = 1;
    this.spinDirection = 'cw';
    this.phase = 0;
    this.messageInterval = DEFAULT_MESSAGE_INTERVAL_MS;
    this.messageIndex = 0;
    this.inline = false;
    this.fill = false;
    this.label = 'Loading';
    this.spinning = true;
    this.arcLength = 90;
    this.breathe = false;
    this.dotCount = 3;
    this.dotMotion = 'bounce';
    this.barCount = 5;
    this.barWidth = 12;
    this.phaseDelay = 120;
    this.barLayout = 'linear';
    this.rippleCount = 2;
    this.interval = 800;
    this.orbits = 2;
    this.determinate = false;
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.showValue = false;
    this.labelPosition = 'center';
    this.segments = 0;
    this.activeSegments = 0;
    this.segmentGap = 8;
    this.artworkMotion = 'rotate';
    this.imageMotion = 'fade';
    this.revealProgress = false;
    this.frameInterval = 80;
    this.frame = 0;
    this.imageFailed = false;
    this.artworkVersion = 0;
    this.active = true;
    this.name = '';
    this.paused = false;
    this.pausedText = 'paused';
    this.trackOutcome = false;
    this.successMessage = 'Done';
    this.errorMessage = 'Failed';
    this.escalation = false;
    this.retryable = false;
    this.retryLabel = 'Retry';
    this.persist = false;
    this.outcomeStamp = 0;
    this.escalationIndex = -1;
    this.restored = false;
    this.revision = 0;
    this.defaultsInitialized = true;
    for (const [key, value] of Object.entries(preUpgrade)) {
      (this as unknown as Record<string, unknown>)[key] = value;
    }
  }

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
  ): void {
    if (
      this.defaultsInitialized &&
      !this.applyingConfigDefaults &&
      typeof name === 'string' &&
      (name === 'size' ||
        name === 'variant' ||
        name === 'color' ||
        name === 'respectReducedMotion')
    ) {
      this.explicitConfigProps.add(name);
    }
    super.requestUpdate(name, oldValue, options);
  }

  /** Slotted artwork or indicator element, if any. */
  get artwork(): Element | null {
    return (
      this.querySelector(':scope > [slot="artwork"]') ??
      this.querySelector(':scope > [slot="indicator"]')
    );
  }

  /** Which drawing is shown; artwork wins over an image, which wins over the type. */
  get resolvedKind(): WarSpinnerType | 'artwork' | 'image' {
    if (this.artwork) return 'artwork';
    if (this.src && !this.imageFailed) return 'image';
    if (this.progressive || this.segmentCount > 0) return 'ring';
    return enumOr(this.type, TYPES, 'ring');
  }

  /** Locale used for the strings and numbers (see the `locale` attribute). */
  get resolvedLocale(): string {
    const config = WarUIConfig.get();
    const provider = this.isConnected ? spinnerProviderValues(this) : undefined;
    return resolveLocale(this.locale, this.i18n?.locale, [
      provider?.locale ?? '',
      config.locale ?? '',
      closestAttribute(this, 'lang') ?? '',
    ]);
  }

  /** Direction the label layout follows: `ltr` or `rtl`. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'ltr' || own === 'rtl') return own;
    if (own === 'auto') return resolveDirection(this.resolvedLocale, 'auto');
    const inherited = closestAttribute(
      this,
      'dir',
      (value) => value === 'ltr' || value === 'rtl',
      false,
    );
    return inherited === 'rtl' ? 'rtl' : 'ltr';
  }

  /** Built-in strings of the resolved locale with the `i18n` overrides on top. */
  get strings(): WarSpinnerStrings {
    const provider = this.isConnected ? spinnerProviderValues(this) : undefined;
    return resolveStrings(
      this.resolvedLocale,
      WarUIConfig.get().i18n,
      provider?.i18n,
      this.i18n,
    );
  }

  private get formatter(): ValueFormatter {
    return createFormatter(
      this.resolvedLocale,
      this.numberingSystem,
      this.formatOptions,
    );
  }

  /** True when `total-steps` is a number, so the progress comes from the steps. */
  private get stepActive(): boolean {
    return (
      this.segmentCount === 0 &&
      typeof this.totalSteps === 'number' &&
      Number.isFinite(this.totalSteps)
    );
  }

  /** Whole percent of `current-step` in `total-steps`, or undefined without steps or with a non-zero `value`. */
  private get stepPercent(): number | undefined {
    if (!this.stepActive || this.value !== 0) return undefined;
    const total = this.totalSteps as number;
    const current = Number.isFinite(this.currentStep)
      ? (this.currentStep as number)
      : 0;
    if (total <= 0) return 0;
    return Math.round(Math.min(1, Math.max(0, current / total)) * 100);
  }

  /** `Step 3 of 8` in the active locale and numeral script. */
  get stepText(): string {
    const total = Math.max(0, Math.round(this.totalSteps ?? 0));
    const raw = Number.isFinite(this.currentStep)
      ? Math.round(this.currentStep as number)
      : 0;
    const formatter = this.formatter;
    return interpolate(this.strings.stepOfTotal, {
      current: formatter.number(Math.min(Math.max(0, raw), total)),
      total: formatter.number(total),
    });
  }

  /** Progress from a known amount of work: determinate or counted in steps. */
  private get progressive(): boolean {
    return this.determinate || this.stepActive;
  }

  private get segmentCount(): number {
    return boundedInt(this.segments, 0, 24, 0);
  }

  /** True when the amount of work is known, so the semantics are progress. */
  get isProgress(): boolean {
    return (
      this.progressive ||
      this.segmentCount > 0 ||
      (this.revealProgress && this.resolvedKind === 'image')
    );
  }

  private get range(): { min: number; max: number } {
    const min = Number.isFinite(this.min) ? this.min : 0;
    const max = Number.isFinite(this.max) ? this.max : 100;
    return { min, max: Math.max(min, max) };
  }

  /** Value clamped to the range; invalid values count as the minimum. */
  get resolvedValue(): number {
    const { min, max } = this.range;
    const steps = this.stepPercent;
    if (steps !== undefined) return min + ((max - min) * steps) / 100;
    return this.segmentCount > 0
      ? boundedInt(this.activeSegments, 0, this.segmentCount, 0)
      : sanitizeSpinnerValue(this.value, min, max);
  }

  /** Progress as a fraction from 0 to 1. */
  get fraction(): number {
    const { min, max } = this.range;
    const steps = this.stepPercent;
    if (steps !== undefined) return steps / 100;
    return this.segmentCount > 0
      ? this.resolvedValue / this.segmentCount
      : fractionOf(this.resolvedValue, min, max);
  }

  /** Readable value text: the visible readout, formatted for the locale. */
  get valueText(): string {
    const segmented = this.segmentCount > 0;
    const format = this.valueFormat?.trim();
    if (!format && this.stepActive) return this.stepText;
    const { min, max } = segmented
      ? { min: 0, max: this.segmentCount }
      : this.range;
    return formatValue(
      format || (segmented ? '{value}/{max}' : 'percent'),
      this.resolvedValue,
      min,
      max,
      this.formatter,
    );
  }

  /** Spoken value text: `aria-valuetext` and the milestone announcements. */
  get ariaValueText(): string {
    if (this.valueFormat?.trim()) return this.valueText;
    const strings = this.strings;
    if (this.segmentCount > 0) {
      const formatter = this.formatter;
      return interpolate(strings.countOfTotal, {
        current: formatter.number(this.resolvedValue),
        total: formatter.number(this.segmentCount),
      });
    }
    if (this.stepActive) return this.stepText;
    return interpolate(strings.progressValueText, { value: this.valueText });
  }

  private get resolvedTransition(): number {
    if (
      this.smoothProgress === false ||
      this.reducedMotion ||
      WarUITestMode.instantTransitions
    ) {
      return 0;
    }
    return clamp(this.transitionDuration, 0, 10000, DEFAULT_TRANSITION_MS);
  }

  /** Observed attributes including `aria-label` so external changes are preserved. */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'aria-label'];
  }

  /** The host `role` is also an input; ignore the writes this element makes itself. */
  override attributeChangedCallback(
    name: string,
    previous: string | null,
    value: string | null,
  ): void {
    if (name === 'role' && this.writingRole) return;
    if (name === 'aria-label' && !this.writingRole) this.userAriaLabel = value;
    const propName =
      name === 'respect-reduced-motion'
        ? 'respectReducedMotion'
        : name === 'size' || name === 'variant' || name === 'color'
          ? name
          : undefined;
    if (propName) {
      if (value === null) {
        this.explicitConfigProps.delete(propName);
      } else if (this.appliedConfigValues[propName] !== value) {
        this.explicitConfigProps.add(propName);
      }
    }
    super.attributeChangedCallback(name, previous, value);
  }

  private readonly handleMotionChange = (event: { matches: boolean }): void => {
    this.motionReduced = event.matches;
  };

  private watchMotion(): void {
    if (this.motionQuery) return;
    const query = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    );
    if (!query) return;
    this.motionQuery = query;
    this.motionReduced = query.matches;
    query.addEventListener?.('change', this.handleMotionChange);
  }

  private unwatchMotion(): void {
    this.motionQuery?.removeEventListener?.('change', this.handleMotionChange);
    this.motionQuery = undefined;
  }

  private unwatchTheme: (() => void) | undefined;
  private themeApplied = false;

  /** Resolves `theme` and maps it onto the WarUI tokens of this instance. */
  private syncTheme(): void {
    const prefersDark =
      this.ownerDocument.defaultView?.matchMedia?.('(prefers-color-scheme: dark)')
        ?.matches ?? false;
    const { scheme, source } = resolveScheme(
      this,
      parseTheme(this.theme),
      prefersDark,
    );
    if (this.getAttribute('data-resolved-theme') !== scheme)
      this.setAttribute('data-resolved-theme', scheme);
    if (source === 'explicit' || source === 'bridge') {
      if (this.getAttribute('data-war-theme') !== scheme)
        this.setAttribute('data-war-theme', scheme);
      this.themeApplied = true;
    } else if (this.themeApplied) {
      this.removeAttribute('data-war-theme');
      this.themeApplied = false;
    }
  }

  private readonly handleVisibilityChange = (): void => {
    const hidden = this.ownerDocument.visibilityState === 'hidden';
    if (hidden === this.pageHidden) return;
    this.pageHidden = hidden;
    this.toggleAttribute('data-page-hidden', hidden);
    this.syncTimer();
    this.syncMessageTimer();
    this.syncSlowHint();
    this.syncStallTimer();
    this.syncSchedule();
    if (hidden) {
      this.announcer.dispose();
    } else {
      this.syncAnnounce();
    }
    this.requestUpdate();
  };

  private watchVisibility(): void {
    if (this.visibilityDocument) return;
    this.visibilityDocument = this.ownerDocument;
    this.pageHidden = this.visibilityDocument.visibilityState === 'hidden';
    this.toggleAttribute('data-page-hidden', this.pageHidden);
    this.visibilityDocument.addEventListener(
      'visibilitychange',
      this.handleVisibilityChange,
    );
  }

  private unwatchVisibility(): void {
    if (!this.visibilityDocument) return;
    this.visibilityDocument.removeEventListener(
      'visibilitychange',
      this.handleVisibilityChange,
    );
    this.visibilityDocument = undefined;
  }

  private promotePreUpgradeProperties(): void {
    for (const key of Object.keys(WarSpinner.properties)) {
      if (Object.prototype.hasOwnProperty.call(this, key)) {
        const value = (this as unknown as Record<string, unknown>)[key];
        delete (this as unknown as Record<string, unknown>)[key];
        (this as unknown as Record<string, unknown>)[key] = value;
      }
    }
  }

  override connectedCallback(): void {
    this.promotePreUpgradeProperties();
    super.connectedCallback();
    this.unwatchTheme?.();
    this.unwatchTheme = watchTheme(this.ownerDocument, () => this.syncTheme());
    this.syncTheme();
    this.watchMotion();
    this.watchVisibility();
    this.unwatchLocale?.();
    this.unwatchLocale = watchLocale(this, this.handleLocaleChange);
    this.unwatchConfig?.();
    this.unwatchConfig = WarUIConfig.subscribe(this.handleLocaleChange);
    this.unwatchSpinnerConfig?.();
    this.unwatchSpinnerConfig = watchSpinnerConfig(
      this.ownerDocument,
      this.handleLocaleChange,
    );
    this.syncService();
    if (typeof MutationObserver === 'function') {
      this.childObserver ??= new MutationObserver(() => {
        const hasSlottedLabel =
          this.querySelector(':scope > [slot="label"]') !== null;
        if (
          this.hasWrappedContent() !== this.wrapped ||
          hasSlottedLabel !== this.slottedLabel
        ) {
          this.requestUpdate();
        }
      });
      this.childObserver.observe(this, { childList: true, characterData: true, subtree: false });
    }
    if (this.hasUpdated) {
      this.syncGate();
      this.syncCover();
      this.syncAnchorTracking();
      this.syncButton();
      this.syncPortal();
      this.syncTimer();
      this.syncMessageTimer();
      this.syncSchedule();
      this.armOutcome();
      this.armTaskTimers();
      this.syncSlowHint();
      this.listenForEscape(this.cancelVisible);
      this.syncStallTimer();
      if (this.syncGroup?.trim()) this.requestUpdate();
    }
  }

  private unwatchLocale: (() => void) | undefined;
  private unwatchConfig: (() => void) | undefined;
  private unwatchSpinnerConfig: (() => void) | undefined;

  /** `lang` or `dir` changed somewhere above: render again, nothing else is reset. */
  private readonly handleLocaleChange = (): void => {
    this.localeStamp += 1;
  };

  override disconnectedCallback(): void {
    this.unwatchLocale?.();
    this.unwatchLocale = undefined;
    this.unwatchConfig?.();
    this.unwatchConfig = undefined;
    this.unwatchSpinnerConfig?.();
    this.unwatchSpinnerConfig = undefined;
    this.slowHintShown = false;
    this.slowHintStartedAt = undefined;
    this.slowHintRemainingMs = undefined;
    this.stallStartedAt = undefined;
    this.stallRemainingMs = undefined;
    this.stallFired = false;
    this.lastStallValue = undefined;
    this.unwatchVisibility();
    this.unwatchTheme?.();
    this.unwatchTheme = undefined;
    this.unwatchMotion();
    this.announcer.dispose();
    this.listenForEscape(false);
    this.stopTimer();
    this.stopMessageTimer();
    leaveSyncGroup(this, this.activeSyncGroup);
    this.activeSyncGroup = undefined;
    this.syncOffsetMs = 0;
    this.clearTimers();
    this.gate.dispose();
    this.childObserver?.disconnect();
    this.labelObserver?.disconnect();
    this.observedLabelIds = '';
    this.releaseCover(false);
    this.buttonScope.release();
    this.releaseAnchor();
    this.teardownPortal();
    this.unregister?.();
    this.unregister = undefined;
    this.registeredName = undefined;
    super.disconnectedCallback();
  }

  /** Deterministically tears down timers, listeners, `inert` scopes, and removes the element from the DOM. */
  destroy(): void {
    this.holds.reset();
    this.unwatchVisibility();
    this.unwatchLocale?.();
    this.unwatchLocale = undefined;
    this.unwatchConfig?.();
    this.unwatchConfig = undefined;
    this.unwatchSpinnerConfig?.();
    this.unwatchSpinnerConfig = undefined;
    this.unwatchTheme?.();
    this.unwatchTheme = undefined;
    this.unwatchMotion();
    this.announcer.dispose();
    this.listenForEscape(false);
    this.stopTimer();
    this.stopMessageTimer();
    leaveSyncGroup(this, this.activeSyncGroup);
    this.activeSyncGroup = undefined;
    this.syncOffsetMs = 0;
    this.clearTimers();
    this.gate.dispose();
    this.childObserver?.disconnect();
    this.releaseCover(true);
    this.unregister?.();
    this.unregister = undefined;
    this.registeredName = undefined;
    this.slowHintShown = false;
    this.slowHintStartedAt = undefined;
    this.slowHintRemainingMs = undefined;
    this.stallStartedAt = undefined;
    this.stallRemainingMs = undefined;
    this.stallFired = false;
    if (this.isConnected) this.remove();
  }

  /** Number of active timers managed by this spinner instance. */
  get activeTimerCount(): number {
    return (
      this.timers.size +
      (this.timer !== undefined ? 1 : 0) +
      (this.messageTimer !== undefined ? 1 : 0) +
      (this.gate.pending ? 1 : 0) +
      (this.announcer.startPending ? 1 : 0)
    );
  }

  /** Returns a deterministic snapshot of the spinner's current runtime state. */
  getState(): WarSpinnerState {
    const { min, max } = this.range;
    return {
      spinning: this.spinning,
      presented: this.presented,
      running: this.running && !this.pageHidden,
      paused: this.paused,
      pageHidden: this.pageHidden,
      determinate: this.isProgress,
      mode: this.resolvedMode,
      variant: enumOr(this.variant, VARIANTS, 'primary'),
      kind: this.resolvedKind,
      value: this.resolvedValue,
      min,
      max,
      percent: Math.round(this.fraction * 100),
      label: this.labelText,
      role: this.getAttribute('role'),
      slowHintShown: this.slowHintShown,
      stalled: this.stallFired,
      connected: this.isConnected,
    };
  }

  /** Returns local performance, CSP, timer and dev-mode diagnostic telemetry. */
  diagnostics(): WarSpinnerDiagnostics {
    const csp = auditSpinnerCsp(this);
    const warnings =
      WarSpinner.diagnosticsEnabled || WarSpinner.development || isDevMode()
        ? [...this.diagnosticMessages]
        : [];
    return {
      warnings,
      activeTimers: this.activeTimerCount,
      shadowNodes: csp.shadowNodes,
      adoptedStyleSheets: csp.adoptedStyleSheets,
      inlineStyleTags: csp.inlineStyleTags,
      cspCompliant: csp.cspCompliant,
      state: this.getState(),
    };
  }

  /** True while the animation runs: visible, spinning and not paused. */
  get running(): boolean {
    return this.presented && this.spinning && !this.paused;
  }

  private hasWrappedContent(): boolean {
    return Array.from(this.childNodes).some((node) =>
      node.nodeType === 1
        ? !(node as Element).hasAttribute('slot') ||
          (node as Element).getAttribute('slot') === ''
        : node.nodeType === 3 && (node.textContent ?? '').trim() !== '',
    );
  }

  /** Normalized display mode: `inline | overlay | fullscreen`. */
  private get resolvedMode(): 'inline' | 'overlay' | 'fullscreen' {
    const explicit = normalizeSpinnerMode(this.mode);
    if (this.fullscreen || explicit === 'fullscreen') return 'fullscreen';
    if (this.overlay || explicit === 'overlay') return 'overlay';
    return 'inline';
  }

  /** Which layer the element draws, if any: `fullscreen`, `wrap` (it has child content) or `overlay`. */
  private get layerMode(): LayerMode | undefined {
    const explicit = normalizeSpinnerMode(this.mode);
    if (this.fullscreen || explicit === 'fullscreen') return 'fullscreen';
    if (this.buttonMode) return undefined;
    if (this.hasWrappedContent()) return 'wrap';
    return this.overlay || explicit === 'overlay' ? 'overlay' : undefined;
  }

  private get hasAnchor(): boolean {
    if (this.anchor instanceof Element) return true;
    return typeof this.anchor === 'string' && this.anchor.trim() !== '';
  }

  private get resolvedPlacement(): WarSpinnerPlacement {
    return enumOr(this.placement, ANCHOR_PLACEMENTS, 'center');
  }

  /** True while the spinner is visible (after `delay`, until `minDuration` has passed). */
  get visible(): boolean {
    return this.presented;
  }

  /** Whether the spinner is asked to be visible, before `delay` and `minDuration` apply. */
  get requested(): boolean {
    if (this.hasAnchor && !this.anchorAvailable) return false;
    if (this.holds.count > 0) return true;
    if (this.overlay || this.fullscreen || this.hasWrappedContent() || this.buttonMode)
      return this.loading;
    if (normalizeSpinnerMode(this.mode) !== 'inline')
      return this.loading || (this.active !== false && this.spinning);
    return this.active !== false;
  }

  /** Number of open holds from `acquire()`. */
  get count(): number {
    return this.holds.count;
  }

  /** Asks for the loader and returns the handle that gives it back; the spinner stays visible until every handle is released. */
  acquire(): WarSpinnerHandle {
    return this.holds.acquire();
  }

  /** Releases the handle (or the oldest hold when none is given). A second release and a release without a hold are ignored and return false. */
  release(handle?: WarSpinnerHandle): boolean {
    return this.holds.release(handle);
  }

  /** Shows the spinner; resolves once the change is rendered and its event has fired. */
  show(reason = 'api'): Promise<void> {
    if (this.overlay || this.fullscreen || this.hasWrappedContent() || this.buttonMode) {
      this.loading = true;
      if (!this.presented) this.nextReason = reason;
    } else if (normalizeSpinnerMode(this.mode) !== 'inline') {
      if (!this.presented) this.nextReason = reason;
      this.active = true;
      this.spinning = true;
    } else if (!this.active) {
      this.nextReason = reason;
      this.active = true;
    }
    return this.updateComplete.then(() => undefined);
  }

  /** Hides the spinner and clears any outcome; resolves once the change is rendered. */
  hide(reason = 'api'): Promise<void> {
    this.clearOutcomeState();
    if (this.overlay || this.fullscreen || this.hasWrappedContent() || this.buttonMode) {
      this.loading = false;
      if (this.presented) this.nextReason = reason;
    } else if (normalizeSpinnerMode(this.mode) !== 'inline') {
      if (this.presented) this.nextReason = reason;
      this.loading = false;
      this.active = false;
    } else if (this.active) {
      this.nextReason = reason;
      this.active = false;
    }
    return this.updateComplete.then(() => undefined);
  }

  /** Freezes the animation in place. */
  pause(): void {
    this.paused = true;
  }

  /** Continues the animation from where it stopped. */
  resume(): void {
    this.paused = false;
  }

  /** Result of the last tracked promise. */
  get settled(): WarSpinnerSettled | undefined {
    return this.lastSettled;
  }

  /** Number of tracked promises still pending. */
  get pending(): number {
    return this.pendingPromises;
  }

  /**
   * Shows the spinner until the promise settles; the promise is returned unchanged,
   * so a rejection still reaches the caller. Several promises keep it visible until all settle.
   * Named `trackPromise` because `track` is the ring track attribute.
   */
  trackPromise<T>(promise: PromiseLike<T>): Promise<T> {
    this.pendingPromises += 1;
    this.clearOutcomeState();
    if (this.layerMode !== undefined || this.buttonMode) {
      if (!this.loading) {
        this.nextReason = 'track';
        this.loading = true;
      }
    } else if (!this.active) {
      this.nextReason = 'track';
      this.active = true;
    }
    const wrapped = Promise.resolve(promise);
    wrapped.then(
      (value) => this.finishTracked({ status: 'fulfilled', value }),
      (reason: unknown) => this.finishTracked({ status: 'rejected', reason }),
    );
    return wrapped;
  }

  private batchFailed = false;

  private finishTracked(result: WarSpinnerSettled): void {
    this.pendingPromises = Math.max(0, this.pendingPromises - 1);
    this.lastSettled = result;
    if (result.status === 'rejected') this.batchFailed = true;
    this.revision += 1;
    this.emit('settle', { result, pending: this.pendingPromises });
    if (this.pendingPromises > 0) return;
    const failed = this.batchFailed;
    this.batchFailed = false;
    if (this.trackOutcome)
      void this.showOutcome(failed ? 'error' : 'success');
    else void this.hide('settled');
  }

  /** Morphs the spinner into a check or a cross with an optional message, then hides it after `outcomeDuration`. */
  showOutcome(outcome: WarSpinnerOutcome, message?: string): Promise<void> {
    const kind = enumOr(outcome, OUTCOMES, undefined);
    if (kind === undefined) return this.updateComplete.then(() => undefined);
    this.outcomeMessage = message;
    this.outcome = kind;
    this.outcomeStamp += 1;
    if (kind === 'success') this.attempts = 0;
    if (!this.active) {
      this.nextReason = 'outcome';
      this.active = true;
    }
    return this.updateComplete.then(() => undefined);
  }

  /** Ends the outcome early and hides the spinner. */
  dismissOutcome(): Promise<void> {
    return this.hide('dismiss');
  }

  private clearOutcomeState(): void {
    this.clearTimer('outcome');
    if (this.outcome) this.outcome = undefined;
    if (this.outcomeMessage !== undefined) this.outcomeMessage = undefined;
  }

  private get resolvedOutcome(): WarSpinnerOutcome | undefined {
    return enumOr(this.outcome, OUTCOMES, undefined);
  }

  private armOutcome(): void {
    this.clearTimer('outcome');
    if (!this.resolvedOutcome || !this.isConnected || this.retryAvailable) return;
    const duration = clamp(this.outcomeDuration, 0, 600000, DEFAULT_OUTCOME_MS);
    if (duration > 0)
      this.setTimer('outcome', duration, () => void this.hide('outcome'));
  }

  private get retryLimit(): number {
    return typeof this.maxRetries === 'number' &&
      Number.isFinite(this.maxRetries) &&
      this.maxRetries >= 0
      ? Math.floor(this.maxRetries)
      : Number.POSITIVE_INFINITY;
  }

  /** Retries used since the last success. */
  get retryCount(): number {
    return this.attempts;
  }

  /** True while the error outcome offers a retry. */
  get retryAvailable(): boolean {
    return (
      this.retryable &&
      this.resolvedOutcome === 'error' &&
      this.attempts < this.retryLimit
    );
  }

  /** Requests another run: raises the cancelable `war-retry` event, then restarts the spinner. Returns false when not allowed or cancelled. */
  retry(): boolean {
    if (this.retrying || !this.retryAvailable) return false;
    this.retrying = true;
    try {
      const attempt = this.attempts + 1;
      const proceed = this.emit(
        'retry',
        { attempt, maxRetries: this.retryLimit },
        { cancelable: true },
      );
      if (!proceed) return false;
      this.attempts = attempt;
      this.clearOutcomeState();
      this.activeSince = Date.now();
      this.resetEscalation();
      this.active = true;
      this.revision += 1;
      this.syncSchedule();
      return true;
    } finally {
      this.retrying = false;
    }
  }

  /** Snapshot of the tracked tasks. */
  get tasks(): readonly WarSpinnerTask[] {
    const now = Date.now();
    const after = clamp(this.slowAfter, 0, 3600000, DEFAULT_SLOW_AFTER_MS);
    return [...this.taskMap.values()].map((task) => ({
      ...task,
      slow: task.state === 'running' && now - task.startedAt >= after,
    }));
  }

  /** Combined progress, counts and the names of failed and slow tasks. */
  get taskSummary(): WarSpinnerTaskSummary {
    return summarizeTasks(this.tasks);
  }

  /** Starts tracking a task and shows the spinner; returns false for an empty or duplicate name. */
  addTask(name: string): boolean {
    if (typeof name !== 'string' || name === '') return false;
    const all = [...this.taskMap.values()];
    if (all.length > 0 && all.every((task) => task.state !== 'running')) {
      this.clearTaskTimers();
      this.taskMap.clear();
    }
    if (this.taskMap.has(name)) return false;
    this.taskMap.set(name, {
      name,
      state: 'running',
      startedAt: Date.now(),
      slow: false,
    });
    this.armTaskTimer(name);
    this.clearOutcomeState();
    if (!this.active) {
      this.nextReason = 'tasks';
      this.active = true;
    }
    this.tasksChanged();
    return true;
  }

  /** Marks a running task as done; returns false for an unknown or finished task. */
  completeTask(name: string, result?: unknown): boolean {
    return this.finishTask(name, 'done', result);
  }

  /** Marks a running task as failed; its name is listed in the summary. */
  failTask(name: string, reason?: unknown): boolean {
    return this.finishTask(name, 'failed', reason);
  }

  private finishTask(
    name: string,
    state: 'done' | 'failed',
    result: unknown,
  ): boolean {
    const task = this.taskMap.get(name);
    if (!task || task.state !== 'running') return false;
    task.state = state;
    task.endedAt = Date.now();
    task.result = result;
    this.clearTimer(`task:${name}`);
    this.tasksChanged();
    const summary = this.taskSummary;
    if (summary.running === 0) {
      if (summary.failed.length > 0)
        void this.showOutcome(
          'error',
          `${this.errorMessage}: ${summary.failed.join(', ')}`,
        );
      else void this.hide('tasks');
    }
    return true;
  }

  private armTaskTimer(name: string): void {
    const task = this.taskMap.get(name);
    if (!task || task.state !== 'running' || !this.isConnected) return;
    const after = clamp(this.slowAfter, 0, 3600000, DEFAULT_SLOW_AFTER_MS);
    this.setTimer(
      `task:${name}`,
      Math.max(0, after - (Date.now() - task.startedAt)),
      () => this.tasksChanged(),
    );
  }

  private armTaskTimers(): void {
    for (const name of this.taskMap.keys()) this.armTaskTimer(name);
  }

  private clearTaskTimers(): void {
    for (const name of this.taskMap.keys()) this.clearTimer(`task:${name}`);
  }

  private tasksChanged(): void {
    const summary = this.taskSummary;
    this.determinate = true;
    this.min = 0;
    this.max = 100;
    this.value = Math.round(summary.progress * 100);
    this.revision += 1;
    this.emit('taskchange', summary);
  }

  /** Estimated milliseconds left for the determinate progress, never negative; undefined when unknown. */
  get eta(): number | undefined {
    if (!this.determinate) return undefined;
    try {
      const estimate = (this.etaEstimator ?? defaultEtaEstimator)(
        this.samples,
        Date.now(),
      );
      return typeof estimate === 'number' && Number.isFinite(estimate)
        ? Math.max(0, estimate)
        : undefined;
    } catch {
      return undefined;
    }
  }

  /** Removes the state stored under `persistKey`. */
  clearPersistedState(): void {
    if (this.persistedKey) clearPersisted(this.persistedKey);
    else if (this.persistKey) clearPersisted(this.persistKey);
    this.persistedKey = undefined;
  }

  private setTimer(name: string, delay: number, run: () => void): void {
    this.clearTimer(name);
    this.timers.set(
      name,
      setTimeout(() => {
        this.timers.delete(name);
        run();
      }, delay),
    );
  }

  private clearTimer(name: string): void {
    const id = this.timers.get(name);
    if (id !== undefined) clearTimeout(id);
    this.timers.delete(name);
  }

  private clearTimers(): void {
    for (const id of this.timers.values()) clearTimeout(id);
    this.timers.clear();
  }

  private hasUpdatedOnce = false;
  private scheduled = false;
  private firedSteps = new Set<WarSpinnerEscalationStep>();
  private timeoutFired = false;

  private resetEscalation(): void {
    this.firedSteps.clear();
    this.timeoutFired = false;
    this.escalationIndex = -1;
  }

  private get resolvedSteps(): WarSpinnerEscalationStep[] {
    return this.escalation
      ? normalizeSteps(this.escalationSteps ?? DEFAULT_ESCALATION_STEPS)
      : [];
  }

  private get escalationMessage(): string {
    const steps = this.resolvedSteps;
    for (let index = Math.min(this.escalationIndex, steps.length - 1); index >= 0; index -= 1) {
      const message = steps[index]?.message;
      if (message) return message;
    }
    return '';
  }

  /** Schedules the timeout and the escalation steps from the moment the spinner showed. */
  private syncSchedule(): void {
    for (const name of [...this.timers.keys()])
      if (name === 'timeout' || name.startsWith('esc:')) this.clearTimer(name);
    if (
      !this.presented ||
      !this.isConnected ||
      this.pageHidden ||
      this.activeSince === undefined
    )
      return;
    const since = this.activeSince;
    const elapsed = (): number => Date.now() - since;
    if (
      typeof this.timeout === 'number' &&
      this.timeout > 0 &&
      Number.isFinite(this.timeout) &&
      !this.timeoutFired
    ) {
      this.setTimer('timeout', Math.max(0, this.timeout - elapsed()), () => {
        this.timeoutFired = true;
        this.emit('timeout', { reason: 'timeout', elapsed: elapsed() });
      });
    }
    this.resolvedSteps.forEach((step, index) => {
      if (this.firedSteps.has(step)) return;
      this.setTimer(`esc:${index}`, Math.max(0, step.after - elapsed()), () => {
        this.firedSteps.add(step);
        this.escalationIndex = Math.max(this.escalationIndex, index);
        this.emit('escalate', {
          step,
          index,
          elapsed: elapsed(),
          message: step.message,
        });
      });
    });
  }

  /** Feeds the requested state through `delay` and `minDuration`. */
  private syncGate(): void {
    if (!this.isConnected) return;
    const delay = this.resolvedOutcome === undefined ? sanitizeMs(this.delay) : 0;
    this.gate.request(this.requested, delay, sanitizeMs(this.minDuration));
  }

  private get cancelVisible(): boolean {
    return (
      this.presented &&
      this.cancelable &&
      (sanitizeMs(this.cancelDelay) <= 0 || this.cancelReady)
    );
  }

  private syncCancel(changed: PropertyValues): void {
    if (
      !changed.has('presented') &&
      !changed.has('cancelable') &&
      !changed.has('cancelDelay')
    )
      return;
    this.clearTimer('cancel');
    if (this.cancelReady) this.cancelReady = false;
    if (!this.presented && this.cancelSent) this.cancelSent = false;
    const delay = sanitizeMs(this.cancelDelay);
    if (this.presented && this.cancelable && delay > 0)
      this.setTimer('cancel', delay, () => {
        this.cancelReady = true;
      });
  }

  /** Reveals the slow-operation hint once `spinning` has lasted `show-elapsed-after-ms`. */
  private syncSlowHint(changed?: PropertyValues): void {
    const after = this.showElapsedAfterMs;
    const enabled =
      typeof after === 'number' &&
      Number.isFinite(after) &&
      after >= 0 &&
      this.spinning &&
      this.presented &&
      this.isConnected;
    if (!enabled) {
      this.clearTimer('slow-hint');
      this.slowHintStartedAt = undefined;
      this.slowHintRemainingMs = undefined;
      if (this.slowHintShown) this.slowHintShown = false;
      return;
    }
    if (this.slowHintShown) {
      if (changed?.has('showElapsedAfterMs')) {
        this.slowHintShown = false;
        this.slowHintRemainingMs = undefined;
      } else {
        return;
      }
    }
    if (this.pageHidden) {
      if (this.timers.has('slow-hint') && this.slowHintStartedAt !== undefined) {
        const base = this.slowHintRemainingMs ?? after;
        this.slowHintRemainingMs = Math.max(
          0,
          base - (Date.now() - this.slowHintStartedAt),
        );
        this.clearTimer('slow-hint');
      }
      return;
    }
    if (changed?.has('showElapsedAfterMs')) {
      this.slowHintRemainingMs = undefined;
      this.clearTimer('slow-hint');
    }
    if (!this.timers.has('slow-hint')) {
      const delay = this.slowHintRemainingMs ?? after;
      this.slowHintStartedAt = Date.now();
      this.slowHintRemainingMs = delay;
      this.setTimer('slow-hint', delay, () => {
        this.slowHintStartedAt = undefined;
        this.slowHintRemainingMs = undefined;
        this.slowHintShown = true;
      });
    }
  }

  /** Emits `war-spinner-stall` once if `spinning` remains active past `stallTimeoutMs` without progress. */
  private syncStallTimer(changed?: PropertyValues): void {
    const timeout = this.stallTimeoutMs;
    const enabled =
      typeof timeout === 'number' &&
      Number.isFinite(timeout) &&
      timeout > 0 &&
      this.spinning &&
      this.presented &&
      !this.paused &&
      this.resolvedOutcome === undefined &&
      this.isConnected;
    if (!enabled) {
      this.clearTimer('stall');
      this.stallStartedAt = undefined;
      this.stallRemainingMs = undefined;
      this.stallFired = false;
      this.lastStallValue = undefined;
      return;
    }
    if (this.pageHidden) {
      if (this.timers.has('stall') && this.stallStartedAt !== undefined) {
        const base = this.stallRemainingMs ?? timeout;
        this.stallRemainingMs = Math.max(
          0,
          base - (Date.now() - this.stallStartedAt),
        );
        this.clearTimer('stall');
      }
      return;
    }
    const currentValue = this.isProgress ? this.resolvedValue : undefined;
    const valueAdvanced =
      currentValue !== undefined &&
      this.lastStallValue !== undefined &&
      currentValue !== this.lastStallValue;
    this.lastStallValue = currentValue;
    if (valueAdvanced || changed?.has('stallTimeoutMs')) {
      this.stallFired = false;
      this.stallRemainingMs = undefined;
      this.clearTimer('stall');
    }
    if (this.stallFired || this.timers.has('stall')) return;
    const delay = this.stallRemainingMs ?? timeout;
    this.stallStartedAt = Date.now();
    this.stallRemainingMs = delay;
    this.setTimer('stall', delay, () => {
      this.stallStartedAt = undefined;
      this.stallRemainingMs = undefined;
      this.stallFired = true;
      const elapsedMs =
        this.activeSince !== undefined
          ? Math.max(0, Date.now() - this.activeSince)
          : timeout;
      this.emit<WarSpinnerStallDetail>('spinner-stall', {
        elapsedMs,
        value: this.isProgress ? this.resolvedValue : undefined,
      });
    });
  }

  private readonly handleCancel = (): void => {
    if (!this.cancelVisible || this.cancelSent) return;
    this.cancelSent = true;
    this.restoreAfterCancel = true;
    this.emit<WarSpinnerCancelDetail>('cancel', {
      elapsed:
        this.activeSince === undefined ? 0 : Date.now() - this.activeSince,
    });
  };

  private readonly handleKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (!this.cancelVisible || this.cancelSent) return;
    event.preventDefault();
    event.stopPropagation();
    this.handleCancel();
  };

  /** Listens for `Escape` on the document while the cancel button is visible. */
  private listenForEscape(enabled: boolean): void {
    if (enabled) {
      if (this.escapeDocument) return;
      this.escapeDocument = this.ownerDocument;
      this.escapeDocument.addEventListener('keydown', this.handleKeydown, {
        capture: true,
      });
    } else if (this.escapeDocument) {
      this.escapeDocument.removeEventListener('keydown', this.handleKeydown, {
        capture: true,
      });
      this.escapeDocument = undefined;
    }
  }

  private deepActiveElement(doc: Document): HTMLElement | undefined {
    let active: Element | null = doc.activeElement;
    while (active?.shadowRoot?.activeElement)
      active = active.shadowRoot.activeElement;
    return active instanceof HTMLElement ? active : undefined;
  }

  /** Remembers the focused element when the spinner shows and gives focus back after a cancel. */
  private syncFocus(changed: PropertyValues): void {
    if (!changed.has('presented')) return;
    if (this.presented) {
      const active = this.deepActiveElement(this.ownerDocument);
      this.trigger =
        active && !this.contains(active) && active !== this.ownerDocument.body
          ? active
          : undefined;
      this.restoreAfterCancel = false;
      return;
    }
    const trigger = this.trigger;
    const restore = this.restoreAfterCancel;
    this.trigger = undefined;
    this.restoreAfterCancel = false;
    if (restore && trigger?.isConnected) trigger.focus();
  }

  private get announces(): boolean {
    return this.announce && !this.decorative && this.size !== 'xs';
  }

  /** Speaks the start text, the 25/50/75% milestones and the completion text through the live region. */
  private syncAnnounce(): void {
    if (!this.announces || this.pageHidden) {
      this.announcer.dispose();
      if (!this.announces) {
        this.startSpoken = false;
        this.milestoneSpoken = 0;
        this.completionSpoken = false;
      }
      return;
    }
    const interval = clamp(
      this.announceIntervalMs,
      0,
      600000,
      DEFAULT_ANNOUNCE_INTERVAL_MS,
    );
    const complete = (): void => {
      if (this.completionSpoken) return;
      this.completionSpoken = true;
      this.announcer.sayNow(this.completionMessage);
    };
    if (!this.presented || !this.spinning) {
      const wasPending = this.announcer.startPending;
      this.announcer.cancelStart();
      if (!this.presented && this.startSpoken && !wasPending) complete();
      this.startSpoken = false;
      this.milestoneSpoken = 0;
      return;
    }
    if (!this.startSpoken) {
      this.startSpoken = true;
      this.completionSpoken = false;
      this.milestoneSpoken = 0;
      this.announcer.scheduleStart(
        this.labelText || this.strings.loadingLabel,
        interval,
      );
    }
    if (!this.isProgress || this.completionSpoken) return;
    const percent = this.fraction * 100;
    if (percent >= 100) {
      complete();
      return;
    }
    const step = milestoneFor(percent);
    if (step > this.milestoneSpoken) {
      this.milestoneSpoken = step;
      this.announcer.say(this.ariaValueText, interval);
    }
  }

  private warnUsage(): void {
    if (!isSpinnerDevEnvironment()) return;
    const devOn = WarSpinner.development || isDevMode();
    const diagOn = WarSpinner.diagnosticsEnabled;
    if (!devOn && !diagOn) return;
    const record = (code: string, message: string): void => {
      if (this.warned.has(code)) return;
      this.warned.add(code);
      this.diagnosticMessages.push(message);
      if (devOn) devWarn('war-spinner', message, true);
      if (diagOn) {
        this.emit<WarSpinnerDiagnosticsEventDetail>('spinner-diagnostics', {
          code,
          message,
          warnings: [...this.diagnosticMessages],
        });
      }
    };
    const findings = validateSpinnerConfig({
      type: this.type,
      mode: this.resolvedMode,
      size: this.size,
      value: this.value,
      hasValueAttr: this.hasAttribute('value'),
      determinate: this.determinate,
      blockInteraction: this.blockInteraction,
      hasBlockInteractionAttr: this.hasAttribute('block-interaction'),
      stallTimeoutMs: this.stallTimeoutMs,
      hasStallTimeoutAttr: this.hasAttribute('stall-timeout-ms'),
      decorative: this.decorative,
      cancelable: this.cancelable,
      announce: this.announce,
      roleMode: this.roleMode,
    });
    for (const finding of findings) {
      record(finding.code, finding.message);
    }
    const hasExplicitLabel =
      (this.hasAttribute('label') && this.label.trim() !== '') ||
      (!this.hasAttribute('label') && this.label.trim() !== '' && this.label !== 'Loading') ||
      Boolean(this.userAriaLabel?.trim()) ||
      Boolean(this.ariaLabelledby?.trim()) ||
      this.resolvedOutcome !== undefined ||
      this.stageInfo !== undefined;
    if (!this.decorative && this.roleMode !== 'none' && !this.wrapped && !hasExplicitLabel)
      record('missing-label', 'standalone spinner has no explicit label; set `label`, `aria-label`, `aria-labelledby`, or `decorative`.');
    this.warnLowContrast(record);
  }

  private warnLowContrast(once: (key: string, message: string) => void): void {
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    const hostStyle = view.getComputedStyle(this);
    const labelColor =
      hostStyle.getPropertyValue('--war-spinner-label-color').trim() ||
      (this.renderRoot.querySelector('.label')
        ? view.getComputedStyle(this.renderRoot.querySelector('.label') as Element).color
        : '');
    const surfaceBg =
      hostStyle.getPropertyValue('--war-spinner-backdrop-color').trim() ||
      this.backdropColor?.trim() ||
      (this.parentElement
        ? view.getComputedStyle(this.parentElement).backgroundColor
        : '');
    const labelRatio = contrastRatio(labelColor, surfaceBg);
    if (labelRatio !== undefined && labelRatio < 4.5) {
      once(
        'low-contrast-label',
        `custom label contrast (${labelRatio.toFixed(2)}:1) is below the 4.5:1 WCAG AA minimum.`,
      );
    }
    const indicatorColor = hostStyle.getPropertyValue('--war-spinner-color').trim();
    const indicatorRatio = contrastRatio(indicatorColor, surfaceBg);
    if (indicatorRatio !== undefined && indicatorRatio < 3) {
      once(
        'low-contrast-indicator',
        `custom indicator contrast (${indicatorRatio.toFixed(2)}:1) is below the 3:1 WCAG AA minimum.`,
      );
    }
  }

  /** The element a layer covers: the viewport body, this wrapper, or `target` / the parent. */
  private resolveContainer(mode: LayerMode): Element | undefined {
    if (mode === 'fullscreen') return this.ownerDocument.body ?? undefined;
    if (mode === 'wrap') return this;
    const target = this.target;
    if (target instanceof Element) return target;
    if (typeof target === 'string' && target.trim() !== '') {
      try {
        const found = this.ownerDocument.querySelector(target.trim());
        if (found) return found;
      } catch {
        // An invalid selector falls back to the parent.
      }
    }
    return this.parentElement ?? undefined;
  }

  private get usesRect(): boolean {
    const mode = this.layerMode;
    if (mode !== 'overlay') return false;
    const container = this.resolveContainer(mode);
    return container !== undefined && container !== this.parentElement;
  }

  private coveredElements(mode: LayerMode, container: Element | undefined): Element[] {
    const own = Array.from(this.children).filter(
      (child) => !child.hasAttribute('slot'),
    );
    if (mode === 'wrap' || !container || container === this) return own;
    if (!container.contains(this)) return [container];
    return [...siblingsUpTo(this, container), ...own];
  }

  private coverState:
    | {
        mode: LayerMode;
        container: Element | undefined;
        covered: Element[];
        block: boolean;
      }
    | undefined;

  /** Marks the covered region busy, makes it inert while blocking and keeps the layer aligned to its container. */
  private syncCover(): void {
    const mode = this.layerMode;
    if (!this.presented || mode === undefined || !this.isConnected) {
      this.releaseCover();
      return;
    }
    const container = this.resolveContainer(mode);
    const block = this.blockInteraction !== false;
    const covered = this.coveredElements(mode, container);
    const previous = this.coverState;
    if (
      previous &&
      previous.mode === mode &&
      previous.container === container &&
      previous.block === block &&
      previous.covered.length === covered.length &&
      previous.covered.every((element, index) => element === covered[index])
    )
      return;
    this.coverState = { mode, container, covered, block };
    this.setBusy(mode === 'wrap' ? undefined : container);
    const inFlow = mode === 'overlay' && container === this.parentElement;
    this.setPositioned(
      inFlow && this.autoPositionParent !== false
        ? (container as HTMLElement)
        : undefined,
    );
    const layer = this.renderRoot.querySelector('.layer');
    if (layer) {
      const height =
        mode === 'overlay' && container
          ? (container.getBoundingClientRect?.().height ?? 0)
          : 0;
      layer.toggleAttribute('data-compact-overlay', height > 0 && height < 120);
    }
    this.trackRect(
      mode === 'overlay' && container && container !== this.parentElement
        ? container
        : undefined,
    );
    if (block) this.inertScope.apply(covered, this.ownerDocument);
    else this.inertScope.release();
  }

  private releaseCover(restoreFocus = true): void {
    this.renderRoot
      .querySelector('.layer')
      ?.removeAttribute('data-compact-overlay');
    if (!this.coverState && !this.inertScope.active) return;
    this.coverState = undefined;
    this.inertScope.release(restoreFocus);
    this.setBusy(undefined);
    this.setPositioned(undefined);
    this.trackRect(undefined);
  }

  private setBusy(element: Element | undefined): void {
    if (this.busyTarget === element) return;
    if (this.busyTarget) {
      if (this.busyPrevious === null) this.busyTarget.removeAttribute('aria-busy');
      else this.busyTarget.setAttribute('aria-busy', this.busyPrevious);
    }
    this.busyTarget = element;
    if (element) {
      this.busyPrevious = element.getAttribute('aria-busy');
      element.setAttribute('aria-busy', 'true');
    }
  }

  /** A static container becomes `position: relative` so the layer can fill it; the inline style is restored afterwards. */
  private setPositioned(element: HTMLElement | undefined): void {
    if (this.positioned?.element === element) return;
    if (this.positioned) this.positioned.element.style.position = this.positioned.previous;
    this.positioned = undefined;
    if (!element) return;
    const position = this.ownerDocument.defaultView?.getComputedStyle(element).position;
    if (position && position !== 'static') return;
    this.positioned = { element, previous: element.style.position };
    element.style.position = 'relative';
  }

  /** Keeps a layer for a container elsewhere on the page aligned during scroll and resize. */
  private trackRect(container: Element | undefined): void {
    this.rectCleanup?.();
    this.rectCleanup = undefined;
    if (!container) return;
    const view = this.ownerDocument.defaultView;
    if (!view) return;
    const update = (): void => {
      const rect = container.getBoundingClientRect();
      const rtl = view.getComputedStyle(this).direction === 'rtl';
      const width = this.ownerDocument.documentElement.clientWidth || view.innerWidth;
      this.setHostVar('--war-spinner-rect-top', `${rect.top}px`);
      this.setHostVar(
        '--war-spinner-rect-start',
        `${rtl ? width - rect.right : rect.left}px`,
      );
      this.setHostVar('--war-spinner-rect-inline', `${rect.width}px`);
      this.setHostVar('--war-spinner-rect-block', `${rect.height}px`);
      this.setHostVar(
        '--war-spinner-rect-radius',
        view.getComputedStyle(container).borderRadius || undefined,
      );
    };
    update();
    view.addEventListener('scroll', update, { capture: true, passive: true });
    view.addEventListener('resize', update);
    const observer =
      typeof ResizeObserver === 'function' ? new ResizeObserver(update) : undefined;
    observer?.observe(container);
    this.rectCleanup = () => {
      view.removeEventListener('scroll', update, { capture: true });
      view.removeEventListener('resize', update);
      observer?.disconnect();
      for (const name of [
        '--war-spinner-rect-top',
        '--war-spinner-rect-start',
        '--war-spinner-rect-inline',
        '--war-spinner-rect-block',
        '--war-spinner-rect-radius',
      ])
        this.setHostVar(name, undefined);
    };
  }

  private resolveButton(): HTMLElement | undefined {
    const target = this.target;
    if (target instanceof HTMLElement) return target;
    if (typeof target === 'string' && target.trim() !== '') {
      try {
        const found = this.ownerDocument.querySelector(target.trim());
        if (found instanceof HTMLElement) return found;
      } catch {
        // Ignore invalid selectors.
      }
    }
    const ancestor = this.closest('button, [role="button"], war-button');
    if (ancestor instanceof HTMLElement) return ancestor;
    const child = this.querySelector(':scope > button, :scope > [role="button"], :scope > war-button');
    if (child instanceof HTMLElement) return child;
    return undefined;
  }

  private get resolvedButtonLabelMode(): 'keep' | 'hide' | 'replace' {
    const raw = (this.labelWhileLoading ?? 'keep').trim();
    if (raw === '' || raw === 'keep') return 'keep';
    if (raw === 'hide') return 'hide';
    return 'replace';
  }

  private get resolvedButtonLoadingText(): string {
    const raw = (this.labelWhileLoading ?? '').trim();
    if (raw === '' || raw === 'keep' || raw === 'hide') return '';
    if (raw === 'replace' || raw === 'change') return this.labelText;
    return raw;
  }

  private syncButton(): void {
    if (!this.buttonMode || !this.presented || !this.isConnected) {
      this.pendingButtonWidth = undefined;
      this.buttonScope.release();
      return;
    }
    const button = this.resolveButton();
    if (!button || button === this) {
      this.pendingButtonWidth = undefined;
      this.buttonScope.release();
      return;
    }
    const mode = this.resolvedButtonLabelMode;
    this.buttonScope.apply(button, {
      preserveWidth: this.preserveWidth !== false,
      lockInlineSize: mode !== 'keep',
      width: this.pendingButtonWidth,
      hideSiblings: !this.wrapped && mode !== 'keep',
      owner: this,
    });
    this.pendingButtonWidth = undefined;
  }

  private resolveAnchor(): Element | undefined {
    const anchor = this.anchor;
    if (anchor instanceof Element) return anchor;
    if (typeof anchor === 'string' && anchor.trim() !== '') {
      try {
        return this.ownerDocument.querySelector(anchor.trim()) ?? undefined;
      } catch {
        return undefined;
      }
    }
    return undefined;
  }

  private setAnchorAssociation(element: Element | undefined): void {
    if (this.anchorTarget !== element) {
      if (this.anchorTarget) {
        if (this.anchorBusyPrevious === null)
          this.anchorTarget.removeAttribute('aria-busy');
        else this.anchorTarget.setAttribute('aria-busy', this.anchorBusyPrevious);
        if (
          this.anchorGeneratedId &&
          this.anchorTarget.id === this.anchorGeneratedId
        )
          this.anchorTarget.removeAttribute('id');
      }
      this.anchorTarget = element;
      this.anchorBusyPrevious = null;
      this.anchorGeneratedId = undefined;
      if (element) {
        this.anchorBusyPrevious = element.getAttribute('aria-busy');
        element.setAttribute('aria-busy', 'true');
        if (!element.id) {
          this.anchorGeneratedId = `war-spinner-anchor-${nextAnchorId++}`;
          element.id = this.anchorGeneratedId;
        }
      }
    }
    if (element?.id) this.setAttribute('aria-controls', element.id);
    else this.removeAttribute('aria-controls');
  }

  private syncAnchorTracking(): void {
    if (!this.hasAnchor || !this.isConnected) {
      this.releaseAnchor();
      return;
    }
    const view = this.ownerDocument.defaultView;
    const anchorEl = this.resolveAnchor();
    const visible = isAnchorVisible(anchorEl, view);
    if (!this.anchorObserver && typeof MutationObserver === 'function') {
      const root = this.ownerDocument.body ?? this.ownerDocument.documentElement;
      if (root) {
        this.anchorObserver = new MutationObserver(() => {
          const next = isAnchorVisible(
            this.resolveAnchor(),
            this.ownerDocument.defaultView,
          );
          if (next !== this.anchorAvailable || (next && this.resolveAnchor() !== this.anchorTarget))
            this.requestUpdate();
        });
        this.anchorObserver.observe(root, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['hidden', 'style', 'class', 'id'],
        });
      }
    }
    this.anchorCleanup?.();
    this.anchorCleanup = undefined;
    if (!visible || !anchorEl || !this.presented) {
      this.setAnchorAssociation(undefined);
      return;
    }
    this.setAnchorAssociation(anchorEl);
    if (!view) return;
    const updatePosition = (): void => {
      if (!isAnchorVisible(anchorEl, view)) {
        if (this.anchorAvailable) this.requestUpdate();
        return;
      }
      const width =
        this.ownerDocument.documentElement.clientWidth || view.innerWidth;
      const pos = computeAnchorPosition(
        anchorEl.getBoundingClientRect(),
        this.resolvedPlacement,
        this.resolvedDirection === 'rtl',
        width,
      );
      this.setHostVar('--war-spinner-anchor-top', `${pos.top}px`);
      this.setHostVar('--war-spinner-anchor-start', `${pos.start}px`);
      this.setHostVar('--war-spinner-anchor-transform', pos.transform);
    };
    updatePosition();
    view.addEventListener('scroll', updatePosition, { capture: true, passive: true });
    view.addEventListener('resize', updatePosition);
    const observer =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(updatePosition)
        : undefined;
    observer?.observe(anchorEl);
    this.anchorCleanup = () => {
      view.removeEventListener('scroll', updatePosition, { capture: true });
      view.removeEventListener('resize', updatePosition);
      observer?.disconnect();
      for (const name of [
        '--war-spinner-anchor-top',
        '--war-spinner-anchor-start',
        '--war-spinner-anchor-transform',
      ])
        this.setHostVar(name, undefined);
    };
  }

  private releaseAnchor(): void {
    this.anchorCleanup?.();
    this.anchorCleanup = undefined;
    this.anchorObserver?.disconnect();
    this.anchorObserver = undefined;
    this.setAnchorAssociation(undefined);
  }

  private get viewRoot(): ShadowRoot {
    return this.portal && this.portalRoot
      ? this.portalRoot
      : (this.shadowRoot ?? (this.renderRoot as ShadowRoot));
  }

  private syncPortal(): void {
    if (!this.portal || !this.isConnected) {
      this.teardownPortal();
      return;
    }
    const body = this.ownerDocument.body;
    if (!body) return;
    if (!this.portalHost) {
      const host = this.ownerDocument.createElement('div');
      host.setAttribute('data-war-spinner-portal', '');
      const root = host.attachShadow({ mode: 'open' });
      adoptStyles(root, (this.constructor as typeof WarSpinner).elementStyles);
      body.append(host);
      this.portalHost = host;
      this.portalRoot = root;
    } else if (this.portalHost.parentElement !== body) {
      body.append(this.portalHost);
    }
    this.syncPortalAttributes();
    if (this.portalRoot)
      render(this.portalTemplate, this.portalRoot, { host: this });
  }

  private syncPortalAttributes(): void {
    const host = this.portalHost;
    if (!host) return;
    for (const attr of [
      'size',
      'variant',
      'color',
      'theme',
      'data-resolved-theme',
      'data-war-theme',
      'data-layer',
      'data-idle',
      'data-anchored',
      'data-kind',
      'data-keep-motion',
      'data-reduced-motion',
      'inline',
      'gradient',
      'outcome',
      'print-mode',
      'dir',
      'lang',
      'aria-controls',
    ]) {
      const val = this.getAttribute(attr);
      if (val === null) host.removeAttribute(attr);
      else host.setAttribute(attr, val);
    }
    for (const name of this.hostVars) {
      const value = this.style.getPropertyValue(name);
      if (value) host.style.setProperty(name, value);
      else host.style.removeProperty(name);
    }
  }

  private teardownPortal(): void {
    if (this.portalRoot) render(nothing, this.portalRoot, { host: this });
    this.portalHost?.remove();
    this.portalHost = undefined;
    this.portalRoot = undefined;
  }

  private syncService(): void {
    const name = this.isConnected && this.name ? this.name : undefined;
    if (name === this.registeredName) return;
    this.unregister?.();
    this.unregister = undefined;
    this.registeredName = name;
    if (name) this.unregister = warSpinnerService.register(name, this);
  }

  /** Emits `war-show` / `war-hide` once per settled change, after it rendered. */
  private syncActive(): void {
    const active = this.presented;
    if (active === this.reported) return;
    const first = this.reported === undefined;
    this.reported = active;
    const reason = this.nextReason ?? (first ? 'mount' : 'property');
    this.nextReason = undefined;
    const now = Date.now();
    this.firedSteps.clear();
    this.timeoutFired = false;
    if (active) {
      this.activeSince ??= now;
      this.emit('show', { reason, elapsed: now - this.activeSince });
    } else {
      const elapsed = this.activeSince === undefined ? 0 : now - this.activeSince;
      this.activeSince = undefined;
      if (!first) this.emit('hide', { reason, elapsed });
    }
  }

  private syncStage(): void {
    const info = this.stageInfo;
    if (!info || info.stage.name === this.reportedStage) return;
    const names = normalizeStages(this.stages).map((stage) => stage.name);
    const before =
      this.reportedStage === undefined ? -1 : names.indexOf(this.reportedStage);
    const skipped =
      before >= 0 && info.index > before + 1
        ? names.slice(before + 1, info.index)
        : [];
    const previous = this.reportedStage;
    this.reportedStage = info.stage.name;
    this.emit('stagechange', {
      stage: info.stage.name,
      index: info.index,
      previous,
      total: info.total,
      skipped,
    });
  }

  private get stageInfo():
    | { stage: { name: string; label: string }; index: number; total: number; text: string }
    | undefined {
    const stages = normalizeStages(this.stages);
    const index = stages.findIndex((stage) => stage.name === this.currentStage);
    const stage = stages[index];
    if (!stage) return undefined;
    return {
      stage,
      index,
      total: stages.length,
      text: stageText(stage.label, index, stages.length),
    };
  }

  private syncPersist(changed: PropertyValues): void {
    const key = this.persist && this.persistKey ? this.persistKey : undefined;
    if (this.persistedKey !== undefined && this.persistedKey !== key) {
      clearPersisted(this.persistedKey);
      this.persistedKey = undefined;
    }
    if (!key || !this.isConnected) return;
    if (
      this.persistedKey !== key ||
      changed.has('active') ||
      changed.has('persist') ||
      changed.has('persistKey')
    ) {
      writePersisted(key, {
        active: this.active !== false,
        startedAt: this.activeSince ?? Date.now(),
      });
    }
    this.persistedKey = key;
  }

  private restoreDetail: { active: boolean; elapsed: number } | undefined;

  private restorePersisted(): void {
    if (!this.persist || !this.persistKey) return;
    const saved = readPersisted(this.persistKey);
    if (!saved) return;
    this.persistedKey = this.persistKey;
    this.nextReason = 'restore';
    this.active = saved.active;
    if (saved.active) {
      this.activeSince = saved.startedAt;
      this.restored = true;
    }
    this.restoreDetail = {
      active: saved.active,
      elapsed: saved.active ? Math.max(0, Date.now() - saved.startedAt) : 0,
    };
  }

  private applyConfigDefaults(): void {
    const provider = this.isConnected ? spinnerProviderValues(this) : undefined;
    const globalConfig = WarUIConfig.get() as {
      size?: string;
      variant?: string;
      color?: string;
      respectReducedMotion?: boolean;
    };
    this.applyingConfigDefaults = true;
    try {
      if (!this.explicitConfigProps.has('size')) {
        const nextSize = provider?.size ?? globalConfig.size ?? 'md';
        this.size = nextSize;
        this.appliedConfigValues.size = nextSize;
      }
      if (!this.explicitConfigProps.has('variant')) {
        const nextVariant = provider?.variant ?? globalConfig.variant ?? 'primary';
        this.variant = nextVariant;
        this.appliedConfigValues.variant = nextVariant;
      }
      if (!this.explicitConfigProps.has('color')) {
        const nextColor = provider?.color ?? globalConfig.color;
        this.color = nextColor;
        if (nextColor !== undefined) this.appliedConfigValues.color = nextColor;
        else delete this.appliedConfigValues.color;
      }
      if (!this.explicitConfigProps.has('respectReducedMotion')) {
        const nextMotion =
          provider?.respectReducedMotion ??
          globalConfig.respectReducedMotion ??
          true;
        this.respectReducedMotion = nextMotion;
        this.appliedConfigValues.respectReducedMotion = nextMotion ? '' : 'false';
      }
    } finally {
      this.applyingConfigDefaults = false;
    }
  }

  protected override willUpdate(changed: PropertyValues): void {
    this.applyConfigDefaults();
    if (changed.has('active') && this.hasUpdated) this.restored = false;
    if (!this.hasUpdated) this.restorePersisted();
    this.wrapped = this.hasWrappedContent();
    const mode = this.layerMode;
    if (mode) this.setAttribute('data-layer', mode);
    else this.removeAttribute('data-layer');
    this.toggleAttribute('data-wrapped', this.wrapped);
    this.anchorAvailable = this.hasAnchor
      ? isAnchorVisible(this.resolveAnchor(), this.ownerDocument.defaultView)
      : true;
    this.toggleAttribute('data-anchored', this.hasAnchor && mode === undefined);
    if (this.buttonMode && !this.buttonScope.target) {
      const btn = this.resolveButton();
      if (btn && btn !== this)
        this.pendingButtonWidth = this.buttonScope.capture(btn);
    }
    this.syncGate();
    this.toggleAttribute('data-idle', !this.presented);
    if (changed.has('active') || changed.has('presented'))
      this.escalationIndex = -1;
    if (
      this.determinate &&
      (changed.has('value') ||
        changed.has('min') ||
        changed.has('max') ||
        changed.has('determinate') ||
        changed.has('activeSegments'))
    )
      this.samples = pushSample(this.samples, {
        time: Date.now(),
        fraction: this.fraction,
      });
    if (changed.has('src')) this.imageFailed = false;
    if (changed.has('mode')) this.mode = normalizeSpinnerMode(this.mode);
    if (changed.has('variant'))
      this.variant = enumOr(this.variant, VARIANTS, 'primary');
    if (changed.has('color') && this.color != null)
      this.color = enumOr(this.color, COLORS, undefined);
    if (changed.has('theme')) {
      this.theme = parseTheme(this.theme);
      this.syncTheme();
    }
    if (changed.has('align') && this.align !== undefined && this.align !== null)
      this.align = enumOr(this.align, ALIGNS, undefined);
    if (changed.has('messages')) this.messageIndex = 0;
    this.syncGroupClock();
    this.applyLayout();
    if (changed.has('determinate') && this.hasUpdated && this.determinate) {
      this.settleFrom = this.currentAngle();
    }
    this.applySemantics();
    this.setAttribute('data-war-spinning', String(this.running));
    this.setAttribute('data-war-mode', this.resolvedMode);
    this.setAttribute('data-war-variant', enumOr(this.variant, VARIANTS, 'primary'));
    this.setAttribute('data-war-determinate', String(this.isProgress));
    this.toggleAttribute('data-page-hidden', this.pageHidden);
    this.toggleAttribute(
      'data-instant-transitions',
      WarUITestMode.instantTransitions,
    );
  }

  protected override updated(changed: PropertyValues): void {
    if (this.settleFrom !== undefined) {
      this.settle(this.settleFrom);
      this.settleFrom = undefined;
    }
    if (
      changed.has('active') ||
      changed.has('presented') ||
      changed.has('name') ||
      !this.hasUpdatedOnce
    )
      this.syncActive();
    this.syncCover();
    this.syncAnchorTracking();
    this.syncButton();
    this.syncPortal();
    this.syncCancel(changed);
    this.syncFocus(changed);
    this.syncSlowHint(changed);
    this.syncStallTimer(changed);
    this.listenForEscape(this.cancelVisible);
    this.syncAnnounce();
    this.warnUsage();
    this.hasUpdatedOnce = true;
    if (changed.has('name')) this.syncService();
    if (changed.has('determinate')) {
      if (this.reportedMode !== undefined && this.reportedMode !== this.determinate)
        this.emit('modechange', { determinate: this.determinate });
      this.reportedMode = this.determinate;
    }
    if (changed.has('currentStage') || changed.has('stages')) this.syncStage();
    if (changed.has('outcome') || changed.has('outcomeStamp'))
      this.armOutcome();
    if (
      changed.has('active') ||
      changed.has('presented') ||
      changed.has('timeout') ||
      changed.has('escalation') ||
      changed.has('escalationSteps') ||
      !this.scheduled
    ) {
      this.scheduled = true;
      this.syncSchedule();
    }
    if (changed.has('retryable') || changed.has('maxRetries')) this.armOutcome();
    this.syncPersist(changed);
    if (this.restoreDetail) {
      const detail = this.restoreDetail;
      this.restoreDetail = undefined;
      this.emit('restore', detail);
    }
    if (
      changed.has('type') ||
      changed.has('frames') ||
      changed.has('frameInterval') ||
      changed.has('spinning') ||
      changed.has('paused') ||
      changed.has('active') ||
      changed.has('presented') ||
      changed.has('src') ||
      changed.has('determinate') ||
      changed.has('segments')
    )
      this.syncTimer();
    if (
      changed.has('messages') ||
      changed.has('messageInterval') ||
      changed.has('presented') ||
      changed.has('paused') ||
      changed.has('outcome') ||
      !this.hasUpdatedOnce
    )
      this.syncMessageTimer();
  }

  /** Sets a custom property on the host and remembers it; `undefined` removes only what this element set. */
  private setHostVar(name: string, value: string | undefined): void {
    if (value !== undefined) {
      this.style.setProperty(name, value);
      this.portalHost?.style.setProperty(name, value);
      this.hostVars.add(name);
    } else if (this.hostVars.delete(name)) {
      this.style.removeProperty(name);
      this.portalHost?.style.removeProperty(name);
    }
  }

  /** Resolves `size` (preset or length), the label gap and the inline alignment onto the host. */
  private applyLayout(): void {
    const size = typeof this.size === 'string' ? this.size.trim() : '';
    const length = (WAR_SIZES as readonly string[]).includes(size)
      ? undefined
      : parseLength(size);
    if (length === undefined && !(WAR_SIZES as readonly string[]).includes(size))
      this.size = 'md';
    const relative = length?.endsWith('%') === true;
    this.toggleAttribute('data-relative', relative);
    this.setHostVar('--war-spinner-size', relative ? undefined : length);
    this.setHostVar('--war-spinner-relative-size', relative ? length : undefined);
    this.setHostVar('--war-spinner-gap', parseLength(this.labelGap));
    this.setHostVar(
      '--war-spinner-valign',
      this.inline ? enumOr(this.verticalAlign, VERTICAL_ALIGNS, undefined) : undefined,
    );
  }

  private applySemantics(): void {
    this.writingRole = true;
    try {
      this.writeSemantics();
    } finally {
      this.writingRole = false;
    }
  }

  private resolveLabelledBy(): string {
    const raw = (this.ariaLabelledby ?? '').trim();
    if (!raw) {
      if (this.observedLabelIds !== '') {
        this.labelObserver?.disconnect();
        this.observedLabelIds = '';
      }
      return '';
    }
    const ids = raw.split(/\s+/).filter(Boolean);
    const root = this.getRootNode() as Document | ShadowRoot;
    const elements: Element[] = [];
    for (const id of ids) {
      const target =
        (typeof root.getElementById === 'function'
          ? root.getElementById(id)
          : null) ?? this.ownerDocument.getElementById(id);
      if (target) elements.push(target);
    }
    const signature = ids.join(' ');
    if (signature !== this.observedLabelIds && typeof MutationObserver === 'function') {
      this.labelObserver?.disconnect();
      this.observedLabelIds = signature;
      if (elements.length > 0) {
        this.labelObserver ??= new MutationObserver(() => {
          this.requestUpdate();
        });
        for (const el of elements) {
          this.labelObserver.observe(el, {
            characterData: true,
            childList: true,
            subtree: true,
          });
        }
      }
    }
    return elements
      .map((el) => el.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
  }

  /** Applies `role` (progressbar, status or none), the label and `aria-valuetext` template on top of the automatic semantics. */
  private applyRoleMode(): void {
    const mode = this.roleMode;
    const strip = (names: readonly string[]): void => {
      for (const name of names) this.removeAttribute(name);
    };
    const values = [
      'aria-valuemin',
      'aria-valuemax',
      'aria-valuenow',
      'aria-valuetext',
    ];
    const explicitName =
      this.bridgedLabelText || this.userAriaLabel?.trim() || undefined;
    if (mode === 'progressbar' && !this.isProgress && !this.stageInfo) {
      this.setAttribute('role', 'progressbar');
      this.setAttribute('aria-label', explicitName ?? this.progressName);
      this.autoAriaLabelSet = true;
      this.setAttribute('aria-valuemin', String(this.range.min));
      this.setAttribute('aria-valuemax', String(this.range.max));
      strip(['aria-valuenow', 'aria-valuetext']);
    } else if (mode === 'status' && !this.stageInfo) {
      this.setAttribute('role', 'status');
      strip(values);
    } else if (mode === 'none') {
      this.setAttribute('role', 'none');
      strip(['aria-label', ...values]);
      this.autoAriaLabelSet = false;
      return;
    }
    const template = (this.valueTextTemplate ?? '').trim();
    if (template === '' || this.stageInfo) return;
    const segmented = this.segmentCount > 0;
    const { min, max } = segmented
      ? { min: 0, max: this.segmentCount }
      : this.range;
    if (this.getAttribute('role') !== 'status' || !this.isProgress)
      this.setAttribute(
        'aria-valuetext',
        formatValueText(
          template,
          this.resolvedValue,
          min,
          max,
          this.formatter,
        ),
      );
  }

  private roleDescriptionSet = false;

  /** Sets `aria-roledescription` from `i18n` without touching the role itself. */
  private syncRoleDescription(): void {
    const role = this.getAttribute('role');
    const key =
      role === 'progressbar'
        ? 'progressRoleDescription'
        : role === 'status'
          ? 'statusRoleDescription'
          : undefined;
    const provider = this.isConnected ? spinnerProviderValues(this) : undefined;
    const text =
      key !== undefined &&
      (this.localizeRole ||
        hasOverride(key, WarUIConfig.get().i18n, provider?.i18n, this.i18n))
        ? this.strings[key].trim()
        : '';
    if (text !== '') {
      this.setAttribute('aria-roledescription', text);
      this.roleDescriptionSet = true;
    } else if (this.roleDescriptionSet) {
      this.removeAttribute('aria-roledescription');
      this.roleDescriptionSet = false;
    }
  }

  private writeSemantics(): void {
    const kind = this.resolvedKind;
    this.bridgedLabelText = this.resolveLabelledBy();
    const explicitName =
      this.bridgedLabelText || this.userAriaLabel?.trim() || undefined;
    if (this.isProgress) {
      const segmented = this.segmentCount > 0;
      this.setAttribute('role', 'progressbar');
      this.setAttribute('aria-label', explicitName ?? this.progressName);
      this.autoAriaLabelSet = !this.userAriaLabel?.trim();
      this.setAttribute('aria-valuemin', String(segmented ? 0 : this.range.min));
      this.setAttribute(
        'aria-valuemax',
        String(segmented ? this.segmentCount : this.range.max),
      );
      this.setAttribute('aria-valuenow', String(this.resolvedValue));
      this.setAttribute('aria-valuetext', this.ariaValueText);
    } else {
      this.setAttribute('role', 'status');
      for (const name of [
        'aria-valuemin',
        'aria-valuemax',
        'aria-valuenow',
        'aria-valuetext',
      ])
        this.removeAttribute(name);
      if (this.bridgedLabelText) {
        this.setAttribute('aria-label', this.bridgedLabelText);
        this.autoAriaLabelSet = true;
      } else if (this.userAriaLabel?.trim()) {
        this.setAttribute('aria-label', this.userAriaLabel.trim());
        this.autoAriaLabelSet = false;
      } else if (this.autoAriaLabelSet) {
        this.removeAttribute('aria-label');
        this.autoAriaLabelSet = false;
      }
    }
    const stage = this.stageInfo;
    if (stage) {
      const text = this.isProgress
        ? `${stage.text}: ${this.ariaValueText}`
        : stage.text;
      this.setAttribute('role', 'progressbar');
      this.setAttribute('aria-label', explicitName ?? this.progressName);
      this.autoAriaLabelSet = !this.userAriaLabel?.trim();
      if (!this.isProgress) {
        this.setAttribute('aria-valuemin', '1');
        this.setAttribute('aria-valuemax', String(stage.total));
        this.setAttribute('aria-valuenow', String(stage.index + 1));
      }
      this.setAttribute('aria-valuetext', text);
    }
    this.applyRoleMode();
    this.setAttribute(
      'aria-busy',
      String(this.presented && this.resolvedOutcome === undefined),
    );
    this.setAttribute('data-kind', kind);
    this.toggleAttribute('data-keep-motion', !this.respectReducedMotion);
    this.toggleAttribute('data-reduced-motion', this.reducedMotion);
    if (this.decorative) {
      for (const name of [
        'role',
        'aria-label',
        'aria-busy',
        'aria-valuemin',
        'aria-valuemax',
        'aria-valuenow',
        'aria-valuetext',
      ])
        this.removeAttribute(name);
      this.autoAriaLabelSet = false;
      this.setAttribute('aria-hidden', 'true');
    } else if (this.getAttribute('aria-hidden') === 'true') {
      this.removeAttribute('aria-hidden');
    }
    if (this.layerMode === 'wrap' || (this.buttonMode && this.resolveButton())) {
      for (const name of [
        'role',
        'aria-label',
        'aria-valuemin',
        'aria-valuemax',
        'aria-valuenow',
        'aria-valuetext',
        ...(this.buttonMode && this.resolveButton() ? ['aria-busy'] : []),
      ])
        this.removeAttribute(name);
      this.autoAriaLabelSet = false;
    }
    this.syncRoleDescription();
  }

  /** `completion-text` with its English default localized. */
  private get completionMessage(): string {
    const text = (this.completionText ?? '').trim();
    return text === '' || text === 'Complete'
      ? this.strings.completedLabel
      : this.completionText;
  }

  /** Cancel button text with its English default localized. */
  private get cancelText(): string {
    const text = (this.cancelLabel ?? '').trim();
    return text === '' || text === 'Cancel'
      ? this.strings.cancelLabel
      : this.cancelLabel;
  }

  /** Label with the paused state spelled out; the English default `Loading` is localized. */
  private get labelText(): string {
    const raw = (this.label ?? '').trim();
    const label = raw === 'Loading' ? this.strings.loadingLabel : raw;
    const state = this.paused ? (this.pausedText ?? '').trim() : '';
    return state ? (label ? `${label} (${state})` : state) : label;
  }

  /** Accessible name of a progress bar; the default `Loading` becomes the localized progress label. */
  private get progressName(): string {
    const raw = (this.label ?? '').trim();
    if (raw !== 'Loading') return this.labelText || this.strings.progressLabel;
    const state = this.paused ? (this.pausedText ?? '').trim() : '';
    const label = this.strings.progressLabel;
    return state ? `${label} (${state})` : label;
  }

  private get statusMessages(): { polite: string; assertive: string } {
    const outcome = this.resolvedOutcome;
    if (outcome === 'error')
      return { polite: '', assertive: this.outcomeMessage ?? this.errorMessage };
    if (outcome === 'success')
      return { polite: this.outcomeMessage ?? this.successMessage, assertive: '' };
    const parts = [
      this.escalationMessage,
      this.stageInfo?.text ?? '',
      taskSummaryText(this.taskSummary),
      this.restored ? 'Loading restored' : '',
    ].filter((part) => part !== '');
    return { polite: parts.join(' · '), assertive: '' };
  }

  private get hasLiveRegions(): boolean {
    return (
      this.escalation ||
      this.resolvedOutcome !== undefined ||
      this.trackOutcome ||
      this.persist ||
      this.taskMap.size > 0 ||
      normalizeStages(this.stages).length > 0
    );
  }

  private renderMark() {
    const success = this.resolvedOutcome === 'success';
    return html`<svg
      part="mark"
      class="mark"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      ><path d=${success ? 'M5 12.5l4.5 4.5L19 7.5' : 'M6 6l12 12M18 6L6 18'}
    /></svg>`;
  }

  /** True when the user asked for less motion and `respect-reduced-motion` has not been turned off. */
  private get reducedMotion(): boolean {
    if (!this.respectReducedMotion) return false;
    if (this.motionQuery && this.motionReduced) return true;
    return (
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      )?.matches ?? false
    );
  }

  /** Current rotation in degrees of the turning ring, in `[-90, 270)`. */
  private currentAngle(): number | undefined {
    const ring = this.viewRoot.querySelector('.ring.turning');
    if (!ring) return undefined;
    const transform = this.ownerDocument.defaultView?.getComputedStyle(ring)
      .transform;
    const match = /^matrix\(([^)]+)\)$/.exec(transform ?? '');
    const [a, b] = (match?.[1] ?? '').split(',').map(Number);
    if (a === undefined || b === undefined || !Number.isFinite(a + b))
      return undefined;
    const degrees = (Math.atan2(b, a) * 180) / Math.PI;
    return ((((degrees + 90) % 360) + 360) % 360) - 90;
  }

  /** Eases the ring from where it was turning to the start of the filled arc. */
  private settle(from: number): void {
    const ring = this.viewRoot.querySelector('.ring');
    const duration = this.resolvedTransition;
    if (
      !ring ||
      !duration ||
      this.reducedMotion ||
      WarUITestMode.instantTransitions
    )
      return;
    if (typeof ring.animate !== 'function') return;
    ring.animate(
      [{ transform: `rotate(${from}deg)` }, { transform: 'rotate(270deg)' }],
      { duration, easing: 'ease-out' },
    );
  }

  private stopTimer(): void {
    if (this.timer !== undefined) clearInterval(this.timer);
    this.timer = undefined;
  }

  private get resolvedCycleMs(): number {
    const speed = clamp(this.speed, 0.1, 10, 1);
    const baseDuration =
      typeof this.duration === 'number' &&
      Number.isFinite(this.duration) &&
      this.duration > 0
        ? clamp(this.duration, 16, 600000)
        : undefined;
    return Math.round((baseDuration ?? DEFAULT_DURATION_MS) / speed);
  }

  private syncGroupClock(): void {
    const next =
      this.isConnected && this.presented && this.running
        ? this.syncGroup?.trim() || undefined
        : undefined;
    if (this.activeSyncGroup && this.activeSyncGroup !== next) {
      leaveSyncGroup(this, this.activeSyncGroup);
      this.activeSyncGroup = undefined;
    }
    if (!next) {
      this.syncOffsetMs = 0;
      return;
    }
    if (this.activeSyncGroup !== next) {
      this.activeSyncGroup = next;
      const elapsed = joinSyncGroup(this, next);
      const cycle = this.resolvedCycleMs;
      this.syncOffsetMs = cycle > 0 ? elapsed % cycle : 0;
    }
  }

  private get resolvedMessages(): string[] {
    return parseMessages(this.messages);
  }

  /** Currently displayed rotating tip message, or `undefined` when empty or hidden. */
  get currentMessage(): string | undefined {
    const list = this.resolvedMessages;
    if (list.length === 0 || !this.presented || this.resolvedOutcome !== undefined)
      return undefined;
    return list[this.messageIndex % list.length];
  }

  private stopMessageTimer(): void {
    if (this.messageTimer !== undefined) clearInterval(this.messageTimer);
    this.messageTimer = undefined;
  }

  private syncMessageTimer(): void {
    this.stopMessageTimer();
    const list = this.resolvedMessages;
    if (
      list.length <= 1 ||
      !this.presented ||
      this.paused ||
      this.pageHidden ||
      !this.isConnected ||
      this.resolvedOutcome !== undefined
    ) {
      return;
    }
    const interval = clamp(
      this.messageInterval,
      MIN_MESSAGE_INTERVAL_MS,
      600000,
      DEFAULT_MESSAGE_INTERVAL_MS,
    );
    this.messageTimer = setInterval(() => {
      const items = this.resolvedMessages;
      if (items.length <= 1) return;
      const currentIndex = this.messageIndex % items.length;
      const previous = items[currentIndex];
      const nextIndex = (currentIndex + 1) % items.length;
      const message = items[nextIndex] as string;
      this.messageIndex = nextIndex;
      this.emit<WarSpinnerMessageChangeDetail>('spinner-message-change', {
        message,
        index: nextIndex,
        previous,
        total: items.length,
      });
    }, interval);
  }

  private get resolvedFrames(): readonly string[] {
    return resolveFrames(this.frames);
  }

  private syncTimer(): void {
    this.stopTimer();
    if (
      this.resolvedKind !== 'text' ||
      !this.running ||
      this.pageHidden ||
      this.reducedMotion ||
      !this.isConnected
    ) {
      return;
    }
    const interval = clamp(this.frameInterval, 16, 5000, 80);
    this.timer = setInterval(() => {
      this.frame = (this.frame + 1) % this.resolvedFrames.length;
    }, interval);
  }

  private readonly handleImageError = (): void => {
    this.imageFailed = true;
  };

  private readonly handleSlotChange = (): void => {
    this.artworkVersion += 1;
    this.syncTimer();
  };

  private get context(): SpinnerContext {
    const frames = this.resolvedFrames;
    const count = boundedInt(this.orbits, 1, 3, 2);
    return {
      dotCount: boundedInt(this.dotCount, 3, 12, 3),
      dotMotion: enumOr(this.dotMotion, DOT_MOTIONS, 'bounce'),
      barCount: boundedInt(this.barCount, 1, 12, 5),
      barWidth: clamp(this.barWidth, 2, 30, 12),
      phaseDelay: boundedInt(this.phaseDelay, 0, 1000, 120),
      barLayout: enumOr(this.barLayout, BAR_LAYOUTS, 'linear'),
      rippleCount: boundedInt(this.rippleCount, 1, 5, 2),
      interval: boundedInt(this.interval, 100, 10000, 800),
      orbits: count,
      orbitSpeeds: parseNumberList(this.orbitSpeeds, count, DEFAULT_ORBIT_SPEEDS),
      arcLength: clamp(this.arcLength, 0, 360, 90),
      strokeWidth: Math.min(
        clamp(this.strokeWidth, 0, 50, 8),
        this.size === 'xs' || this.size === 'sm' ? SMALL_STROKE_LIMIT : 50,
      ),
      strokeCap:
        enumOr(this.strokeCap, STROKE_CAPS, 'round') === 'flat'
          ? 'butt'
          : enumOr(this.strokeCap, ['round', 'square'] as const, 'round'),
      track: this.track !== false,
      trackOpacity: clamp(this.trackOpacity, 0, 1, 1),
      gradient: Boolean(this.gradient),
      gradientId: this.gradientId,
      gradientStops: parseGradientStops(this.gradientStops, supportsColor),
      gradientAngle: normalizeAngle(this.gradientAngle),
      breathe: this.breathe,
      fraction: this.progressive || this.segmentCount > 0 ? this.fraction : undefined,
      segments: this.segmentCount,
      activeSegments: this.resolvedValue,
      segmentGap: clamp(this.segmentGap, 0, 30, 8),
      frames,
      frame: this.frame % frames.length,
      imageSrc: this.src ?? '',
      imageMotion: enumOr(this.imageMotion, IMAGE_MOTIONS, 'fade'),
      reveal: this.revealProgress ? this.fraction : undefined,
      onImageError: this.handleImageError,
    };
  }

  private renderDrawing(kind: WarSpinner['resolvedKind']) {
    const ctx = this.context;
    switch (kind) {
      case 'image':
        return this.renderFeature('drawings', 'image', ctx);
      case 'dots':
        return this.renderFeature('drawings', 'dots', ctx);
      case 'bars':
        return this.renderFeature('drawings', 'bars', ctx);
      case 'pulse':
        return this.renderFeature('drawings', 'pulse', ctx);
      case 'orbit':
        return this.renderFeature('drawings', 'orbit', ctx);
      case 'text':
        return renderText(ctx);
      case 'artwork':
        return nothing;
      default:
        return renderRing(ctx);
    }
  }

  private readonly handleRetry = (): void => {
    this.retry();
  };

  private renderArtwork(hidden = false) {
    const artwork = this.artwork;
    const named =
      artwork !== null &&
      Boolean(
        artwork.getAttribute('aria-label')?.trim() ||
          artwork.getAttribute('aria-labelledby')?.trim() ||
          artwork.textContent?.trim(),
      );
    if (
      artwork &&
      artwork.getAttribute('slot') === 'indicator' &&
      artwork.localName === 'svg' &&
      !named &&
      !artwork.hasAttribute('aria-hidden')
    ) {
      artwork.setAttribute('aria-hidden', 'true');
      if (!artwork.hasAttribute('focusable')) artwork.setAttribute('focusable', 'false');
    }
    const motion =
      this.spinCustomSlot !== undefined
        ? this.spinCustomSlot
          ? 'rotate'
          : 'pulse'
        : enumOr(this.artworkMotion, ARTWORK_MOTIONS, 'rotate');
    return html`<span
      part="artwork indicator"
      class=${`artwork ${motion}`}
      ?hidden=${artwork === null || hidden}
      aria-hidden=${named ? 'false' : 'true'}
      ><slot name="artwork" @slotchange=${this.handleSlotChange}></slot
      ><slot name="indicator" @slotchange=${this.handleSlotChange}></slot
    ></span>`;
  }

  protected override render() {
    const kind = this.resolvedKind;
    const arc = clamp(this.arcLength, 0, 360, 90);
    const text = this.valueText;
    const position = enumOr(this.labelPosition, LABEL_POSITIONS, 'center');
    const label =
      this.showValue && this.isProgress
        ? html`<span
            part="value"
            class=${`value ${position}`}
            style=${styleMap({
              '--war-spinner-value-scale': String(
                Math.min(1, 4 / Math.max(text.length, 1)),
              ),
            })}
            aria-hidden="true"
            >${text}</span
          >`
        : nothing;
    const easing = enumOr(this.easing, EASINGS, undefined);
    const speed = clamp(this.speed, 0.1, 10, 1);
    const baseDuration =
      typeof this.duration === 'number' &&
      Number.isFinite(this.duration) &&
      this.duration > 0
        ? clamp(this.duration, 16, 600000)
        : undefined;
    const relative = this.hasAttribute('data-relative');
    const direction = normalizeDirection(this.spinDirection);
    const phaseDeg = normalizeAngle(this.phase);
    const cycleMs = this.resolvedCycleMs;
    const phaseMs = (phaseDeg / 360) * cycleMs;
    const totalDelayMs = Math.round((this.syncOffsetMs + phaseMs) % cycleMs);
    const hasDelay = this.syncOffsetMs > 0 || phaseDeg !== 0;
    const vars = styleMap({
      '--war-spinner-play-state':
        this.spinning && !this.paused && !this.pageHidden
          ? 'running'
          : 'paused',
      '--war-spinner-transition': ms(this.resolvedTransition),
      '--war-spinner-arc': String(arc / 3.6),
      '--war-spinner-size': relative ? '100%' : undefined,
      '--war-spinner-duration':
        baseDuration !== undefined || speed !== 1
          ? ms(Math.round((baseDuration ?? DEFAULT_DURATION_MS) / speed))
          : undefined,
      '--war-spinner-easing':
        easing === undefined
          ? undefined
          : easing === 'steps'
            ? `steps(${STEP_COUNT})`
            : easing,
      '--war-spinner-direction': direction === 'ccw' ? 'reverse' : undefined,
      '--war-spinner-delay': hasDelay ? ms(-totalDelayMs) : undefined,
      '--war-spinner-track': this.trackColor?.trim() || undefined,
    });
    const side =
      enumOr(this.labelPlacement, LABEL_SIDES, undefined) ??
      enumOr(this.labelPosition, LABEL_SIDES, undefined);
    const labelText = this.labelText;
    const marked = this.resolvedOutcome !== undefined;
    const messages = this.statusMessages;
    const eta = this.etaFormat?.trim() ? this.eta : undefined;
    const hintAfter =
      typeof this.showElapsedAfterMs === 'number' &&
      Number.isFinite(this.showElapsedAfterMs)
        ? this.showElapsedAfterMs
        : undefined;
    const config = WarUIConfig.get();
    const provider = this.isConnected ? spinnerProviderValues(this) : undefined;
    const explicitLocale =
      this.locale?.trim() ||
      this.i18n?.locale?.trim() ||
      provider?.locale?.trim() ||
      config.locale?.trim();
    const autoDirection =
      this.getAttribute('dir')?.trim().toLowerCase() === 'auto'
        ? this.resolvedDirection
        : undefined;
    const extras = html`${this.hasLiveRegions
      ? html`<span
            part="message"
            class="message"
            role="status"
            aria-live="polite"
            >${messages.polite}</span
          ><span
            part="alert"
            class="message"
            role="alert"
            aria-live="assertive"
            >${messages.assertive}</span
          >`
      : nothing}${eta !== undefined
      ? html`<span part="eta" class="eta" aria-hidden="true"
          >${formatEta(this.etaFormat ?? '', eta)}</span
        >`
      : nothing}${this.retryAvailable
      ? html`<button
          part="retry"
          class="retry"
          type="button"
          @click=${this.handleRetry}
          >${this.retryLabel || 'Retry'}</button
        >`
      : nothing}${this.cancelVisible
      ? html`<button
          part="cancel cancel-button"
          class="cancel"
          type="button"
          aria-disabled=${String(this.cancelSent)}
          @click=${this.handleCancel}
          >${this.cancelText}</button
        >`
      : nothing}${hintAfter !== undefined
      ? html`<span
          part="hint"
          class="message hint"
          role="status"
          aria-live="polite"
          >${this.slowHintShown && this.spinning && this.presented
            ? this.slowHintLabel?.trim() || this.strings.slowHint
            : ''}</span
        >`
      : nothing}`;
    const srLabelText =
      this.bridgedLabelText && !this.hasAttribute('label') && this.label === 'Loading'
        ? this.bridgedLabelText
        : labelText;
    const content = this.isolateBidi
      ? html`<bdi>${labelText}</bdi>`
      : labelText;
    const srContent = this.isolateBidi
      ? html`<bdi>${srLabelText}</bdi>`
      : srLabelText;
    const hasSlottedLabel =
      this.querySelector(':scope > [slot="label"]') !== null;
    this.slottedLabel = hasSlottedLabel;
    const named =
      (side !== undefined && labelText !== '') || hasSlottedLabel
        ? html`<span
            part="label"
            class="label"
            aria-hidden=${this.isProgress ? 'true' : nothing}
            ><slot name="label">${content}</slot></span
          >`
        : this.isProgress
          ? nothing
          : html`<span part="label" class="sr-only"
              ><slot name="label">${srContent}</slot></span
            >`;
    const unit = html`<span
      class=${`unit ${side ?? ''}`.trim()}
      dir=${autoDirection ?? nothing}
      lang=${explicitLocale || nothing}
      ><span
        part="base"
        class="stage"
        style=${vars}
        data-easing=${easing === undefined ? nothing : easing}
        data-direction=${direction === 'ccw' ? 'ccw' : nothing}
        >${marked ? this.renderMark() : this.renderDrawing(kind)}${this.renderArtwork(
          marked,
        )}${position === 'center' && !marked ? label : nothing}</span
      >${position === 'outside' && !marked ? label : nothing}${marked ? nothing : named}${extras}</span
    >`;
    const tip = this.currentMessage;
    const tipNode =
      tip !== undefined
        ? html`<span
            part="tip"
            class="tip"
            role=${this.decorative ? nothing : 'status'}
            aria-live=${this.decorative ? nothing : 'polite'}
            aria-atomic=${this.decorative ? nothing : 'true'}
            data-index=${this.messageIndex % Math.max(1, this.resolvedMessages.length)}
            >${tip}</span
          >`
        : nothing;
    const contentUnit =
      tipNode === nothing
        ? unit
        : html`<span class="with-tip">${unit}${tipNode}</span>`;
    const mode = this.layerMode;
    const speaker = this.announces
      ? html`<span
          part="announcer"
          class="sr-only"
          aria-live="polite"
          aria-atomic="true"
          >${this.announcement}</span
        >`
      : nothing;
    if (this.buttonMode && mode === undefined) {
      const btnMode = this.resolvedButtonLabelMode;
      const replaceText = this.resolvedButtonLoadingText;
      const buttonStage = html`<span
        part="base"
        class="stage button-spinner"
        style=${vars}
        data-easing=${easing === undefined ? nothing : easing}
        data-direction=${direction === 'ccw' ? 'ccw' : nothing}
        aria-hidden="true"
        ?hidden=${!this.presented}
        >${marked ? this.renderMark() : this.renderDrawing(kind)}${this.renderArtwork(
          marked,
        )}</span
      >`;
      const buttonTemplate = html`<span
        class="button-wrap"
        dir=${autoDirection ?? nothing}
        lang=${explicitLocale || nothing}
        >${buttonStage}${this.wrapped
          ? html`<span
              class="button-content"
              ?hidden=${this.presented && btnMode !== 'keep'}
              ><slot></slot
            ></span>`
          : nothing}${this.presented && btnMode === 'replace'
          ? html`<span part="button-label" class="button-label"
              >${replaceText}</span
            >`
          : nothing}</span
      >${speaker}`;
      if (this.portal) {
        this.portalTemplate = buttonTemplate;
        return this.wrapped ? html`<slot></slot>` : nothing;
      }
      this.portalTemplate = nothing;
      return buttonTemplate;
    }
    const body =
      mode !== undefined
        ? this.renderLayer(mode, contentUnit)
        : this.hasAnchor
          ? html`<span
              part="anchored"
              class="anchored"
              data-placement=${this.resolvedPlacement}
              ?data-interactive=${this.cancelVisible || this.retryAvailable}
              >${contentUnit}</span
            >`
          : contentUnit;
    const output = html`${body}${speaker}`;
    if (this.portal) {
      this.portalTemplate = output;
      return this.wrapped ? html`<slot></slot>` : nothing;
    }
    this.portalTemplate = nothing;
    return output;
  }

  private renderLayer(mode: LayerMode, unit: TemplateResult) {
    const color = this.backdropColor?.trim();
    const customColor = color && supportsColor(color) ? color : undefined;
    const enter = WarUITestMode.instantTransitions
      ? 0
      : clamp(this.enterDuration, 0, 10000, DEFAULT_ENTER_MS);
    const leave = WarUITestMode.instantTransitions
      ? 0
      : clamp(this.leaveDuration, 0, 10000, DEFAULT_LEAVE_MS);
    const style = styleMap({
      '--war-spinner-layer-z':
        typeof this.zIndex === 'number' && Number.isFinite(this.zIndex)
          ? String(Math.round(this.zIndex))
          : undefined,
      '--war-spinner-backdrop-color': customColor,
      '--war-spinner-backdrop-opacity': String(
        clamp(this.backdropOpacity, 0, 1, DEFAULT_BACKDROP_OPACITY),
      ),
      '--war-spinner-backdrop-blur': `${clamp(this.backdropBlur, 0, 40, 0)}px`,
      '--war-spinner-enter': ms(enter),
      '--war-spinner-leave': ms(leave),
    });
    const classes = [
      'layer',
      mode === 'fullscreen' ? 'fullscreen' : '',
      this.usesRect ? 'rect' : '',
    ]
      .filter(Boolean)
      .join(' ');
    return html`${this.wrapped ? html`<slot></slot>` : nothing}<span
        part="overlay"
        class=${classes}
        style=${style}
        data-transition=${enumOr(this.transition, TRANSITIONS, 'fade')}
        data-scrim=${enumOr(this.scrim, SCRIMS, 'dim')}
        ?data-open=${this.presented}
        ?data-block=${this.blockInteraction !== false}
        ><span part="backdrop" class="backdrop"></span
        ><span
          part=${this.showCard ? 'panel card' : 'panel'}
          class="panel"
          role=${mode === 'wrap' ? 'status' : nothing}
          aria-label=${mode === 'wrap' ? (this.bridgedLabelText || this.userAriaLabel?.trim() || nothing) : nothing}
          ?data-chip=${customColor !== undefined}
          ?data-card=${this.showCard}
          >${unit}</span
        ></span
      >`;
  }
}

defineWarElement('spinner', WarSpinner);

declare global {
  interface HTMLElementTagNameMap {
    'war-spinner': WarSpinner;
  }
  interface HTMLElementEventMap {
    'war-cancel': WarSpinnerEventMap['war-cancel'];
    'war-countchange': WarSpinnerEventMap['war-countchange'];
    'war-timeout': WarSpinnerEventMap['war-timeout'];
    'war-modechange': WarSpinnerEventMap['war-modechange'];
    'war-settle': WarSpinnerEventMap['war-settle'];
    'war-escalate': WarSpinnerEventMap['war-escalate'];
    'war-stagechange': WarSpinnerEventMap['war-stagechange'];
    'war-retry': WarSpinnerEventMap['war-retry'];
    'war-taskchange': WarSpinnerEventMap['war-taskchange'];
    'war-restore': WarSpinnerEventMap['war-restore'];
    'war-spinner-message-change': WarSpinnerEventMap['war-spinner-message-change'];
    'war-spinner-stall': WarSpinnerEventMap['war-spinner-stall'];
    'war-spinner-diagnostics': WarSpinnerEventMap['war-spinner-diagnostics'];
  }
}
