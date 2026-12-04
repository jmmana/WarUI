import { css, html, nothing, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  progressPercent,
  progressRange,
  progressRatio,
  type ProgressRange,
} from './progress-model.js';

export interface WarProgressStep {
  label?: string;
  weight?: number;
}

export interface WarProgressChange {
  value: number | null;
  min: number;
  max: number;
  percent: number | null;
  status: 'active' | 'success' | 'error' | 'paused' | 'cancelled';
}

export interface WarProgressRangeViolation {
  input: number;
  value: number | null;
  reason: 'range' | 'invalid' | 'backward';
  min: number;
  max: number;
}

const animationTargets = '[part="fill"], [part="activity"]';
const numberAttribute = (value: string | null) =>
  value === null ? undefined : Number(value);
const booleanDefault = (value: string | null) => value !== 'false';
const development =
  (import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV === true;

function parseSteps(value: string | null): unknown {
  if (!value) return undefined;
  if (!value.trim().startsWith('[')) return Number(value);
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return undefined;
  }
}

/**
 * Shows known, unknown and step-based progress.
 * @tag war-progress-bar
 * @fires {CustomEvent<{value:number|null,min:number,max:number,percent:number|null,status:string}>} war-progress-change - Applied value or status changed.
 * @fires {CustomEvent<{value:number|null,min:number,max:number,percent:number|null,status:string}>} war-progress-complete - The task reached its maximum.
 * @fires {CustomEvent<{input:number,value:number|null,min:number,max:number,reason:string}>} war-progress-invalid - A value was clamped, invalid or refused.
 * @fires war-progress-retry - A retry was requested.
 * @fires war-progress-restart - A restart was requested.
 * @csspart track - Progressbar landmark and segment track.
 * @csspart fill - Determinate fill.
 * @csspart activity - Indeterminate indicator.
 * @csspart labels - Optional step labels.
 * @csspart message - Visible status and action.
 */
export class WarProgressBar extends WarElement {
  static override properties = {
    value: { converter: numberAttribute },
    min: { type: Number },
    max: { type: Number },
    indeterminate: { type: Boolean },
    label: { type: String },
    valueFormat: { attribute: 'value-format' },
    percentPrecision: { type: Number, attribute: 'percent-precision' },
    roundMode: { attribute: 'round-mode' },
    steps: { converter: parseSteps },
    currentStep: { converter: numberAttribute, attribute: 'current-step' },
    status: { type: String },
    autoReset: { type: Boolean, attribute: 'auto-reset' },
    successMessage: { attribute: 'success-message' },
    errorMessage: { attribute: 'error-message' },
    showStatusIcon: {
      attribute: 'show-status-icon',
      converter: booleanDefault,
    },
    transition: { converter: booleanDefault },
    smoothing: { type: Number },
    throttle: { type: Number },
    monotonic: { type: Boolean },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      [part='track'] {
        --bar-color: var(--war-color-primary);
        --bar-duration: 180ms;
        position: relative;
        display: flex;
        overflow: hidden;
        block-size: var(--war-progress-bar-height, 0.65rem);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-border-subtle, var(--war-color-border));
      }
      [part='track'].instant {
        --bar-duration: 0ms;
      }
      [data-status='success'] {
        --bar-color: var(--war-color-success);
      }
      [data-status='error'] {
        --bar-color: var(--war-color-danger);
      }
      [data-status='paused'] {
        --bar-color: var(--war-color-warning);
      }
      [data-status='cancelled'] {
        --bar-color: var(
          --war-color-on-surface-muted,
          var(--war-color-on-surface)
        );
      }
      [part='fill'],
      [part='activity'] {
        position: absolute;
        inset: 0;
        background: var(--bar-color);
        transition:
          transform var(--bar-duration) ease-out,
          opacity var(--bar-duration) ease-out;
      }
      [part='fill'] {
        transform: scaleX(var(--progress));
        transform-origin: left center;
      }
      :host(:dir(rtl)) [part='fill'] {
        transform-origin: right center;
      }
      [data-mode='unknown'] [part='fill'],
      [part='activity'] {
        opacity: 0;
      }
      [part='activity'] {
        inline-size: 35%;
        animation: war-progress-activity 1.1s ease-in-out infinite alternate
          paused;
      }
      [data-mode='unknown'] [part='activity'] {
        opacity: 1;
        animation-play-state: running;
      }
      @keyframes war-progress-activity {
        from {
          transform: translateX(0);
        }
        to {
          transform: translateX(185%);
        }
      }
      .segment,
      .step-label {
        flex: var(--step-weight) 1 0;
        min-inline-size: 0;
      }
      .segment {
        position: relative;
      }
      .segments,
      [part='labels'] {
        display: flex;
        gap: 0.2rem;
      }
      .segments {
        position: absolute;
        inset: 0;
      }
      .segments + [part='activity'] {
        z-index: 1;
      }
      .segments .segment {
        background: var(--war-color-border-subtle, var(--war-color-border));
      }
      [part='labels'],
      [part='message'],
      [part='value'] {
        margin-block-start: 0.25rem;
      }
      .step-label {
        overflow-wrap: anywhere;
      }
      .announcement {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      @media (prefers-reduced-motion: reduce) {
        [part='track'] {
          --bar-duration: 0ms;
        }
        [part='activity'] {
          animation: none;
        }
      }
    `,
  ];

  declare value: number | undefined;
  declare min: number;
  declare max: number;
  declare indeterminate: boolean;
  declare label: string;
  declare valueFormat:
    'percent' | 'value' | ((value: number, min: number, max: number) => string);
  declare percentPrecision: number;
  declare roundMode: 'nearest' | 'floor' | 'ceil';
  declare steps:
    number | ReadonlyArray<{ label?: string; weight?: number }> | undefined;
  declare currentStep: number | undefined;
  declare status: 'active' | 'success' | 'error' | 'paused' | 'cancelled';
  declare autoReset: boolean;
  declare successMessage: string;
  declare errorMessage: string;
  declare showStatusIcon: boolean;
  declare transition: boolean;
  declare smoothing: number;
  declare throttle: number;
  declare monotonic: boolean;

  private displayed: number | undefined;
  private lastValue: number | undefined;
  private lastUpdate: number | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private urgent = false;
  private resetting = false;
  private completionSignaled = false;
  private announcement = '';
  private previousState?: WarProgressChange;
  private resetGeneration = 0;
  private readonly notifications: (() => void)[] = [];

  constructor() {
    super();
    this.min = 0;
    this.max = 100;
    this.indeterminate = false;
    this.label = 'Progress';
    this.valueFormat = 'percent';
    this.percentPrecision = 0;
    this.roundMode = 'nearest';
    this.status = 'active';
    this.autoReset = false;
    this.successMessage = 'Complete';
    this.errorMessage = 'Progress failed';
    this.showStatusIcon = true;
    this.transition = true;
    this.smoothing = 0;
    this.throttle = 0;
    this.monotonic = false;
  }

  get complete(): boolean {
    return this.metric.status === 'success';
  }

  get currentValue(): number | null {
    return this.metric.value;
  }

  get percent(): number | null {
    return this.metric.percent;
  }

  setValue(value: number | undefined): Promise<void> {
    this.urgent = true;
    this.value = value;
    this.indeterminate = value === undefined;
    this.requestUpdate();
    return this.afterAnimation();
  }

  increment(delta = 1): Promise<void> {
    if (!Number.isFinite(delta)) return this.afterAnimation();
    if (this.stepCount > 0) {
      this.urgent = true;
      this.currentStep = this.stepNumber(this.currentStep ?? 0) + delta;
      this.requestUpdate();
      return this.afterAnimation();
    }
    const range = this.range;
    const value = this.validValue(this.value)
      ? this.clampValue(this.value, range)
      : (this.lastValue ?? range.min);
    return this.setValue(value + delta);
  }

  finish(): Promise<void> {
    this.status = 'active';
    if (this.stepCount > 0) this.currentStep = this.stepCount;
    return this.setValue(this.range.max);
  }

  fail(message?: string): Promise<void> {
    if (message !== undefined) this.errorMessage = message;
    this.status = 'error';
    return this.afterAnimation();
  }

  pause(): Promise<void> {
    if (this.metric.status === 'active') this.status = 'paused';
    return this.afterAnimation();
  }

  resume(): Promise<void> {
    if (this.status === 'paused') this.status = 'active';
    return this.afterAnimation();
  }

  cancel(): Promise<void> {
    this.status = 'cancelled';
    return this.afterAnimation();
  }

  retry(): Promise<void> {
    if (
      this.status === 'error' &&
      this.emit('progress-retry', this.metric, { cancelable: true })
    ) {
      this.status = 'active';
    }
    return this.afterAnimation();
  }

  restart(): Promise<void> {
    if (
      this.status === 'cancelled' &&
      this.emit('progress-restart', this.metric, { cancelable: true })
    ) {
      this.status = 'active';
    }
    return this.afterAnimation();
  }

  reset(): Promise<void> {
    this.resetGeneration++;
    this.resetting = true;
    this.status = 'active';
    if (this.stepCount > 0) this.currentStep = 0;
    return this.setValue(this.range.min);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    this.clearTimer();
    super.disconnectedCallback();
  }

  protected override willUpdate(changes: PropertyValues<this>): void {
    const valueChanged = changes.has('value');
    const modeChanged = changes.has('indeterminate');
    const stepChanged = changes.has('currentStep');
    const rangeChanged = changes.has('min') || changes.has('max');
    const statusChanged = changes.has('status');
    const urgent = this.urgent;
    this.urgent = false;
    if (
      !modeChanged &&
      ((valueChanged && this.validValue(this.value)) ||
        (stepChanged && this.validValue(this.currentStep)))
    )
      this.indeterminate = false;
    const previousStep = changes.get('currentStep');
    if (
      stepChanged &&
      this.stepCount > 0 &&
      this.validValue(previousStep) &&
      this.validValue(this.currentStep) &&
      this.stepNumber(this.currentStep) < this.stepNumber(previousStep) &&
      this.monotonic &&
      !this.resetting &&
      !changes.has('steps')
    ) {
      this.report(this.currentStep, this.stepNumber(previousStep), 'backward', {
        min: 0,
        max: this.stepCount,
      });
      if (development)
        console.warn(
          'WarProgressBar refused backward progress in monotonic mode.',
        );
      this.currentStep = previousStep;
    }
    this.applyValue(
      urgent,
      valueChanged || rangeChanged,
      rangeChanged || modeChanged || statusChanged,
    );
    this.resetting = false;

    const state = this.metric;
    const previous = this.previousState;
    const changed =
      !previous ||
      previous.value !== state.value ||
      previous.percent !== state.percent ||
      previous.status !== state.status ||
      previous.min !== state.min ||
      previous.max !== state.max;
    this.previousState = state;
    if (changed)
      this.notifications.push(() => {
        this.emit('progress-change', state);
      });
    if (state.status === 'error' && changes.has('errorMessage'))
      this.announcement = this.statusMessage(state);
    if (
      changed &&
      (urgent ||
        previous?.status !== state.status ||
        (previous.value === null) !== (state.value === null) ||
        (previous.value !== null &&
          state.value !== null &&
          previous.value > state.value))
    ) {
      this.announcement =
        this.statusMessage(state) ||
        this.valueText(state) ||
        'Progress amount unknown';
    }

    if (!this.isAtEnd(state)) this.completionSignaled = false;
    if (state.status === 'success' && !this.completionSignaled) {
      this.completionSignaled = true;
      const generation = ++this.resetGeneration;
      this.notifications.push(() => {
        this.emit('progress-complete', state);
        if (this.autoReset) {
          void this.afterAnimation().then(() => {
            if (
              this.isConnected &&
              this.complete &&
              this.resetGeneration === generation
            )
              void this.reset();
          });
        }
      });
    }
  }

  protected override updated(): void {
    for (const notify of this.notifications.splice(0)) notify();
  }

  protected override render() {
    const state = this.metric;
    const unknown = state.value === null;
    const count = this.stepCount;
    const stepList = this.visualSteps;
    const mode = unknown && state.status === 'active' ? 'unknown' : 'known';
    const progress = unknown ? 0 : progressRatio(state.value!, state);
    const text = this.valueText(state);
    const message = this.statusMessage(state);
    const icon =
      state.status === 'error'
        ? '!'
        : state.status === 'success' && this.showStatusIcon
          ? '✓'
          : '';

    return html`
      <div
        part="track"
        role="progressbar"
        aria-label=${this.label || 'Progress'}
        aria-valuemin=${unknown ? nothing : state.min}
        aria-valuemax=${unknown ? nothing : state.max}
        aria-valuenow=${state.value ?? nothing}
        aria-valuetext=${text || nothing}
        data-mode=${mode}
        data-status=${state.status}
        class=${this.transition ? '' : 'instant'}
      >
        ${
          stepList.length > 0
            ? html`
                <div class="segments">
                  ${stepList.map(
                    (step, index) =>
                      html` <span
                        class="segment"
                        style=${styleMap({ '--step-weight': String(step.weight) })}
                      >
                        <span
                          part="fill"
                          style=${styleMap({ '--progress': Number(state.value) > index ? '1' : '0' })}
                        ></span>
                      </span>`,
                  )}
                </div>
              `
            : html`<span
                part="fill"
                style=${styleMap({ '--progress': String(progress) })}
              ></span>`
        }
        <span part="activity"></span>
      </div>
      ${
        count > 0 && stepList.some((step) => step.label)
          ? html` <div part="labels" aria-hidden="true">
              ${stepList.map(
                (step) =>
                  html` <span
                    class="step-label"
                    style=${styleMap({ '--step-weight': String(step.weight) })}
                    >${step.label}</span
                  >`,
              )}
            </div>`
          : nothing
      }
      ${text ? html`<div part="value" aria-hidden="true">${text}</div>` : nothing}
      ${
        message
          ? html`<div part="message">
              ${icon ? html`<span aria-hidden="true">${icon}</span>` : nothing}
              <span>${message}</span>
              ${
                state.status === 'error'
                  ? html`<button
                      type="button"
                      @click=${() => {
                        void this.retry();
                      }}
                    >
                      Retry
                    </button>`
                  : nothing
              }
              ${
                state.status === 'paused'
                  ? html`<button
                      type="button"
                      @click=${() => {
                        void this.resume();
                      }}
                    >
                      Resume
                    </button>`
                  : nothing
              }
              ${
                state.status === 'cancelled'
                  ? html`<button
                      type="button"
                      @click=${() => {
                        void this.restart();
                      }}
                    >
                      Restart
                    </button>`
                  : nothing
              }
            </div>`
          : nothing
      }
      <div class="announcement" role="status">${this.announcement}</div>
    `;
  }

  private get range(): ProgressRange {
    return progressRange(this.min, this.max);
  }

  private get stepCount(): number {
    if (Array.isArray(this.steps)) return this.steps.length;
    return typeof this.steps === 'number' && Number.isFinite(this.steps)
      ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.trunc(this.steps)))
      : 0;
  }

  private stepNumber(step: number): number {
    return Number.isFinite(step)
      ? Math.min(this.stepCount, Math.max(0, Math.trunc(step)))
      : 0;
  }

  private get visualSteps(): readonly { label: string; weight: number }[] {
    const count = this.stepCount;
    if (count === 0 || count > 100) return [];
    const steps: readonly (WarProgressStep | undefined)[] =
      typeof this.steps === 'number' ? [] : (this.steps ?? []);
    return Array.from({ length: count }, (_, index) => {
      const step = steps[index];
      return {
        label: typeof step?.label === 'string' ? step.label : '',
        weight:
          typeof step?.weight === 'number' &&
          Number.isFinite(step.weight) &&
          step.weight > 0
            ? Math.min(1_000_000, step.weight)
            : 1,
      };
    });
  }

  private get metric(): WarProgressChange {
    const count = this.stepCount;
    const range = count > 0 ? { min: 0, max: count } : this.range;
    const rawStatus = this.status;
    const retained =
      rawStatus === 'error' ||
      rawStatus === 'paused' ||
      rawStatus === 'cancelled';
    const step = this.currentStep;
    const numeric = retained
      ? (this.displayed ?? this.lastValue)
      : this.displayed;
    const value =
      this.indeterminate && !retained
        ? null
        : count > 0
          ? this.validValue(step)
            ? this.stepNumber(step)
            : null
          : numeric === undefined
            ? null
            : this.clampValue(numeric, range);
    const percent =
      value === null
        ? null
        : progressPercent(
            progressRatio(value, range),
            this.percentPrecision,
            this.roundMode,
            value > range.min && value < range.max,
          );
    const status = retained
      ? rawStatus
      : value === range.max
        ? 'success'
        : 'active';
    return { ...range, value, percent, status };
  }

  private validValue(value: number | undefined): value is number {
    return typeof value === 'number' && Number.isFinite(value);
  }

  private clampValue(value: number, { min, max }: ProgressRange): number {
    return Math.min(max, Math.max(min, value));
  }

  private applyValue(
    urgent: boolean,
    checked: boolean,
    reconfigure: boolean,
  ): void {
    this.clearTimer();
    const input = this.value;
    const range = this.range;
    const value = this.validValue(input)
      ? this.clampValue(input, range)
      : undefined;
    if (
      checked &&
      input !== undefined &&
      (value === undefined || value !== input)
    ) {
      this.report(
        input,
        value ?? null,
        value === undefined ? 'invalid' : 'range',
      );
    }
    if (value === undefined) {
      this.displayed = undefined;
      return;
    }
    const old = this.displayed;
    if (
      this.monotonic &&
      !this.resetting &&
      !reconfigure &&
      old !== undefined &&
      value < old
    ) {
      if (checked) {
        this.report(input!, old, 'backward');
        if (development)
          console.warn(
            'WarProgressBar refused backward progress in monotonic mode.',
          );
      }
      this.value = old;
      return;
    }
    if (old === value) return;
    if (!urgent && !reconfigure && old !== undefined && value !== range.max) {
      if (
        Number.isFinite(this.smoothing) &&
        this.smoothing > 0 &&
        Math.abs(value - old) < this.smoothing
      )
        return;
      const interval = Number.isFinite(this.throttle)
        ? Math.max(0, Math.min(60_000, this.throttle))
        : 0;
      const elapsed = performance.now() - (this.lastUpdate ?? -Infinity);
      if (elapsed < interval) {
        if (this.isConnected)
          this.timer = setTimeout(
            () => this.requestUpdate(),
            interval - elapsed,
          );
        return;
      }
    }
    this.displayed = value;
    this.lastValue = value;
    this.lastUpdate = performance.now();
  }

  private clearTimer(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
  }

  private report(
    input: number,
    value: number | null,
    reason: WarProgressRangeViolation['reason'],
    range = this.range,
  ): void {
    const detail: WarProgressRangeViolation = {
      ...range,
      input,
      value,
      reason,
    };
    this.notifications.push(() => {
      this.emit('progress-invalid', detail);
    });
  }

  private isAtEnd(state: WarProgressChange): boolean {
    return state.value === state.max;
  }

  private valueText(state: WarProgressChange): string {
    if (state.value === null) return '';
    if (this.stepCount > 0) {
      const label = this.visualSteps[state.value - 1]?.label;
      return `Step ${state.value} of ${state.max}${label ? `: ${label}` : ''}`;
    }
    if (typeof this.valueFormat === 'function')
      return this.valueFormat(state.value, state.min, state.max);
    if (this.valueFormat === 'value') return `${state.value} of ${state.max}`;
    return `${state.percent}%`;
  }

  private statusMessage(state: WarProgressChange): string {
    if (state.status === 'success') return this.successMessage || 'Complete';
    if (state.status === 'error') return this.errorMessage || 'Progress failed';
    if (state.status === 'paused') return 'Paused';
    if (state.status === 'cancelled') return 'Cancelled';
    return '';
  }

  private async afterAnimation(): Promise<void> {
    if (!this.isConnected) return;
    await this.updateComplete;
    if (!this.isConnected || !this.transition) return;
    const active = Array.from(
      this.renderRoot.querySelectorAll(animationTargets),
    )
      .flatMap((element) => element.getAnimations?.() ?? [])
      .filter((animation) =>
        Number.isFinite(animation.effect?.getComputedTiming().endTime),
      );
    await Promise.allSettled(active.map((animation) => animation.finished));
  }
}

defineWarElement('progress-bar', WarProgressBar);

declare global {
  interface HTMLElementTagNameMap {
    'war-progress-bar': WarProgressBar;
  }
  interface HTMLElementEventMap {
    'war-progress-change': CustomEvent<WarProgressChange>;
    'war-progress-complete': CustomEvent<WarProgressChange>;
    'war-progress-invalid': CustomEvent<WarProgressRangeViolation>;
    'war-progress-retry': CustomEvent<WarProgressChange>;
    'war-progress-restart': CustomEvent<WarProgressChange>;
  }
}
