import { css, html, nothing, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { defineWarElement } from '../../base/registration.js';
import { devWarn } from '../../base/dev-warn.js';
import { WarElement } from '../../base/war-element.js';

export interface WarProgressStep {
  label: string;
  width?: number;
}

export interface WarProgressRangeDetail {
  value: number;
  min: number;
  max: number;
  clampedValue: number;
}

export interface WarProgressStatusDetail {
  status: WarProgressStatus;
  previousStatus: WarProgressStatus;
}

export type WarProgressStatus =
  | 'active'
  | 'complete'
  | 'error'
  | 'paused'
  | 'cancelled';

export interface WarProgressBarEventMap {
  'war-announce': CustomEvent<{ message: string }>;
  'war-complete': CustomEvent<{ value: number; min: number; max: number }>;
  'war-error': CustomEvent<{ error: unknown }>;
  'war-out-of-range': CustomEvent<WarProgressRangeDetail>;
  'war-retry': CustomEvent<{ value: number }>;
  'war-statuschange': CustomEvent<WarProgressStatusDetail>;
  'war-value-change': CustomEvent<{ value: number; previousValue: number }>;
  'war-warning': CustomEvent<{ message: string }>;
}

export const warProgressBarTokens = {
  track: '--war-progress-bar-track',
  fill: '--war-progress-bar-fill',
  trackSize: '--war-progress-bar-track-size',
  radius: '--war-progress-bar-radius',
  gap: '--war-progress-bar-gap',
  transitionDuration: '--war-progress-bar-transition-duration',
  activeColor: '--war-progress-bar-active-color',
  completeColor: '--war-progress-bar-complete-color',
  errorColor: '--war-progress-bar-error-color',
  pausedColor: '--war-progress-bar-paused-color',
  cancelledColor: '--war-progress-bar-cancelled-color',
} as const;

export const warProgressBarTokenDefaults: Readonly<Record<string, string>> = {
  [warProgressBarTokens.track]: 'var(--war-color-border-subtle)',
  [warProgressBarTokens.fill]: 'var(--war-color-primary)',
  [warProgressBarTokens.trackSize]: 'var(--war-space-sm)',
  [warProgressBarTokens.radius]: 'var(--war-radius-full)',
  [warProgressBarTokens.gap]: 'var(--war-space-xs)',
  [warProgressBarTokens.transitionDuration]: '180ms',
  [warProgressBarTokens.activeColor]: 'var(--war-color-primary)',
  [warProgressBarTokens.completeColor]: 'var(--war-color-success)',
  [warProgressBarTokens.errorColor]: 'var(--war-color-danger)',
  [warProgressBarTokens.pausedColor]: 'var(--war-color-warning)',
  [warProgressBarTokens.cancelledColor]: 'var(--war-color-neutral)',
};

const statuses: readonly WarProgressStatus[] = [
  'active',
  'complete',
  'error',
  'paused',
  'cancelled',
];

const finite = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/**
 * Displays known or unknown progress with accessible value, status and controls.
 * @tag war-progress-bar
 * @attr {number} value - Current progress value.
 * @attr {number} min - Inclusive minimum value (default 0).
 * @attr {number} max - Inclusive maximum value (default 100).
 * @attr {boolean} indeterminate - Shows progress without an exposed current value.
 * @attr {number} current-step - Current zero-based step when `steps` is supplied.
 * @attr {string} status - `active | complete | error | paused | cancelled`.
 * @attr {number} percent-precision - Decimal places for the visible percentage (0–4).
 * @attr {string} round-mode - `round | floor | ceil`.
 * @attr {boolean} transition - Animates determinate changes unless reduced motion is requested.
 * @attr {number} smoothing - Fill transition duration in milliseconds.
 * @attr {number} throttle - Minimum milliseconds between programmatic updates.
 * @attr {boolean} monotonic - Refuses programmatic value decreases.
 * @attr {number} min-change - Minimum accepted change while smoothing (default 0.1).
 * @attr {boolean} auto-reset - Resets shortly after completion.
 * @attr {string} label - Accessible name of the progress bar.
 * @attr {string} completion-message - Optional visible completion message.
 * @attr {string} error-message - Optional visible failure message.
 * @attr {string} paused-message - Optional visible paused message.
 * @attr {string} cancelled-message - Optional visible cancelled message.
 * @fires {WarProgressBarEventMap['war-announce']} war-announce - Coalesced polite announcement.
 * @fires {WarProgressBarEventMap['war-complete']} war-complete - Fired once when progress completes.
 * @fires {WarProgressBarEventMap['war-error']} war-error - A retry callback or formatter failed.
 * @fires {WarProgressBarEventMap['war-out-of-range']} war-out-of-range - A value was clamped.
 * @fires {WarProgressBarEventMap['war-retry']} war-retry - The retry control was activated.
 * @fires {WarProgressBarEventMap['war-statuschange']} war-statuschange - The exposed status changed.
 * @fires {WarProgressBarEventMap['war-value-change']} war-value-change - The accepted value changed.
 * @fires {WarProgressBarEventMap['war-warning']} war-warning - A monotonic value decrease was refused.
 * @csspart track - The progress track.
 * @csspart fill - The determinate fill.
 * @csspart status - The visible status message.
 * @csspart controls - Retry, pause, resume and restart controls.
 * @csspart announcement - Polite live announcement.
 * @cssprop --war-progress-bar-track - Track color token.
 * @cssprop --war-progress-bar-fill - Fill color token.
 * @cssprop --war-progress-bar-track-size - Track thickness token.
 * @cssprop --war-progress-bar-radius - Track corner token.
 * @cssprop --war-progress-bar-gap - Space between track and labels.
 * @cssprop --war-progress-bar-transition-duration - Fill transition duration token.
 */
export class WarProgressBar extends WarElement {
  static override properties = {
    value: { type: Number, reflect: true },
    min: { type: Number, reflect: true },
    max: { type: Number, reflect: true },
    indeterminate: { type: Boolean, reflect: true },
    steps: { attribute: false },
    currentStep: { type: Number, attribute: 'current-step', reflect: true },
    percentPrecision: {
      type: Number,
      attribute: 'percent-precision',
      reflect: true,
    },
    roundMode: { type: String, attribute: 'round-mode' },
    valueFormat: { attribute: false },
    status: { type: String, reflect: true },
    autoReset: { type: Boolean, attribute: 'auto-reset' },
    retry: { attribute: false },
    label: { type: String },
    completionMessage: {
      type: String,
      attribute: 'completion-message',
    },
    errorMessage: { type: String, attribute: 'error-message' },
    pausedMessage: { type: String, attribute: 'paused-message' },
    cancelledMessage: { type: String, attribute: 'cancelled-message' },
    transition: { type: Boolean, reflect: true },
    smoothing: { type: Number },
    throttle: { type: Number },
    minChange: { type: Number, attribute: 'min-change' },
    monotonic: { type: Boolean, reflect: true },
    announcement: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
        --war-progress-bar-internal-track: var(
          --war-progress-bar-track,
          var(--war-color-border-subtle)
        );
        --war-progress-bar-internal-fill: var(
          --war-progress-bar-fill,
          var(--war-color-primary)
        );
        --war-progress-bar-internal-size: var(
          --war-progress-bar-track-size,
          var(--war-space-sm)
        );
        --war-progress-bar-internal-radius: var(
          --war-progress-bar-radius,
          var(--war-radius-full)
        );
        --war-progress-bar-internal-gap: var(
          --war-progress-bar-gap,
          var(--war-space-xs)
        );
        --war-progress-bar-internal-duration: var(
          --war-progress-bar-transition-duration,
          180ms
        );
      }
      :host([hidden]) {
        display: none;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
        border: 0;
      }
      .track {
        position: relative;
        display: flex;
        overflow: hidden;
        inline-size: 100%;
        block-size: var(--war-progress-bar-internal-size);
        border-start-start-radius: var(--war-progress-bar-internal-radius);
        border-start-end-radius: var(--war-progress-bar-internal-radius);
        border-end-start-radius: var(--war-progress-bar-internal-radius);
        border-end-end-radius: var(--war-progress-bar-internal-radius);
        background: var(--war-progress-bar-internal-track);
      }
      .fill {
        display: block;
        flex: 0 0 auto;
        block-size: 100%;
        inline-size: var(--war-progress-bar-fill-size, 0%);
        border-start-start-radius: inherit;
        border-start-end-radius: inherit;
        border-end-start-radius: inherit;
        border-end-end-radius: inherit;
        background: var(--war-progress-bar-internal-fill);
        transition: inline-size var(--war-progress-bar-internal-duration) ease;
      }
      .track[data-status='complete'] .fill {
        background: var(
          --war-progress-bar-complete-color,
          var(--war-color-success)
        );
      }
      .track[data-status='error'] .fill {
        background: var(
          --war-progress-bar-error-color,
          var(--war-color-danger)
        );
      }
      .track[data-status='paused'] .fill {
        background: var(
          --war-progress-bar-paused-color,
          var(--war-color-warning)
        );
      }
      .track[data-status='cancelled'] .fill {
        background: var(
          --war-progress-bar-cancelled-color,
          var(--war-color-neutral)
        );
      }
      .track[data-indeterminate] .fill {
        position: absolute;
        inset-block: 0;
        inset-inline-start: -35%;
        inline-size: 35%;
        animation: war-progress-bar-indeterminate 1.4s ease-in-out infinite;
      }
      .steps-track {
        display: flex;
        gap: var(--war-progress-bar-step-gap, 2px);
        inline-size: 100%;
        block-size: 100%;
      }
      .step {
        flex: 0 0 var(--war-progress-bar-step-size);
        min-inline-size: 0;
        block-size: 100%;
        background: var(--war-progress-bar-internal-track);
      }
      .step[data-active] {
        background: var(--war-progress-bar-internal-fill);
      }
      .track[data-status='complete'] .step[data-active] {
        background: var(
          --war-progress-bar-complete-color,
          var(--war-color-success)
        );
      }
      .step-labels,
      .status-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-progress-bar-internal-gap);
        margin-block-start: var(--war-progress-bar-internal-gap);
      }
      .step-labels {
        margin-block-start: var(--war-progress-bar-internal-gap);
        font-size: var(--war-font-size-sm);
      }
      .step-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .status-row {
        justify-content: flex-start;
        flex-wrap: wrap;
      }
      .status {
        display: inline-flex;
        align-items: center;
        gap: var(--war-progress-bar-internal-gap);
      }
      .status[data-status='error'] {
        color: var(--war-progress-bar-error-color, var(--war-color-danger));
      }
      .status[data-status='complete'] {
        color: var(
          --war-progress-bar-complete-color,
          var(--war-color-success)
        );
      }
      .status[data-status='paused'] {
        color: var(--war-progress-bar-paused-color, var(--war-color-warning));
      }
      .status[data-status='cancelled'] {
        color: var(
          --war-progress-bar-cancelled-color,
          var(--war-color-neutral)
        );
      }
      .icon {
        font-weight: var(--war-font-weight-bold, 700);
      }
      .controls {
        display: inline-flex;
        gap: var(--war-progress-bar-internal-gap);
      }
      button {
        min-block-size: var(--war-target-size, 2.75rem);
        padding-inline: var(--war-space-sm);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-start-start-radius: var(--war-radius-sm);
        border-start-end-radius: var(--war-radius-sm);
        border-end-start-radius: var(--war-radius-sm);
        border-end-end-radius: var(--war-radius-sm);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font: inherit;
        cursor: pointer;
      }
      button:focus-visible {
        outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      @keyframes war-progress-bar-indeterminate {
        from {
          inset-inline-start: -35%;
        }
        to {
          inset-inline-start: 100%;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .fill {
          transition-duration: 0ms;
        }
        .track[data-indeterminate] .fill {
          inset-inline-start: 32.5%;
          animation: none;
        }
      }
    `,
  ];

  declare value: number;
  declare min: number;
  declare max: number;
  declare indeterminate: boolean;
  /** A count or an ordered list of labels with optional relative widths. */
  declare steps: number | readonly WarProgressStep[] | undefined;
  declare currentStep: number;
  declare percentPrecision: number;
  declare roundMode: 'round' | 'floor' | 'ceil';
  /** Formats real range values for both visible labels and assistive text. */
  declare valueFormat:
    | ((value: number, locale: string) => string)
    | undefined;
  declare status: WarProgressStatus;
  declare autoReset: boolean;
  declare retry: (() => unknown | Promise<unknown>) | undefined;
  declare label: string;
  declare completionMessage: string;
  declare errorMessage: string;
  declare pausedMessage: string;
  declare cancelledMessage: string;
  declare transition: boolean;
  declare smoothing: number;
  declare throttle: number;
  declare minChange: number;
  declare monotonic: boolean;
  declare private announcement: string;

  private readonly localize = new LocalizeController(this);
  private completionEmitted = false;
  private lastStatus: WarProgressStatus = 'active';
  private lastSetAt = 0;
  private throttledValue: number | undefined;
  private throttleTimer: ReturnType<typeof globalThis.setTimeout> | undefined;
  private announcementTimer: ReturnType<typeof globalThis.setTimeout> | undefined;
  private resetTimer: ReturnType<typeof globalThis.setTimeout> | undefined;
  private pendingSetResolvers: Array<() => void> = [];
  private hasAppliedValue = false;

  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.indeterminate = false;
    this.steps = undefined;
    this.currentStep = 1;
    this.percentPrecision = 0;
    this.roundMode = 'round';
    this.valueFormat = undefined;
    this.status = 'active';
    this.autoReset = false;
    this.retry = undefined;
    this.label = '';
    this.completionMessage = '';
    this.errorMessage = '';
    this.pausedMessage = '';
    this.cancelledMessage = '';
    this.transition = true;
    this.smoothing = 180;
    this.throttle = 0;
    this.minChange = 0.1;
    this.monotonic = false;
    this.announcement = '';
  }

  private get rangeMin(): number {
    const min = finite(this.min, 0);
    const max = finite(this.max, 100);
    return Math.min(min, max);
  }

  private get rangeMax(): number {
    const min = finite(this.min, 0);
    const max = finite(this.max, 100);
    const high = Math.max(min, max);
    return high === this.rangeMin ? high + 1 : high;
  }

  private get safeValue(): number {
    return clamp(finite(this.value, this.rangeMin), this.rangeMin, this.rangeMax);
  }

  private get stepItems(): readonly WarProgressStep[] {
    const source = this.steps;
    if (typeof source === 'number') {
      const count = clamp(Math.floor(finite(source, 0)), 0, 100);
      return Array.from({ length: count }, (_, index) => ({
        label: this.localize.message('progressBarStep', {
          step: index + 1,
        }),
      }));
    }
    return Array.isArray(source)
      ? source.filter(
          (step): step is WarProgressStep =>
            Boolean(step) &&
            typeof step.label === 'string' &&
            step.label.trim().length > 0,
        )
      : [];
  }

  private get stepMode(): boolean {
    return this.stepItems.length > 0;
  }

  private get safeStep(): number {
    return clamp(
      Math.floor(finite(this.currentStep, 0)),
      0,
      this.stepItems.length,
    );
  }

  private get percentage(): number {
    if (this.stepMode)
      return (this.safeStep / this.stepItems.length) * 100;
    const span = this.rangeMax - this.rangeMin;
    const ratio = Number.isFinite(span)
      ? (this.safeValue - this.rangeMin) / span
      : (this.safeValue / 2 - this.rangeMin / 2) /
        (this.rangeMax / 2 - this.rangeMin / 2);
    return clamp(ratio * 100, 0, 100);
  }

  private get roundedPercent(): number {
    const precision = clamp(Math.floor(finite(this.percentPrecision, 0)), 0, 4);
    const factor = 10 ** precision;
    const scaled = this.percentage * factor;
    const round = this.roundMode === 'floor'
      ? Math.floor(scaled)
      : this.roundMode === 'ceil'
        ? Math.ceil(scaled)
        : Math.round(scaled);
    let result = round / factor;
    const done = this.isComplete;
    if (!done && this.percentage > 0 && result === 0) result = 1 / factor;
    if (!done && result >= 100) result = 100 - 1 / factor;
    return result;
  }

  private get isComplete(): boolean {
    return (
      this.status === 'complete' ||
      (!this.indeterminate &&
        (this.stepMode
          ? this.safeStep >= this.stepItems.length
          : this.safeValue >= this.rangeMax))
    );
  }

  private get effectiveStatus(): WarProgressStatus {
    return this.isComplete ? 'complete' : this.status;
  }

  private get valueText(): string {
    if (this.indeterminate) return this.localize.message('progressBarUnknown');
    if (this.stepMode)
      return this.localize.message('progressBarStepValue', {
        step: this.safeStep,
        total: this.stepItems.length,
      });
    const formatted = this.formatValue(this.safeValue);
    return this.localize.message('progressBarValue', {
      value: formatted,
      min: this.formatValue(this.rangeMin),
      max: this.formatValue(this.rangeMax),
      percent: this.roundedPercent,
    });
  }

  private formatValue(value: number): string {
    if (typeof this.valueFormat === 'function') {
      try {
        const result = this.valueFormat(value, this.localize.locale);
        if (typeof result === 'string') return result;
        throw new TypeError('valueFormat must return a string');
      } catch (error) {
        this.emit('error', { error });
      }
    }
    return new Intl.NumberFormat(this.localize.locale, {
      maximumFractionDigits: 4,
    }).format(value);
  }

  private statusMessage(status = this.effectiveStatus): string {
    if (status === 'complete')
      return (
        this.completionMessage ||
        this.localize.message('progressBarComplete')
      );
    if (status === 'error')
      return this.errorMessage || this.localize.message('progressBarError');
    if (status === 'paused')
      return this.pausedMessage || this.localize.message('progressBarPaused');
    if (status === 'cancelled')
      return (
        this.cancelledMessage ||
        this.localize.message('progressBarCancelled')
      );
    return '';
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('roundMode') && !['round', 'floor', 'ceil'].includes(this.roundMode))
      this.roundMode = 'round';
    if (changed.has('status') && !statuses.includes(this.status))
      this.status = 'active';
    if (changed.has('value') && this.indeterminate && Number.isFinite(this.value))
      this.indeterminate = false;
    if (changed.has('value') || changed.has('min') || changed.has('max')) {
      const raw = this.value;
      const clampedValue = clamp(raw, this.rangeMin, this.rangeMax);
      if (!Number.isFinite(raw) || raw !== clampedValue)
        this.emit('out-of-range', {
          value: raw,
          min: this.rangeMin,
          max: this.rangeMax,
          clampedValue: Number.isFinite(raw) ? clampedValue : this.rangeMin,
        });
      const previous = changed.get('value');
      if (
        this.monotonic &&
        typeof previous === 'number' &&
        Number.isFinite(previous) &&
        Number.isFinite(raw) &&
        clampedValue < clamp(previous, this.rangeMin, this.rangeMax)
      ) {
        const message = this.localize.message('progressBarMonotonicWarning');
        devWarn('war-progress-bar', message);
        this.emit('warning', { message });
        this.value = clamp(previous, this.rangeMin, this.rangeMax);
        return;
      }
      if (
        changed.has('value') &&
        this.smoothing > 0 &&
        typeof previous === 'number' &&
        Number.isFinite(previous) &&
        Number.isFinite(raw) &&
        raw !== this.rangeMin &&
        raw !== this.rangeMax &&
        Math.abs(raw - previous) < Math.max(0, finite(this.minChange, 0))
      ) {
        this.value = previous;
      }
    }
  }

  override updated(changed: PropertyValues<this>): void {
    const status = this.effectiveStatus;
    if (status !== this.lastStatus) {
      this.emit('statuschange', {
        status,
        previousStatus: this.lastStatus,
      });
      this.lastStatus = status;
      this.announce(this.statusMessage() || this.valueText);
    }

    if (changed.has('value')) {
      const previous = finite(changed.get('value'), this.rangeMin);
      this.emit('value-change', {
        value: this.safeValue,
        previousValue: previous,
      });
      this.announce(this.valueText, true);
    }

    if (
      (changed.has('value') ||
        changed.has('status') ||
        changed.has('currentStep') ||
        changed.has('indeterminate') ||
        changed.has('min') ||
        changed.has('max') ||
        changed.has('steps')) &&
      this.isComplete
    ) {
      if (!this.completionEmitted) {
        this.completionEmitted = true;
        this.emit('complete', {
          value: this.safeValue,
          min: this.rangeMin,
          max: this.rangeMax,
        });
        this.announce(this.statusMessage());
        if (this.autoReset) {
          this.clearTimer('resetTimer');
          this.resetTimer = this.setTimer(() => this.reset(), 1000);
        }
      }
    } else if (
      (changed.has('value') ||
        changed.has('status') ||
        changed.has('currentStep') ||
        changed.has('indeterminate') ||
        changed.has('min') ||
        changed.has('max') ||
        changed.has('steps')) &&
      !this.isComplete
    ) {
      this.completionEmitted = false;
      this.clearTimer('resetTimer');
    }
  }

  private announce(message: string, coalesce = false): void {
    this.clearTimer('announcementTimer');
    const commit = () => {
      this.announcement = message;
      this.emit('announce', { message });
    };
    if (coalesce)
      this.announcementTimer = this.setTimer(commit, 400);
    else commit();
  }

  private setTimer(
    callback: () => void,
    delay: number,
  ): ReturnType<typeof globalThis.setTimeout> {
    return globalThis.setTimeout(callback, delay);
  }

  private clearTimer(key: 'throttleTimer' | 'announcementTimer' | 'resetTimer'): void {
    const timer = this[key];
    if (timer === undefined) return;
    globalThis.clearTimeout(timer);
    this[key] = undefined;
  }

  private applyValue(value: number): void {
    const previousValue = this.value;
    this.indeterminate = false;
    this.value = value;
    this.lastSetAt = Date.now();
    this.hasAppliedValue = true;
    if (previousValue === value) return;
  }

  /**
   * Sets progress with monotonicity, minimum-change and throttle rules.
   * Resolves after the configured fill transition.
   */
  async setValue(value: number): Promise<void> {
    if (!Number.isFinite(value))
      throw new TypeError('Progress value must be a finite number');
    const next = clamp(value, this.rangeMin, this.rangeMax);
    if (value !== next)
      this.emit('out-of-range', {
        value,
        min: this.rangeMin,
        max: this.rangeMax,
        clampedValue: next,
      });
    if (this.monotonic && next < this.safeValue) {
      const message = this.localize.message('progressBarMonotonicWarning');
      devWarn('war-progress-bar', message);
      this.emit('warning', { message });
      return this.waitForTransition();
    }
    if (
      this.smoothing > 0 &&
      next !== this.rangeMin &&
      next !== this.rangeMax &&
      Math.abs(next - this.safeValue) < Math.max(0, finite(this.minChange, 0))
    )
      return this.waitForTransition();

    const wait = this.hasAppliedValue
      ? Math.max(
          0,
          Math.max(0, finite(this.throttle, 0)) -
            (Date.now() - this.lastSetAt),
        )
      : 0;
    if (wait > 0) {
      this.throttledValue = next;
      const pending = new Promise<void>((resolve) => {
        this.pendingSetResolvers.push(resolve);
      });
      if (this.throttleTimer === undefined) {
        this.throttleTimer = this.setTimer(() => {
          this.throttleTimer = undefined;
          const valueToSet = this.throttledValue;
          this.throttledValue = undefined;
          if (valueToSet !== undefined) this.applyValue(valueToSet);
          const resolvers = this.pendingSetResolvers.splice(0);
          for (const resolve of resolvers) resolve();
        }, wait);
      }
      await pending;
    } else {
      this.applyValue(next);
    }
    await this.waitForTransition();
  }

  /** Adds a finite amount to the current progress. */
  increment(amount = 1): Promise<void> {
    if (!Number.isFinite(amount))
      return Promise.reject(new TypeError('Increment must be a finite number'));
    return this.setValue(this.safeValue + amount);
  }

  /** Marks this task complete and emits `war-complete` once. */
  complete(): Promise<void> {
    this.indeterminate = false;
    this.status = 'complete';
    this.value = this.rangeMax;
    return this.waitForTransition();
  }

  /** Marks the current task as failed without discarding its value. */
  fail(): Promise<void> {
    this.status = 'error';
    return this.updateComplete.then(() => undefined);
  }

  /** Resets value, mode and state to their initial active form. */
  reset(): Promise<void> {
    this.clearTimer('resetTimer');
    this.completionEmitted = false;
    this.indeterminate = false;
    this.status = 'active';
    this.currentStep = 0;
    this.value = this.rangeMin;
    return this.updateComplete.then(() => undefined);
  }

  /** Pauses an active task without changing its value. */
  pause(): Promise<void> {
    if (this.effectiveStatus === 'active') this.status = 'paused';
    return this.updateComplete.then(() => undefined);
  }

  /** Resumes a paused task without changing its value. */
  resume(): Promise<void> {
    if (this.status === 'paused') this.status = 'active';
    return this.updateComplete.then(() => undefined);
  }

  /** Cancels an active or paused task without changing its value. */
  cancel(): Promise<void> {
    if (this.status === 'active' || this.status === 'paused')
      this.status = 'cancelled';
    return this.updateComplete.then(() => undefined);
  }

  /** Restarts a cancelled or completed task. */
  restart(): Promise<void> {
    return this.reset();
  }

  private async waitForTransition(): Promise<void> {
    await this.updateComplete;
    const duration = this.transition
      ? clamp(finite(this.smoothing, 0), 0, 2000)
      : 0;
    if (duration > 0 && !this.prefersReducedMotion())
      await new Promise<void>((resolve) => this.setTimer(resolve, duration));
  }

  private prefersReducedMotion(): boolean {
    return this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches ?? false;
  }

  private async activateRetry(): Promise<void> {
    this.emit('retry', { value: this.safeValue });
    try {
      await this.retry?.();
    } catch (error) {
      this.emit('error', { error });
      this.announce(this.localize.message('progressBarRetryFailed'));
    }
  }

  private renderSteps() {
    const steps = this.stepItems;
    if (!steps.length) return nothing;
    const widths = steps.map((step) =>
      Number.isFinite(step.width) && (step.width ?? 0) > 0
        ? (step.width as number)
        : 1,
    );
    const largest = widths.reduce((current, width) => Math.max(current, width), 1);
    const scaledWidths = widths.map((width) => width / largest);
    const total = scaledWidths.reduce((sum, width) => sum + width, 0);
    return html`
      <div class="steps-track" aria-hidden="true">
        ${steps.map(
          (step, index) => html`
            <span
              class="step"
              ?data-active=${index < this.safeStep}
              style=${styleMap({
                '--war-progress-bar-step-size': `${((scaledWidths[index] ?? 1) / total) * 100}%`,
              })}
            ></span>
          `,
        )}
      </div>
    `;
  }

  private renderControls(status: WarProgressStatus) {
    if (status === 'error')
      return html`
        <button
          part="retry"
          type="button"
          aria-label=${this.localize.message('progressBarRetry')}
          @click=${this.activateRetry}
        >
          ${this.localize.message('progressBarRetry')}
        </button>
      `;
    if (status === 'paused')
      return html`
        <button
          part="resume"
          type="button"
          aria-label=${this.localize.message('progressBarResume')}
          @click=${() => this.resume()}
        >
          ${this.localize.message('progressBarResume')}
        </button>
        <button
          part="cancel"
          type="button"
          aria-label=${this.localize.message('progressBarCancel')}
          @click=${() => this.cancel()}
        >
          ${this.localize.message('progressBarCancel')}
        </button>
      `;
    if (status === 'cancelled')
      return html`
        <button
          part="restart"
          type="button"
          aria-label=${this.localize.message('progressBarRestart')}
          @click=${() => this.restart()}
        >
          ${this.localize.message('progressBarRestart')}
        </button>
      `;
    if (status === 'active')
      return html`
        <button
          part="pause"
          type="button"
          aria-label=${this.localize.message('progressBarPause')}
          @click=${() => this.pause()}
        >
          ${this.localize.message('progressBarPause')}
        </button>
        <button
          part="cancel"
          type="button"
          aria-label=${this.localize.message('progressBarCancel')}
          @click=${() => this.cancel()}
        >
          ${this.localize.message('progressBarCancel')}
        </button>
      `;
    return nothing;
  }

  override render() {
    const status = this.effectiveStatus;
    const precision = clamp(
      Math.floor(finite(this.percentPrecision, 0)),
      0,
      4,
    );
    const shownPercent = new Intl.NumberFormat(this.localize.locale, {
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    }).format(this.roundedPercent);
    const clampedMin = this.stepMode ? 0 : this.rangeMin;
    const clampedMax = this.stepMode ? this.stepItems.length : this.rangeMax;
    const now = this.stepMode ? this.safeStep : this.safeValue;
    const message = this.statusMessage();
    const icon =
      status === 'complete'
        ? '✓'
        : status === 'error'
          ? '!'
          : status === 'paused'
            ? 'Ⅱ'
            : status === 'cancelled'
              ? '×'
              : '';
    const fillStyle: Record<string, string> = {
      '--war-progress-bar-fill-size': `${this.percentage}%`,
      '--war-progress-bar-transition-duration': this.transition
        ? `${clamp(finite(this.smoothing, 0), 0, 2000)}ms`
        : '0ms',
    };

    return html`
      <div
        class="track"
        part="track"
        role="progressbar"
        aria-label=${this.label || this.localize.message('progressBarLabel')}
        aria-valuemin=${clampedMin}
        aria-valuemax=${clampedMax}
        aria-valuenow=${this.indeterminate ? nothing : now}
        aria-valuetext=${this.valueText}
        data-status=${status}
        ?data-indeterminate=${this.indeterminate}
      >
        ${this.stepMode
          ? this.renderSteps()
          : html`<span
              class="fill"
              part="fill"
              style=${styleMap(fillStyle)}
            ></span>`}
      </div>
      ${this.stepMode
        ? html`<div class="step-labels">
            ${this.stepItems.map(
              (step) => html`<span class="step-label">${step.label}</span>`,
            )}
          </div>`
        : nothing}
      ${this.stepMode
        ? nothing
        : html`<div class="status-row">
            ${this.indeterminate
              ? html`<span>${this.localize.message('progressBarUnknown')}</span>`
              : html`<span class="range-value">
                  ${this.formatValue(this.safeValue)} (${this.formatValue(
                    this.rangeMin,
                  )}
                  - ${this.formatValue(this.rangeMax)})
                </span>
                <span>${shownPercent}%</span>`}
            ${message
              ? html`<span class="status" part="status" data-status=${status}>
                  <span class="icon" aria-hidden="true">${icon}</span>
                  <span>${message}</span>
                </span>`
              : nothing}
            <span class="controls" part="controls">
              ${this.renderControls(status)}
            </span>
          </div>`}
      ${this.stepMode && message
        ? html`<div class="status-row">
            <span class="status" part="status" data-status=${status}>
              <span class="icon" aria-hidden="true">${icon}</span>
              <span>${message}</span>
            </span>
            <span class="controls" part="controls">
              ${this.renderControls(status)}
            </span>
          </div>`
        : nothing}
      <span class="sr-only" part="announcement" role="status" aria-live="polite" aria-atomic="true"
        >${this.announcement}</span
      >
    `;
  }

  override disconnectedCallback(): void {
    this.clearTimer('throttleTimer');
    this.clearTimer('announcementTimer');
    this.clearTimer('resetTimer');
    this.pendingSetResolvers.splice(0).forEach((resolve) => resolve());
    this.throttledValue = undefined;
    super.disconnectedCallback();
  }
}

defineWarElement('progress-bar', WarProgressBar);
