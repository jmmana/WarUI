import { type CSSResultGroup } from 'lit';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import type { WarSpinnerEventMap } from './framework.js';
import { ringStyles } from './ring.js';
import { SpinnerPropsAppearanceMotion } from './spinner-props-appearance-motion.js';
import { SpinnerPropsButtonAccessibilityLocale } from './spinner-props-button-accessibility-locale.js';
import { SpinnerPropsOutcomeStagesOverlay } from './spinner-props-outcome-stages-overlay.js';
import { SpinnerPropsRuntimeState } from './spinner-props-runtime-state.js';
import { SpinnerPropsShapeProgressFrames } from './spinner-props-shape-progress-frames.js';
import { WAR_SPINNER_REFERENCE_STATES } from './spinner-reliability.js';
import { SPINNER_ARTWORK_MOTION_STYLES } from './spinner-styles-artwork-motion.js';
import { SPINNER_BACKDROP_ACCESSIBILITY_STYLES } from './spinner-styles-backdrop-accessibility.js';
import { SPINNER_CORE_STYLES } from './spinner-styles-core.js';
import { SPINNER_HOST_VARIANTS_STYLES } from './spinner-styles-host-variants.js';
import { SPINNER_LABEL_VALUE_STYLES } from './spinner-styles-label-value.js';
import { SPINNER_LAYOUT_SIZES_STYLES } from './spinner-styles-layout-sizes.js';
import { SPINNER_MESSAGES_ACTIONS_STYLES } from './spinner-styles-messages-actions.js';
import { SPINNER_OVERLAY_LAYER_STYLES } from './spinner-styles-overlay-layer.js';
import { registerSpinnerTokens } from './spinner-tokens.js';
import { textStyles } from './text.js';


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
export class WarSpinner extends SpinnerPropsRuntimeState {
  static override properties = {
    ...SpinnerPropsAppearanceMotion.properties,
    ...SpinnerPropsShapeProgressFrames.properties,
    ...SpinnerPropsOutcomeStagesOverlay.properties,
    ...SpinnerPropsButtonAccessibilityLocale.properties,
    ...SpinnerPropsRuntimeState.properties,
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
    placement: {
      props: { anchor: undefined, portal: false },
      load: () => import('./features/placement.js'),
    },
    diagnostics: {
      props: [],
      development: true,
      load: () => import('./features/diagnostics.js'),
    },
  });

  static override styles: CSSResultGroup = [
    WarElement.styles,
    SPINNER_CORE_STYLES,
    SPINNER_HOST_VARIANTS_STYLES,
    SPINNER_LAYOUT_SIZES_STYLES,
    SPINNER_LABEL_VALUE_STYLES,
    SPINNER_ARTWORK_MOTION_STYLES,
    SPINNER_MESSAGES_ACTIONS_STYLES,
    SPINNER_OVERLAY_LAYER_STYLES,
    SPINNER_BACKDROP_ACCESSIBILITY_STYLES,
    ringStyles,
    textStyles,
  ];

  /** Set to true to print development hints (also on with `setDevMode(true)`). */
  static development = false;

  /** Enables local diagnostics recording and `war-spinner-diagnostics` events. */
  static diagnosticsEnabled = false;

  /** Standard reference states for screenshot, accessibility and reliability tests. */
  static readonly referenceStates = WAR_SPINNER_REFERENCE_STATES;

  /** Observed attributes including `aria-label` so external changes are preserved. */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'aria-label'];
  }
}

export type { WarSpinnerAlign,WarSpinnerArtworkMotion,WarSpinnerBarLayout,WarSpinnerButtonLabelMode,WarSpinnerCancelDetail,WarSpinnerColor,WarSpinnerDirection,WarSpinnerDotMotion,WarSpinnerEasing,WarSpinnerEscalateDetail,WarSpinnerImageMotion,WarSpinnerLabelPosition,WarSpinnerLifecycleDetail,WarSpinnerMessageChangeDetail,WarSpinnerOutcome,WarSpinnerRetryDetail,WarSpinnerScrim,WarSpinnerSettled,WarSpinnerStageChangeDetail,WarSpinnerStrokeCap,WarSpinnerTransition,WarSpinnerType,WarSpinnerVariant,WarSpinnerVerticalAlign } from './spinner-types.js';

registerSpinnerTokens();

export type { WarSpinnerI18n,WarSpinnerStrings } from './spinner-i18n.js';

export type { WarSpinnerTheme } from './spinner-theme.js';

export type { WarSpinnerHandle,WarSpinnerPlacement } from './spinner-overlay.js';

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
