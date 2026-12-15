import { html, nothing, svg, type PropertyValues } from 'lit';
import { ref } from 'lit/directives/ref.js';
import { formatMessage, type MessageValues } from '@warlockcode/warui-core';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  progressColor,
  progressDuration,
  progressEstimate,
  progressPercent,
  type ProgressMarker,
  type ProgressPart,
  type ProgressZone,
} from './progress-model.js';
import { progressBarStyles } from './progress-styles.js';
import { en as progressBarEnglish } from '@warlockcode/warui-core/i18n/messages/progress-bar';
import { registerMessages } from '../../base/messages.js';

registerMessages('progress-bar', 'en', progressBarEnglish);

const finite = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const list = <T>(value: unknown): T[] =>
  Array.isArray(value)
    ? (value as T[]).filter((item) => item !== null && item !== undefined)
    : [];

// Writes through the CSSOM so a strict style policy never blocks the layout.
const paint = (styles: Record<string, string>) =>
  ref((node) => {
    const style = (node as HTMLElement | undefined)?.style;
    if (!style) return;
    node?.removeAttribute('style');
    for (const [name, value] of Object.entries(styles))
      style.setProperty(name, value);
  });

/**
 * Displays known or unknown progress of a task.
 * @tag war-progress-bar
 * @slot label - Rich heading content.
 * @slot - Extra content below the bar.
 * @slot icon - Replaces the state glyph.
 * @csspart track - The element with the progressbar role.
 * @csspart fill - The filled portion.
 * @csspart status - The visible failure message.
 * @csspart heading - The title.
 * @csspart value - The visible value text.
 * @csspart buffer - The secondary value.
 * @csspart segment - One stacked part.
 * @csspart legend - The legend list.
 * @csspart actions - Pause, resume, cancel and retry buttons.
 * @cssprop --war-progress-bar-track - Track color.
 * @cssprop --war-progress-bar-fill - Fill color.
 * @cssprop --war-progress-bar-buffer - Secondary value color.
 * @cssprop --war-progress-bar-error-color - Fill and message color when failed.
 * @cssprop --war-progress-bar-success-color - Fill color when complete.
 * @cssprop --war-progress-bar-track-size - Track thickness.
 * @cssprop --war-progress-bar-radius - Corner radius.
 * @cssprop --war-progress-bar-duration - Fill transition time.
 * @cssprop --war-progress-bar-easing - Fill transition easing.
 * @cssprop --war-progress-bar-font-size - Text size.
 * @cssprop --war-progress-bar-circle-size - Diameter of ring shapes.
 * @cssprop --war-progress-bar-length - Length of a vertical bar.
 * @fires war-change - The value changed.
 * @fires war-complete - The maximum was reached.
 * @fires war-state-change - The state changed.
 * @fires war-seek - A user chose a new value.
 * @fires war-range-change - A user moved the selected range.
 * @fires war-action - A pause, resume, cancel or retry button was used.
 * @fires war-loop - A looping task started again.
 */
export class WarProgressBar extends WarElement {
  static override properties = {
    value: { type: Number, reflect: true },
    min: { type: Number, reflect: true },
    max: { type: Number, reflect: true },
    indeterminate: { type: Boolean, reflect: true },
    status: { type: String, reflect: true },
    label: { type: String },
    errorMessage: { type: String, attribute: 'error-message' },
    name: { type: String, reflect: true },
    percentPrecision: { type: Number, attribute: 'percent-precision' },
    roundMode: { type: String, attribute: 'round-mode' },
    steps: { type: Array },
    currentStep: { type: Number, attribute: 'current-step' },
    autoReset: { type: Number, attribute: 'auto-reset' },
    throttle: { type: Number },
    monotonic: { type: Boolean },
    buffer: { type: Number },
    segments: { type: Array },
    zones: { type: Array },
    markers: { type: Array },
    target: { type: Number },
    limit: { type: Number },
    rangeStart: { type: Number, attribute: 'range-start' },
    rangeEnd: { type: Number, attribute: 'range-end' },
    previous: { type: Number },
    semantics: { type: String },
    legend: { type: Boolean },
    sortLegend: { type: Boolean, attribute: 'sort-legend' },
    showValue: { type: Boolean, attribute: 'show-value' },
    valueFormat: { type: String, attribute: 'value-format' },
    formatOptions: { type: Object, attribute: 'format-options' },
    formatter: { attribute: false },
    unit: { type: String },
    heading: { type: String },
    description: { type: String },
    caption: { type: String },
    statusText: { type: String, attribute: 'status-text' },
    showEta: { type: Boolean, attribute: 'show-eta' },
    showElapsed: { type: Boolean, attribute: 'show-elapsed' },
    showStateIcon: { type: Boolean, attribute: 'show-state-icon' },
    textPosition: { type: String, attribute: 'text-position', reflect: true },
    minimal: { type: Boolean },
    remainingItems: { type: Number, attribute: 'remaining-items' },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    blocks: { type: Number },
    color: { type: String },
    striped: { type: Boolean, reflect: true },
    animated: { type: Boolean, reflect: true },
    gradient: { type: Boolean, reflect: true },
    shimmer: { type: Boolean, reflect: true },
    pattern: { type: Boolean, reflect: true },
    indeterminateStyle: {
      type: String,
      attribute: 'indeterminate-style',
      reflect: true,
    },
    orientation: { type: String, reflect: true },
    density: { type: String, reflect: true },
    contrast: { type: String, reflect: true },
    showDelay: { type: Number, attribute: 'show-delay' },
    minVisible: { type: Number, attribute: 'min-visible' },
    autoHide: { type: Number, attribute: 'auto-hide' },
    celebrate: { type: Boolean, reflect: true },
    pauseWhenHidden: { type: Boolean, attribute: 'pause-when-hidden' },
    loop: { type: Boolean },
    pulse: { type: Boolean, reflect: true },
    frameSync: { type: Boolean, attribute: 'frame-sync' },
    countUp: { type: Number, attribute: 'count-up' },
    interactive: { type: Boolean, reflect: true },
    step: { type: Number },
    disabled: { type: Boolean, reflect: true },
    controls: { type: Boolean },
    textAlternative: { type: Boolean, attribute: 'text-alternative' },
    describeChanges: { type: Boolean, attribute: 'describe-changes' },
    announceEvery: { type: Number, attribute: 'announce-every' },
    messages: { type: Object },
    persistKey: { type: String, attribute: 'persist-key' },
    storage: { attribute: false },
    clock: { attribute: false },
    onUsage: { attribute: false },
    announcement: { state: true },
    shownValue: { state: true },
    counted: { state: true },
  };

  static override styles = [WarElement.styles, progressBarStyles];

  declare value: number;
  declare min: number;
  declare max: number;
  /** Shows activity without a known value. */
  declare indeterminate: boolean;
  declare status: 'active' | 'success' | 'error' | 'paused' | 'cancelled';
  /** Accessible name of the progress bar. */
  declare label: string;
  /** Visible and announced failure text. */
  declare errorMessage: string;
  /** Form field name; the value is submitted with the form. */
  declare name: string;
  /** Decimal places of the percentage. */
  declare percentPrecision: number;
  /** Rounding that still never shows 100 early. */
  declare roundMode: 'floor' | 'round' | 'ceil';
  /** Discrete steps; each `value` is its relative width. */
  declare steps: {
    value: number;
    label?: string;
    color?: string;
    description?: string;
  }[];
  /** Number of finished steps. */
  declare currentStep: number | null;
  /** Milliseconds after completion before returning to `min`. */
  declare autoReset: number;
  /** Minimum milliseconds between visual updates. */
  declare throttle: number;
  /** Ignores values lower than the one already shown. */
  declare monotonic: boolean;
  /** Secondary value, for example buffered media. */
  declare buffer: number | null;
  /** Stacked parts or tasks. */
  declare segments: {
    value: number;
    label?: string;
    color?: string;
    description?: string;
  }[];
  /** Threshold bands; the one holding the value colours the fill. */
  declare zones: { from: number; color?: string; label?: string }[];
  /** Named milestones. */
  declare markers: { value: number; label?: string }[];
  declare target: number | null;
  declare limit: number | null;
  declare rangeStart: number | null;
  declare rangeEnd: number | null;
  /** Earlier value to compare against. */
  declare previous: number | null;
  /** `meter` for a gauge of a level rather than task progress. */
  declare semantics: 'progress' | 'meter';
  declare legend: boolean;
  /** Orders the legend by locale collation. */
  declare sortLegend: boolean;
  declare showValue: boolean;
  declare valueFormat: 'percent' | 'fraction' | 'value';
  /** `Intl.NumberFormat` options for values (currency, unit). */
  declare formatOptions: Intl.NumberFormatOptions | null;
  /** Full control over the value text. */
  declare formatter:
    ((value: number, max: number, locale: string) => string) | null;
  declare unit: string;
  declare heading: string;
  declare description: string;
  declare caption: string;
  declare statusText: string;
  declare showEta: boolean;
  declare showElapsed: boolean;
  declare showStateIcon: boolean;
  declare textPosition: 'outside' | 'inside';
  /** Only the track is visible; text stays available to assistive tools. */
  declare minimal: boolean;
  /** Pending item count, worded with plural rules. */
  declare remainingItems: number | null;
  declare size: 'sm' | 'md' | 'lg';
  declare shape: 'linear' | 'circle' | 'semicircle' | 'blocks' | 'top';
  /** Number of cells of the blocks shape. */
  declare blocks: number;
  /** Theme colour name or `var(--token)` of the fill. */
  declare color: string;
  declare striped: boolean;
  declare animated: boolean;
  declare gradient: boolean;
  declare shimmer: boolean;
  /** Adds textures so parts differ without colour. */
  declare pattern: boolean;
  declare indeterminateStyle: 'slide' | 'pulse' | 'stripes';
  declare orientation: 'horizontal' | 'vertical';
  declare density: 'compact' | 'regular' | 'comfortable';
  declare contrast: 'normal' | 'high';
  /** Milliseconds to wait before appearing. */
  declare showDelay: number;
  /** Minimum milliseconds on screen once shown, before auto hide. */
  declare minVisible: number;
  /** Milliseconds after completion before hiding; negative never hides. */
  declare autoHide: number;
  declare celebrate: boolean;
  declare pauseWhenHidden: boolean;
  declare loop: boolean;
  declare pulse: boolean;
  /** Renders at most once per animation frame. */
  declare frameSync: boolean;
  /** Milliseconds over which the number counts to a new value. */
  declare countUp: number;
  /** Lets users choose the value by pointer or keyboard. */
  declare interactive: boolean;
  /** Keyboard increment of an interactive bar. */
  declare step: number;
  declare disabled: boolean;
  /** Shows pause, resume, cancel and retry buttons. */
  declare controls: boolean;
  /** Adds a table of all values for non-visual reading. */
  declare textAlternative: boolean;
  /** Announces how much changed, not only the current value. */
  declare describeChanges: boolean;
  /** Percent between announcements. */
  declare announceEvery: number;
  /** Per-instance string overrides. */
  declare messages: Record<
    string,
    | string
    | {
        type: 'plural' | 'select';
        argument: string;
        variants: { other: string } & Record<string, string>;
      }
  > | null;
  /** Storage key to restore the value after a reload. */
  declare persistKey: string;
  declare storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;
  /** Time source in milliseconds; replace it for deterministic output. */
  declare clock: () => number;
  /** Local usage hook; nothing is ever sent anywhere. */
  declare onUsage:
    ((name: string, detail: Record<string, unknown>) => void) | null;
  /** @internal */
  declare private announcement: string;
  /** @internal */
  declare private shownValue: number;
  /** @internal */
  declare private counted: number | null;

  private readonly localize = new LocalizeController(this);
  private form: HTMLFormElement | null = null;
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();
  private samples: { at: number; value: number }[] = [];
  private milestone = -1;
  private spoken = 0;
  private startedAt = 0;
  private shownAt = 0;
  private lastPaint = -Infinity;
  private lastState = '';
  private frame = 0;
  private renders = 0;

  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.indeterminate = false;
    this.status = 'active';
    this.label =
      this.errorMessage =
      this.name =
      this.unit =
      this.heading =
      this.description =
      this.caption =
      this.statusText =
      this.color =
      this.persistKey =
      this.announcement =
        '';
    this.percentPrecision = 0;
    this.roundMode = 'floor';
    this.steps = [];
    this.segments = [];
    this.zones = [];
    this.markers = [];
    this.currentStep = this.buffer = this.target = this.limit = null;
    this.rangeStart = this.rangeEnd = this.previous = null;
    this.remainingItems = this.formatOptions = this.formatter = null;
    this.messages = this.storage = this.onUsage = this.counted = null;
    this.autoReset = this.throttle = this.showDelay = this.minVisible = 0;
    this.countUp = this.shownValue = 0;
    this.autoHide = -1;
    this.monotonic = this.legend = this.sortLegend = false;
    this.showValue = this.showEta = this.showElapsed = false;
    this.showStateIcon = this.minimal = this.striped = false;
    this.animated = this.gradient = this.shimmer = this.pattern = false;
    this.celebrate = this.pauseWhenHidden = this.loop = this.pulse = false;
    this.frameSync = this.interactive = this.disabled = false;
    this.controls = this.textAlternative = this.describeChanges = false;
    this.semantics = 'progress';
    this.valueFormat = 'percent';
    this.textPosition = 'outside';
    this.size = 'md';
    this.shape = 'linear';
    this.blocks = 10;
    this.indeterminateStyle = 'slide';
    this.orientation = 'horizontal';
    this.density = 'regular';
    this.contrast = 'normal';
    this.step = 1;
    this.announceEvery = 25;
    this.clock = () => Date.now();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.startedAt = this.clock();
    this.samples = [];
    this.restore();
    this.form = this.closest('form');
    this.form?.addEventListener('formdata', this.formData);
    this.ownerDocument.addEventListener('visibilitychange', this.visibility);
    if (this.showDelay > 0) {
      this.toggleAttribute('data-hidden', true);
      this.later('show', this.showDelay, () => this.reveal());
    } else this.shownAt = this.clock();
    if (this.showElapsed) this.tick();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.ownerDocument.removeEventListener('visibilitychange', this.visibility);
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
    cancelAnimationFrame?.(this.frame);
    this.form?.removeEventListener('formdata', this.formData);
  }

  private readonly formData = (event: FormDataEvent): void => {
    if (this.name && !this.disabled && !this.indeterminate)
      event.formData.append(this.name, String(this.range.now));
  };

  /** Sets the value and returns the clamped result. */
  setValue(value: number): number {
    this.value = value;
    return this.range.now;
  }

  increment(by = this.step): number {
    return this.setValue(this.range.now + by);
  }

  complete(): void {
    this.indeterminate = false;
    this.status = 'success';
    this.value = this.range.max;
  }

  fail(message = ''): void {
    this.errorMessage = message;
    this.status = 'error';
  }

  pause(): void {
    if (this.status === 'active') this.status = 'paused';
  }

  resume(): void {
    if (this.status === 'paused') this.status = 'active';
  }

  cancel(): void {
    this.status = 'cancelled';
  }

  reset(): void {
    this.status = 'active';
    this.errorMessage = '';
    this.value = this.shownValue = this.range.min;
    this.samples = [];
    this.startedAt = this.clock();
    this.removeAttribute('data-hidden');
    if (this.persistKey) this.store?.removeItem(this.persistKey);
  }

  /** Plain data describing what is shown, for tests and bug reports. */
  snapshot(): {
    value: number;
    min: number;
    max: number;
    percent: number;
    state: string;
    text: string;
    renders: number;
  } {
    const { min, max, now, ratio } = this.range;
    return {
      value: now,
      min,
      max,
      percent: this.percent(ratio),
      state: this.state,
      text: this.valueText,
      renders: this.renders,
    };
  }

  private get range() {
    const steps = list<ProgressPart>(this.steps);
    if (steps.length) {
      const widths = steps.map((s) => Math.max(0, finite(s.value, 1)) || 1);
      const total = widths.reduce((sum, w) => sum + w, 0);
      const done = Math.min(
        steps.length,
        Math.max(0, Math.trunc(finite(this.currentStep, 0))),
      );
      const now = widths.slice(0, done).reduce((sum, w) => sum + w, 0);
      return { min: 0, max: total, now, ratio: now / total };
    }
    const a = finite(this.min, 0);
    const b = finite(this.max, 100);
    const min = Math.min(a, b);
    const max = Math.max(a, b) === min ? min + 1 : Math.max(a, b);
    const parts = list<ProgressPart>(this.segments);
    const raw = parts.length
      ? min + parts.reduce((sum, p) => sum + Math.max(0, finite(p.value, 0)), 0)
      : finite(
          this.throttle > 0 || this.monotonic ? this.shownValue : this.value,
          min,
        );
    const now = Math.min(max, Math.max(min, raw));
    return { min, max, now, ratio: (now - min) / (max - min) };
  }

  private ratioOf(value: number): number {
    const { min, max } = this.range;
    return Math.min(1, Math.max(0, (finite(value, min) - min) / (max - min)));
  }

  private at(value: number): string {
    return `${this.ratioOf(value) * 100}%`;
  }

  private get state(): string {
    if (this.disabled) return 'disabled';
    if (this.status === 'success') return 'complete';
    if (this.status !== 'active') return this.status;
    if (this.indeterminate) return 'indeterminate';
    const { ratio } = this.range;
    if (ratio >= 1 && this.semantics !== 'meter') return 'complete';
    return ratio > 0 ? 'active' : 'idle';
  }

  private text(key: string, values?: MessageValues): string {
    const own = this.messages?.[key];
    return own === undefined
      ? this.localize.message(key, values)
      : formatMessage(own, this.localize.locale, values);
  }

  private number(value: number, options?: Intl.NumberFormatOptions): string {
    const { locale } = this.localize;
    try {
      return new Intl.NumberFormat(locale, {
        ...this.formatOptions,
        ...options,
      }).format(value);
    } catch {
      return new Intl.NumberFormat(locale).format(value);
    }
  }

  private percent(ratio: number): number {
    return progressPercent(ratio, this.percentPrecision, this.roundMode);
  }

  private get failure(): string {
    return this.errorMessage || this.text('progressBarError');
  }

  private get display(): string {
    const { max, ratio } = this.range;
    const now = this.counted ?? this.range.now;
    if (this.formatter) return this.formatter(now, max, this.localize.locale);
    const unit = this.unit ? ` ${this.unit}` : '';
    if (this.valueFormat === 'value') return `${this.number(now)}${unit}`;
    if (this.valueFormat === 'fraction')
      return `${this.number(now)} / ${this.number(max)}${unit}`;
    const shown =
      this.counted === null
        ? this.percent(ratio)
        : this.percent(this.ratioOf(now));
    return this.text('progressBarValue', {
      percent: new Intl.NumberFormat(this.localize.locale).format(shown),
    });
  }

  private get valueText(): string {
    if (!Number.isFinite(this.value)) return this.text('progressBarInvalid');
    if (this.status === 'error') return this.failure;
    if (this.status === 'paused') return this.text('progressBarPaused');
    if (this.status === 'cancelled') return this.text('progressBarCancelled');
    if (this.indeterminate) return this.text('progressBarUnknown');
    const parts: string[] = [];
    const steps = list<ProgressPart>(this.steps);
    if (steps.length) {
      const current = Math.min(
        steps.length,
        Math.max(0, Math.trunc(finite(this.currentStep, 0))),
      );
      parts.push(
        this.text('progressBarStep', { current, total: steps.length }),
      );
      const name = steps[current - 1]?.label;
      if (name) parts.push(name);
    } else parts.push(this.display);
    const percentOf = (value: number) => this.percent(this.ratioOf(value));
    if (this.buffer !== null)
      parts.push(
        this.text('progressBarBuffered', { percent: percentOf(this.buffer) }),
      );
    if (this.target !== null)
      parts.push(
        this.text('progressBarTarget', { value: this.number(this.target) }),
      );
    if (this.limit !== null) {
      parts.push(
        this.text('progressBarLimit', { value: this.number(this.limit) }),
      );
      if (this.range.now > this.limit)
        parts.push(this.text('progressBarOverLimit'));
    }
    if (this.rangeStart !== null && this.rangeEnd !== null)
      parts.push(
        this.text('progressBarRange', {
          from: this.number(this.rangeStart),
          to: this.number(this.rangeEnd),
        }),
      );
    if (this.previous !== null)
      parts.push(this.delta(this.range.now - this.previous));
    const zone = this.zone;
    if (zone?.label) parts.push(zone.label);
    return parts.join(', ');
  }

  private delta(change: number): string {
    return this.text('progressBarDelta', {
      delta: this.number(change, { signDisplay: 'exceptZero' }),
    });
  }

  private get zone(): ProgressZone | undefined {
    return list<ProgressZone>(this.zones)
      .filter((zone) => this.range.now >= zone.from)
      .sort((a, b) => b.from - a.from)[0];
  }

  private get store() {
    if (this.storage) return this.storage;
    try {
      return this.ownerDocument.defaultView?.localStorage;
    } catch {
      return undefined;
    }
  }

  private restore(): void {
    if (!this.persistKey) return;
    try {
      const saved = this.store?.getItem(this.persistKey);
      if (saved != null && Number.isFinite(Number(saved)))
        this.value = Number(saved);
    } catch {
      // A blocked storage only loses the resume convenience.
    }
  }

  private later(key: string, ms: number, run: () => void): void {
    clearTimeout(this.timers.get(key));
    this.timers.set(
      key,
      setTimeout(() => {
        this.timers.delete(key);
        run();
      }, ms),
    );
  }

  private tick(): void {
    this.later('elapsed', 1000, () => {
      if (this.status === 'active' && this.state !== 'complete')
        this.requestUpdate();
      this.tick();
    });
  }

  private reveal(): void {
    if (this.state === 'complete') return;
    this.shownAt = this.clock();
    this.removeAttribute('data-hidden');
  }

  private readonly visibility = (): void => {
    this.toggleAttribute(
      'data-document-hidden',
      this.pauseWhenHidden && this.ownerDocument.visibilityState === 'hidden',
    );
  };

  private notify(name: string, detail: Record<string, unknown>): void {
    this.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
    this.onUsage?.(name, detail);
  }

  protected override async scheduleUpdate(): Promise<void> {
    if (this.frameSync && this.hasUpdated)
      await new Promise((resolve) => requestAnimationFrame(resolve));
    await super.scheduleUpdate();
  }

  private accept(changed: PropertyValues): void {
    const next = finite(this.value, finite(this.min, 0));
    if (!this.hasUpdated) {
      this.shownValue = next;
      return;
    }
    if (!changed.has('value')) return;
    if (this.monotonic && next < this.shownValue) return;
    const wait = this.lastPaint + this.throttle - this.clock();
    if (this.throttle > 0 && wait > 0 && next < this.range.max) {
      this.later('throttle', wait, () => {
        this.lastPaint = this.clock();
        this.shownValue = this.value;
      });
      return;
    }
    clearTimeout(this.timers.get('throttle'));
    this.lastPaint = this.clock();
    if (this.countUp > 0) this.count(this.shownValue, next);
    this.shownValue = next;
  }

  private count(from: number, to: number): void {
    const view = this.ownerDocument.defaultView;
    if (view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    cancelAnimationFrame(this.frame);
    const start = this.clock();
    this.counted = from;
    const step = () => {
      const t = Math.min(1, (this.clock() - start) / this.countUp);
      this.counted = t < 1 ? Math.round(from + (to - from) * t) : null;
      if (t < 1) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  override willUpdate(changed: PropertyValues): void {
    this.accept(changed);
    if (changed.has('value') || changed.has('shownValue'))
      this.samples = [
        ...this.samples.slice(-9),
        { at: this.clock(), value: this.range.now },
      ];
    this.announce(changed);
  }

  // Announce failures, state changes and each interval reached, not every tick.
  private announce(changed: PropertyValues): void {
    const state = this.state;
    const every = Math.min(100, Math.max(1, finite(this.announceEvery, 25)));
    const failed = state === 'error';
    const milestone = failed
      ? -2
      : state === 'paused'
        ? -3
        : state === 'cancelled'
          ? -4
          : this.indeterminate
            ? -1
            : state === 'complete'
              ? Infinity
              : Math.floor((this.range.ratio * 100) / every);
    if (milestone === this.milestone && !changed.has('errorMessage')) return;
    const first = !this.hasUpdated;
    this.milestone = milestone;
    if (failed) this.announcement = this.failure;
    else if (first || milestone === 0 || milestone === -1)
      this.announcement = '';
    else if (milestone === Infinity)
      this.announcement = this.text('progressBarComplete');
    else if (this.describeChanges)
      this.announcement = `${this.display}, ${this.delta(this.range.now - this.spoken)}`;
    else if (milestone < 0) this.announcement = this.valueText;
    else this.announcement = this.display;
    this.spoken = this.range.now;
  }

  override updated(changed: PropertyValues): void {
    this.renders++;
    const state = this.state;
    const { now, max } = this.range;
    this.setAttribute('data-state', state);
    if (changed.has('shownValue') && changed.get('shownValue') !== undefined) {
      this.notify('war-change', { value: now });
      if (this.persistKey) this.store?.setItem(this.persistKey, String(now));
    }
    if (state === this.lastState) return;
    const previous = this.lastState;
    this.lastState = state;
    if (!previous) return;
    this.notify('war-state-change', { state, previous });
    if (state !== 'complete') {
      clearTimeout(this.timers.get('hide'));
      clearTimeout(this.timers.get('reset'));
      return;
    }
    this.notify('war-complete', { value: max });
    if (this.timers.has('show')) {
      clearTimeout(this.timers.get('show'));
      return;
    }
    if (this.loop || this.autoReset > 0)
      this.later('reset', Math.max(0, this.autoReset), () => {
        this.reset();
        if (this.loop) this.notify('war-loop', {});
      });
    else if (this.autoHide >= 0) {
      const visible = this.clock() - this.shownAt;
      this.later(
        'hide',
        Math.max(this.autoHide, this.minVisible - visible),
        () => this.toggleAttribute('data-hidden', true),
      );
    }
  }

  private seek(value: number, rangeStart = false): void {
    if (this.disabled) return;
    const { min, max } = this.range;
    const next = Math.min(max, Math.max(min, value));
    if (this.rangeStart !== null && this.rangeEnd !== null) {
      if (rangeStart) this.rangeStart = Math.min(next, this.rangeEnd);
      else this.rangeEnd = Math.max(next, this.rangeStart);
      this.notify('war-range-change', {
        start: this.rangeStart,
        end: this.rangeEnd,
      });
      return;
    }
    this.value = next;
    this.notify('war-seek', { value: next });
  }

  private readonly keydown = (event: KeyboardEvent): void => {
    if (!this.interactive || this.disabled) return;
    const { min, max } = this.range;
    const range = this.rangeStart !== null && this.rangeEnd !== null;
    const start = range && event.shiftKey;
    const from = range
      ? ((start ? this.rangeStart : this.rangeEnd) ?? min)
      : this.range.now;
    const forward = this.localize.direction === 'rtl' ? -1 : 1;
    const step = finite(this.step, 1) || 1;
    const page = Math.max(step, (max - min) / 10);
    const moves: Record<string, number> = {
      ArrowRight: from + step * forward,
      ArrowLeft: from - step * forward,
      ArrowUp: from + step,
      ArrowDown: from - step,
      PageUp: from + page,
      PageDown: from - page,
      Home: min,
      End: max,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.seek(next, start);
  };

  private readonly pointer = (event: PointerEvent): void => {
    if (!this.interactive || this.disabled) return;
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    if (!box.width || !box.height) return;
    let ratio =
      this.orientation === 'vertical'
        ? (box.bottom - event.clientY) / box.height
        : (event.clientX - box.left) / box.width;
    if (this.localize.direction === 'rtl' && this.orientation !== 'vertical')
      ratio = 1 - ratio;
    const { min, max } = this.range;
    const step = finite(this.step, 1) || 1;
    const value = min + Math.round((ratio * (max - min)) / step) * step;
    const start =
      this.rangeStart !== null &&
      this.rangeEnd !== null &&
      Math.abs(value - this.rangeStart) < Math.abs(value - this.rangeEnd);
    this.seek(value, start);
  };

  private act(action: 'pause' | 'resume' | 'cancel' | 'retry'): void {
    const event = new CustomEvent('war-action', {
      detail: { action },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    if (!this.dispatchEvent(event)) return;
    this.onUsage?.('war-action', { action });
    if (action === 'retry') this.reset();
    else this[action]();
  }

  private renderParts() {
    const { min, max } = this.range;
    let offset = 0;
    return list<ProgressPart>(this.segments).map((part, index) => {
      const size = (Math.max(0, finite(part.value, 0)) / (max - min)) * 100;
      const start = offset;
      offset += size;
      const title = [part.label, this.number(part.value), part.description]
        .filter(Boolean)
        .join(': ');
      return html`<span
        class="part"
        part="segment"
        role="img"
        tabindex="0"
        aria-label=${title}
        title=${title}
        ${paint({
          'inset-inline-start': `${Math.min(100, start)}%`,
          'inline-size': `${Math.min(100 - Math.min(100, start), size)}%`,
          'background-color': progressColor(part.color, index),
        })}
      ></span>`;
    });
  }

  private renderTrack() {
    const { now, ratio } = this.range;
    const cells = this.shape === 'blocks';
    if (cells) {
      const count = Math.min(200, Math.max(1, Math.trunc(this.blocks) || 10));
      return Array.from(
        { length: count },
        (_, index) =>
          html`<span
            class="cell"
            ?data-filled=${!this.indeterminate && (index + 1) / count <= ratio}
          ></span>`,
      );
    }
    const zone = this.zone;
    const fill = zone?.color ?? this.color;
    const parts = list<ProgressPart>(this.segments);
    return html`
      ${list<ProgressZone>(this.zones).map(
        (item, index) =>
          html`<span
            class="zone"
            title=${item.label ?? ''}
            ${paint({
              'inset-inline-start': this.at(item.from),
              'inline-size': `${100 - this.ratioOf(item.from) * 100}%`,
              'background-color': progressColor(item.color, index),
            })}
          ></span>`,
      )}
      ${
        this.buffer === null
          ? nothing
          : html`<span
              class="buffer"
              part="buffer"
              ${paint({ 'inline-size': this.at(this.buffer) })}
            ></span>`
      }
      ${
        this.rangeStart === null || this.rangeEnd === null
          ? nothing
          : html`<span
              class="range"
              ${paint({
                'inset-inline-start': this.at(this.rangeStart),
                'inline-size': `${Math.max(0, this.ratioOf(this.rangeEnd) - this.ratioOf(this.rangeStart)) * 100}%`,
              })}
            ></span>`
      }
      ${
        parts.length
          ? this.renderParts()
          : html`<span
              class="fill"
              part="fill"
              ${paint({
                ...(this.indeterminate
                  ? {}
                  : { 'inline-size': `${ratio * 100}%` }),
                ...(fill ? { 'background-color': progressColor(fill) } : {}),
              })}
            ></span>`
      }
      ${list<ProgressMarker>(this.markers).map((marker) => {
        const title = `${marker.label ?? ''} ${this.number(marker.value)}`;
        return html`<span
          class="marker"
          role="img"
          tabindex="0"
          title=${title}
          aria-label=${title}
          ?data-reached=${now >= marker.value}
          ${paint({ 'inset-inline-start': this.at(marker.value) })}
        ></span>`;
      })}
      ${(['target', 'limit'] as const).map((kind) => {
        const value = this[kind];
        return value === null
          ? nothing
          : html`<span
              class=${kind}
              ${paint({ 'inset-inline-start': this.at(value) })}
            ></span>`;
      })}
      ${
        this.textPosition === 'inside' && !this.indeterminate
          ? html`<span class="inside" aria-hidden="true"
              ><span>${this.display}</span></span
            >`
          : nothing
      }
    `;
  }

  private renderArc() {
    const semi = this.shape === 'semicircle';
    const length = semi ? Math.PI * 42 : 2 * Math.PI * 42;
    const filled = length * (this.indeterminate ? 0.25 : this.range.ratio);
    const path = semi
      ? 'M 8 50 A 42 42 0 0 1 92 50'
      : 'M 50 8 A 42 42 0 1 1 49.99 8';
    return html`<svg
      viewBox=${semi ? '0 0 100 56' : '0 0 100 100'}
      aria-hidden="true"
      ?data-indeterminate=${this.indeterminate && !semi}
    >
      ${svg`<path class="arc-track" d=${path} stroke-width="8"></path>
      <path class="arc" part="fill" d=${path} stroke-width="8"
        stroke-dasharray=${`${filled} ${length}`}></path>`}
    </svg>`;
  }

  private renderMeta() {
    const items: string[] = [];
    const { max, now } = this.range;
    const { locale } = this.localize;
    if (this.showElapsed)
      items.push(
        this.text('progressBarElapsed', {
          time: progressDuration(this.clock() - this.startedAt, locale),
        }),
      );
    const estimate =
      this.showEta && now < max && this.status === 'active'
        ? progressEstimate(this.samples, max)
        : null;
    if (estimate) {
      const speed = this.number(estimate.speed, { maximumFractionDigits: 1 });
      items.push(
        this.text('progressBarRemaining', {
          time: progressDuration(estimate.remaining, locale),
        }),
        this.text('progressBarFinish', {
          time: new Intl.DateTimeFormat(locale, {
            timeStyle: 'short',
          }).format(this.clock() + estimate.remaining),
        }),
        this.text('progressBarSpeed', {
          speed: this.unit ? `${speed} ${this.unit}` : speed,
        }),
      );
    }
    if (this.remainingItems !== null)
      items.push(this.text('progressBarLeft', { count: this.remainingItems }));
    if (this.previous !== null) items.push(this.delta(now - this.previous));
    return items.length
      ? html`<div class="meta">
          ${items.map((item) => html`<span>${item}</span>`)}
        </div>`
      : nothing;
  }

  private get rows(): (readonly [string, string])[] {
    const rows: (readonly [string, string])[] = [
      [this.name || this.accessibleName, this.valueText],
    ];
    for (const part of list<ProgressPart>(this.segments))
      rows.push([part.label ?? '', this.number(part.value)]);
    for (const marker of list<ProgressMarker>(this.markers))
      rows.push([marker.label ?? '', this.number(marker.value)]);
    return rows;
  }

  private get accessibleName(): string {
    return (
      this.label ||
      this.getAttribute('aria-label') ||
      this.heading ||
      this.text('progressBarLabel')
    );
  }

  private renderLists() {
    const steps = list<ProgressPart>(this.steps);
    const parts = list<ProgressPart>(this.segments);
    const entries = parts.map((part, index) => ({ part, index }));
    if (this.sortLegend) {
      const collator = new Intl.Collator(this.localize.locale, {
        numeric: true,
      });
      entries.sort((a, b) =>
        collator.compare(a.part.label ?? '', b.part.label ?? ''),
      );
    }
    return html`
      ${
        steps.some((s) => s.label)
          ? html`<ol class="steps">
              ${steps.map(
                (item, index) =>
                  html`<li
                    aria-current=${
                      index + 1 === this.currentStep ? 'step' : nothing
                    }
                  >
                    <bdi>${item.label}</bdi>
                    <small>${item.description}</small>
                  </li>`,
              )}
            </ol>`
          : nothing
      }
      ${
        this.legend && parts.length
          ? html`<ul class="legend" part="legend">
              ${entries.map(
                ({ part, index }) =>
                  html`<li>
                    <span
                      class="swatch"
                      ${paint({
                        'background-color': progressColor(part.color, index),
                      })}
                    ></span>
                    <bdi>${part.label}</bdi> ${this.number(part.value)}
                  </li>`,
              )}
            </ul>`
          : nothing
      }
      ${
        this.textAlternative
          ? html`<table class="sr-only">
              <caption>
                ${this.text('progressBarData')}
              </caption>
              <tr>
                <th>${this.text('progressBarName')}</th>
                <th>${this.text('progressBarAmount')}</th>
              </tr>
              ${this.rows.map(
                ([name, value]) =>
                  html`<tr>
                    <th scope="row">${name}</th>
                    <td>${value}</td>
                  </tr>`,
              )}
            </table>`
          : nothing
      }
    `;
  }

  private renderActions() {
    if (!this.controls) return nothing;
    const actions =
      this.status === 'active'
        ? this.state === 'complete'
          ? []
          : (['pause', 'cancel'] as const)
        : this.status === 'paused'
          ? (['resume', 'cancel'] as const)
          : this.status === 'success'
            ? []
            : (['retry'] as const);
    return html`<div class="actions" part="actions">
      ${actions.map(
        (action) =>
          html`<button
            type="button"
            data-action=${action}
            ?disabled=${this.disabled}
            @click=${() => this.act(action)}
          >
            ${this.text(
              `progressBar${action[0]?.toUpperCase()}${action.slice(1)}`,
            )}
          </button>`,
      )}
    </div>`;
  }

  override render() {
    const { min, max, now } = this.range;
    const state = this.state;
    const arc = this.shape === 'circle' || this.shape === 'semicircle';
    const glyphs: Record<string, string> = {
      complete: '✓',
      error: '!',
      paused: '‖',
      cancelled: '×',
    };
    const head =
      !this.minimal &&
      (this.heading ||
        this.showValue ||
        this.showStateIcon ||
        this.querySelector('[slot="label"]'));
    return html`
      ${
        head
          ? html`<div class="head">
              <span class="heading" part="heading"
                ><slot name="label"><bdi>${this.heading}</bdi></slot></span
              >
              <span class="value" part="value" aria-hidden="true">
                ${
                  this.showStateIcon
                    ? html`<slot name="icon">${glyphs[state] ?? ''}</slot>`
                    : nothing
                }
                ${this.showValue && !this.indeterminate ? this.display : ''}
              </span>
            </div>`
          : nothing
      }
      ${
        this.description && !this.minimal
          ? html`<div class="description" id="description">
              <bdi>${this.description}</bdi>
            </div>`
          : nothing
      }
      ${arc ? this.renderArc() : nothing}
      <div
        class=${arc ? 'sr-only' : this.shape === 'blocks' ? 'track cells' : 'track'}
        part="track"
        data-testid="progress-track"
        role=${
          this.interactive
            ? 'slider'
            : this.semantics === 'meter'
              ? 'meter'
              : 'progressbar'
        }
        tabindex=${this.interactive ? (this.disabled ? '-1' : '0') : nothing}
        aria-label=${this.accessibleName}
        aria-describedby=${
          this.description && !this.minimal ? 'description' : nothing
        }
        aria-valuemin=${min}
        aria-valuemax=${max}
        aria-valuenow=${this.indeterminate ? nothing : now}
        aria-valuetext=${this.valueText}
        aria-busy=${state === 'indeterminate' || state === 'active'}
        aria-disabled=${this.disabled ? 'true' : nothing}
        aria-orientation=${this.interactive ? this.orientation : nothing}
        ?data-indeterminate=${this.indeterminate}
        @keydown=${this.keydown}
        @pointerdown=${this.pointer}
      >
        ${arc ? nothing : this.renderTrack()}
      </div>
      ${
        this.status === 'error'
          ? html`<div class="status" part="status">! ${this.failure}</div>`
          : nothing
      }
      ${
        this.statusText
          ? html`<div class="note" role="status">
              <bdi>${this.statusText}</bdi>
            </div>`
          : nothing
      }
      ${this.minimal ? nothing : this.renderMeta()}
      ${
        this.caption && !this.minimal
          ? html`<div class="caption"><bdi>${this.caption}</bdi></div>`
          : nothing
      }
      ${this.renderLists()} ${this.renderActions()}
      <slot></slot>
      <span class="sr-only" role="status" aria-atomic="true"
        >${this.announcement}</span
      >
    `;
  }
}

defineWarElement('progress-bar', WarProgressBar);
