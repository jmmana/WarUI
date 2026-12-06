import { css, html, nothing, type PropertyValues } from 'lit';
import {
  formatMessage,
  Messages,
  resolveDirection,
  resolveLocale,
} from '@warlockcode/warui-core';
import { WarUITestMode } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import {
  formatSliderValue,
  normalizeStops,
  parseLocaleNumber,
  parseTypedValue,
  resolveBounds,
  resolvePrecision,
  resolveStep,
  snapAndClamp,
  valueToPercent,
  type NormalizedSliderStop,
} from './slider-model.js';

export type WarSliderChangeSource = 'user' | 'programmatic' | 'reset' | 'sync';

/** Detail of `war-slider-input` and `war-slider-change` events. */
export interface WarSliderEventDetail {
  value: number | string | Date;
  rawValue: number;
  previousValue: number | string | Date;
  programmatic: boolean;
  source: WarSliderChangeSource;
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

const catalog = new Messages();

type ValueKind = 'number' | 'date-object' | 'date-iso' | 'time-string' | 'stop';

function formatTimeString(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const h = Math.floor(total / 3600) % 24;
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const hh = String(h).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return s > 0 ? `${hh}:${mm}:${String(s).padStart(2, '0')}` : `${hh}:${mm}`;
}

/**
 * A form-associated single-value slider supporting numeric, date, time,
 * duration, and named-stop value models, controlled mode, percentage/relative
 * display, reversed/vertical orientation, and two-way linked value displays.
 *
 * @tag war-slider
 * @fires war-slider-input - Fired continuously while the value changes.
 * @fires war-slider-change - Fired when a value change is committed.
 * @fires war-slider-clamp - Fired when an out-of-range value is clamped to min/max.
 * @fires war-slider-sync-error - Fired when a linked input contains an unparseable value.
 * @csspart base - Outer wrapper of the slider.
 * @csspart header - Optional label and value readout row.
 * @csspart label - Visible label text.
 * @csspart value - Visible formatted value readout.
 * @csspart track - Interactive rail container.
 * @csspart rail - Background track bar.
 * @csspart fill - Active range fill bar.
 * @csspart thumb - Focusable `role="slider"` handle.
 * @csspart stops - Container for named stop ticks and labels.
 * @csspart stop - Individual named stop marker.
 * @csspart reason - Helper note explaining disabled or read-only state.
 * @cssprop --war-slider-track-size - Thickness of the track bar.
 * @cssprop --war-slider-thumb-size - Diameter of the slider thumb.
 * @cssprop --war-slider-track-color - Background color of the rail.
 * @cssprop --war-slider-fill-color - Color of the active fill bar.
 * @cssprop --war-slider-thumb-color - Fill color of the thumb.
 * @cssprop --war-slider-thumb-border - Border color of the thumb.
 * @cssprop --war-slider-focus-ring - Focus ring color on `:focus-visible`.
 */
export class WarSlider extends WarElement {
  /** Getter so wrapper-gen does not force a string-only form value type. */
  static get formAssociated(): boolean {
    return true;
  }

  static override properties = {
    value: {},
    defaultValue: { attribute: 'default-value' },
    min: {},
    max: {},
    step: { type: Number },
    precision: { type: Number },
    type: { reflect: true },
    format: {},
    timeZone: { attribute: 'time-zone' },
    stops: { attribute: false },
    labelField: { attribute: 'label-field' },
    valueField: { attribute: 'value-field' },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabledReason: { attribute: 'disabled-reason' },
    readOnlyReason: { attribute: 'readonly-reason' },
    controlled: { type: Boolean, reflect: true },
    displayAs: { attribute: 'display-as', reflect: true },
    relativeBase: { type: Number, attribute: 'relative-base' },
    reverse: { type: Boolean, reflect: true },
    orientation: { reflect: true },
    syncWith: { attribute: 'sync-with' },
    showValue: { type: Boolean, attribute: 'show-value', reflect: true },
    name: { reflect: true },
    label: {},
    ariaLabel: { attribute: 'aria-label' },
    ariaLabelledby: { attribute: 'aria-labelledby' },
    locale: {},
    announceChange: { type: Boolean, attribute: 'announce-change' },
    dragging: { state: true },
    stamp: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
        inline-size: 100%;
        font-family: var(--war-font-family, system-ui, sans-serif);
        color: var(--war-color-text, currentColor);
        --_track-size: var(--war-slider-track-size, 6px);
        --_thumb-size: var(--war-slider-thumb-size, 20px);
        --_track-bg: var(--war-slider-track-color, var(--war-color-border));
        --_fill-bg: var(--war-slider-fill-color, var(--war-color-primary));
        --_thumb-bg: var(--war-slider-thumb-color, var(--war-color-surface));
        --_thumb-border: var(
          --war-slider-thumb-border,
          var(--war-color-primary)
        );
        --_focus-ring: var(
          --war-slider-focus-ring,
          var(--war-color-focus, var(--war-color-primary))
        );
      }
      :host([hidden]) {
        display: none;
      }
      :host([orientation='vertical']) {
        display: inline-block;
        inline-size: auto;
        block-size: var(--war-slider-vertical-size, 180px);
      }
      :host([data-war-test-mode]) * {
        transition-duration: 0ms !important;
      }
      .base {
        display: flex;
        flex-direction: column;
        gap: var(--war-space-xs, 4px);
        inline-size: 100%;
        block-size: 100%;
      }
      .header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--war-space-sm, 8px);
        font-size: var(--war-font-size-sm, 0.875rem);
      }
      .label {
        font-weight: 500;
        color: var(--war-color-text, currentColor);
      }
      .value {
        font-variant-numeric: tabular-nums;
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .track {
        position: relative;
        display: flex;
        align-items: center;
        inline-size: 100%;
        block-size: max(var(--_thumb-size), 28px);
        cursor: pointer;
        touch-action: none;
        user-select: none;
      }
      .base[data-orientation='vertical'] .track {
        justify-content: center;
        inline-size: max(var(--_thumb-size), 28px);
        block-size: 100%;
        min-block-size: 120px;
      }
      .rail {
        position: relative;
        inline-size: 100%;
        block-size: var(--_track-size);
        border-radius: var(--war-radius-full, 9999px);
        background: var(--_track-bg);
        overflow: hidden;
      }
      .base[data-orientation='vertical'] .rail {
        inline-size: var(--_track-size);
        block-size: 100%;
      }
      .fill {
        position: absolute;
        inset-block: 0;
        background: var(--_fill-bg);
        border-radius: inherit;
      }
      .base[data-orientation='vertical'] .fill {
        inset-block: auto;
        inset-inline: 0;
      }
      .thumb {
        position: absolute;
        inline-size: var(--_thumb-size);
        block-size: var(--_thumb-size);
        border-radius: var(--war-radius-full, 9999px);
        background: var(--_thumb-bg);
        border: 2px solid var(--_thumb-border);
        box-sizing: border-box;
        transform: translate(-50%, -50%);
        top: 50%;
        cursor: grab;
        transition:
          box-shadow 120ms ease,
          transform 120ms ease;
      }
      .base[data-orientation='vertical'] .thumb {
        left: 50%;
        top: auto;
        transform: translate(-50%, 50%);
      }
      .base[data-dragging] .thumb {
        cursor: grabbing;
        transform: translate(-50%, -50%) scale(1.1);
      }
      .base[data-orientation='vertical'][data-dragging] .thumb {
        transform: translate(-50%, 50%) scale(1.1);
      }
      .thumb:focus-visible {
        outline: 2px solid var(--_focus-ring);
        outline-offset: 2px;
      }
      .thumb:focus:not(:focus-visible) {
        outline: none;
      }
      .base[data-disabled] {
        opacity: 0.5;
      }
      .base[data-disabled] .track,
      .base[data-disabled] .thumb {
        cursor: not-allowed;
      }
      .base[data-readonly] .track,
      .base[data-readonly] .thumb {
        cursor: default;
      }
      .base[data-readonly] .fill {
        background: var(--war-color-text-muted, var(--_track-bg));
      }
      .base[data-readonly] .thumb {
        border-color: var(--war-color-text-muted, var(--_track-bg));
        border-style: dashed;
      }
      .stops {
        position: relative;
        display: block;
        inline-size: 100%;
        min-block-size: 1.5em;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .stop {
        position: absolute;
        top: 0;
        transform: translateX(-50%);
        max-inline-size: 7rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: center;
      }
      .stop[data-active] {
        color: var(--war-color-text, currentColor);
        font-weight: 600;
      }
      .reason {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      @media (prefers-reduced-motion: reduce) {
        .thumb {
          transition: none;
        }
      }
      @media (forced-colors: active) {
        .rail {
          background: GrayText;
          border: 1px solid CanvasText;
        }
        .fill {
          background: Highlight;
        }
        .thumb {
          background: Canvas;
          border-color: Highlight;
        }
        .thumb:focus-visible {
          outline-color: Highlight;
        }
        .base[data-disabled] {
          opacity: 1;
        }
        .base[data-disabled] .fill,
        .base[data-disabled] .thumb {
          border-color: GrayText;
          background: GrayText;
        }
      }
    `,
  ];

  declare value: number | string | Date | null;
  declare defaultValue: number | string | Date | null;
  declare min: number | string | Date | null;
  declare max: number | string | Date | null;
  declare step: number | null;
  declare precision: number | null;
  declare type: 'number' | 'date' | 'time' | 'duration';
  declare format:
    | string
    | ((value: number | Date, locale: string) => string)
    | null;
  declare timeZone: string;
  declare stops: readonly (string | number | Record<string, unknown>)[] | null;
  declare labelField: string;
  declare valueField: string;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare disabledReason: string;
  declare readOnlyReason: string;
  declare controlled: boolean;
  declare displayAs: 'value' | 'percentage' | 'relative';
  declare relativeBase: number | null;
  declare reverse: boolean;
  declare orientation: 'horizontal' | 'vertical';
  declare syncWith: HTMLElement | string | null;
  declare showValue: boolean;
  declare name: string;
  declare label: string;
  declare ariaLabel: string | null;
  declare ariaLabelledby: string | null;
  declare locale: string;
  declare announceChange: boolean;
  declare private dragging: boolean;
  declare private stamp: number;

  readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private readonly live = new LiveRegionController(this, { debounce: 0 });
  private unwatchLocale: (() => void) | undefined;
  private unwatchConfig: (() => void) | undefined;
  private loadedLocale: string | undefined;

  private internalRaw = 0;
  private valueKind: ValueKind = 'number';
  private hasExplicitValue = false;
  private isDirty = false;
  private activePointerId: number | null = null;
  private dragStartRaw = 0;
  private dragStartExternal: number | string | Date = 0;
  private dragChanged = false;
  private syncing = false;
  private linkedEl: HTMLElement | null = null;
  private readonly reasonId = `war-slider-reason-${Math.random().toString(36).slice(2, 9)}`;

  constructor() {
    super();
    this.value = null;
    this.defaultValue = null;
    this.min = null;
    this.max = null;
    this.step = null;
    this.precision = null;
    this.type = 'number';
    this.format = null;
    this.timeZone = '';
    this.stops = null;
    this.labelField = 'label';
    this.valueField = 'value';
    this.disabled = false;
    this.readOnly = false;
    this.disabledReason = '';
    this.readOnlyReason = '';
    this.controlled = false;
    this.displayAs = 'value';
    this.relativeBase = null;
    this.reverse = false;
    this.orientation = 'horizontal';
    this.syncWith = null;
    this.showValue = false;
    this.name = '';
    this.label = '';
    this.ariaLabel = null;
    this.ariaLabelledby = null;
    this.locale = '';
    this.announceChange = false;
    this.dragging = false;
    this.stamp = 0;
  }

  /** True after the value has changed away from its initial/default state. */
  get dirty(): boolean {
    return this.isDirty;
  }

  /** Active BCP 47 locale for formatting and localized messages. */
  get resolvedLocale(): string {
    return resolveLocale(this.locale, '', [
      WarUIConfig.get().locale ?? '',
      closestAttribute(this, 'lang') ?? '',
    ]);
  }

  /** Effective writing direction (`ltr` or `rtl`). */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const own = this.getAttribute('dir')?.trim().toLowerCase();
    if (own === 'ltr' || own === 'rtl') return own;
    const inherited = closestAttribute(
      this,
      'dir',
      (val) => val === 'ltr' || val === 'rtl',
      false,
    );
    if (inherited === 'ltr' || inherited === 'rtl') return inherited;
    return resolveDirection(this.resolvedLocale, 'auto');
  }

  private get effectiveType(): 'number' | 'date' | 'time' | 'duration' {
    return this.type === 'date' ||
      this.type === 'time' ||
      this.type === 'duration'
      ? this.type
      : 'number';
  }

  private get normalizedStops(): NormalizedSliderStop[] {
    return normalizeStops(this.stops, this.labelField, this.valueField);
  }

  private get bounds() {
    return resolveBounds(
      this.min,
      this.max,
      this.effectiveType,
      this.normalizedStops.length,
    );
  }

  private get effectiveStep(): number {
    return resolveStep(
      this.step,
      this.effectiveType,
      this.normalizedStops.length,
    );
  }

  private get effectivePrecision(): number {
    return resolvePrecision(
      this.precision,
      this.effectiveStep,
      this.bounds.min,
      this.effectiveType,
    );
  }

  private get effectiveOrientation(): 'horizontal' | 'vertical' {
    return this.orientation === 'vertical' ? 'vertical' : 'horizontal';
  }

  private get effectiveDisplayAs(): 'value' | 'percentage' | 'relative' {
    return this.displayAs === 'percentage' || this.displayAs === 'relative'
      ? this.displayAs
      : 'value';
  }

  /** True when horizontal visual progression goes from right to left. */
  private get isVisuallyReversed(): boolean {
    if (this.effectiveOrientation === 'vertical') {
      return this.reverse;
    }
    const rtl = this.resolvedDirection === 'rtl';
    return rtl !== this.reverse;
  }

  private message(
    key: string,
    values: Readonly<Record<string, string | number>> = {},
  ): string {
    const locale = this.resolvedLocale;
    const global = WarUIConfig.get().i18n?.[key];
    if (typeof global === 'string' && global) {
      return formatMessage(global, locale, values);
    }
    return catalog.format(key, locale, values);
  }

  private syncCatalog(): void {
    const locale = this.resolvedLocale;
    if (locale === this.loadedLocale) return;
    this.loadedLocale = locale;
    void catalog.load(locale).then(
      () => {
        if (this.isConnected && this.loadedLocale === locale) {
          this.requestUpdate();
        }
      },
      () => {
        // English fallback stays available.
      },
    );
  }

  /** Resolves an external input (number, string, Date, or stop key) to a numeric model value. */
  private parseExternalInput(
    input: number | string | Date | null | undefined,
  ): { raw: number; kind: ValueKind } | null {
    const stops = this.normalizedStops;
    if (stops.length > 0) {
      if (input === null || input === undefined || input === '') return null;
      const byKey = stops.findIndex(
        (s) => s.key === input || String(s.key) === String(input),
      );
      if (byKey !== -1) return { raw: byKey, kind: 'stop' };
      const byLabel = stops.findIndex((s) => s.label === String(input));
      if (byLabel !== -1) return { raw: byLabel, kind: 'stop' };
      const asNum = Number(input);
      if (Number.isFinite(asNum)) return { raw: asNum, kind: 'stop' };
      return null;
    }

    const parsed = parseTypedValue(input, this.effectiveType);
    if (parsed === null) return null;

    let kind: ValueKind = 'number';
    if (this.effectiveType === 'date') {
      if (input instanceof Date) kind = 'date-object';
      else if (typeof input === 'string' && !/^-?\d+(\.\d+)?$/.test(input.trim()))
        kind = 'date-iso';
    } else if (this.effectiveType === 'time') {
      if (typeof input === 'string' && input.includes(':'))
        kind = 'time-string';
    }
    return { raw: parsed, kind };
  }

  /** Converts an internal numeric value back to the caller's preserved external type. */
  private toExternalValue(raw: number): number | string | Date {
    const stops = this.normalizedStops;
    if (stops.length > 0) {
      const idx = Math.min(stops.length - 1, Math.max(0, Math.round(raw)));
      return stops[idx]?.key ?? idx;
    }
    if (this.effectiveType === 'date') {
      if (this.valueKind === 'date-object') return new Date(raw);
      if (this.valueKind === 'date-iso') {
        return new Date(raw).toISOString().slice(0, 10);
      }
    }
    if (this.effectiveType === 'time' && this.valueKind === 'time-string') {
      return formatTimeString(raw);
    }
    return raw;
  }

  /** Computes the clamped, snapped default numeric value. */
  private resolveDefaultRaw(): number {
    const { min, max } = this.bounds;
    const step = this.effectiveStep;
    const precision = this.effectivePrecision;
    const parsed = this.parseExternalInput(this.defaultValue);
    if (parsed !== null) {
      return snapAndClamp(parsed.raw, min, max, step, precision).value;
    }
    return snapAndClamp(min, min, max, step, precision).value;
  }

  /** Current external value (number, stop key, Date, or time string). */
  getValue(): number | string | Date {
    return this.toExternalValue(this.internalRaw);
  }

  /** Current numeric model value. */
  getRawValue(): number {
    return this.internalRaw;
  }

  /** Resolved default value in the slider's external representation. */
  getDefaultValue(): number | string | Date {
    return this.toExternalValue(this.resolveDefaultRaw());
  }

  /** Locale-formatted display string for the current value. */
  getFormattedValue(spoken = false): string {
    const { min, max } = this.bounds;
    const base =
      this.relativeBase !== null && Number.isFinite(this.relativeBase)
        ? this.relativeBase
        : this.defaultValue !== null
          ? this.resolveDefaultRaw()
          : 0;
    return formatSliderValue({
      rawValue: this.internalRaw,
      min,
      max,
      type: this.effectiveType,
      displayAs: this.effectiveDisplayAs,
      relativeBase: base,
      precision: this.effectivePrecision,
      locale: this.resolvedLocale,
      timeZone: this.timeZone,
      format: this.format,
      stops: this.normalizedStops,
      spoken,
      durationUnit: (unit, count) => {
        const key =
          unit === 'hour'
            ? count === 1
              ? 'sliderHour'
              : 'sliderHours'
            : unit === 'minute'
              ? count === 1
                ? 'sliderMinute'
                : 'sliderMinutes'
              : count === 1
                ? 'sliderSecond'
                : 'sliderSeconds';
        return this.message(key, { count });
      },
    });
  }

  /** Programmatically sets the slider value; ignores invalid values safely. */
  setValue(
    next: number | string | Date,
    options?: { silent?: boolean },
  ): boolean {
    const parsed = this.parseExternalInput(next);
    if (parsed === null) return false;
    this.valueKind = parsed.kind;
    return this.applyRawChange(parsed.raw, {
      programmatic: true,
      source: 'programmatic',
      emitInput: !options?.silent,
      emitChange: !options?.silent,
    });
  }

  /** Increments the value by `steps` step increments (marked as programmatic). */
  stepUp(steps = 1): boolean {
    if (!Number.isFinite(steps) || steps === 0) return false;
    return this.applyRawChange(
      this.internalRaw + steps * this.effectiveStep,
      {
        programmatic: true,
        source: 'programmatic',
        emitInput: true,
        emitChange: true,
      },
    );
  }

  /** Decrements the value by `steps` step increments (marked as programmatic). */
  stepDown(steps = 1): boolean {
    if (!Number.isFinite(steps) || steps === 0) return false;
    return this.applyRawChange(
      this.internalRaw - steps * this.effectiveStep,
      {
        programmatic: true,
        source: 'programmatic',
        emitInput: true,
        emitChange: true,
      },
    );
  }

  /** Restores the slider to its default value, clearing dirty state and emitting one change event. */
  reset(): boolean {
    const defaultRaw = this.resolveDefaultRaw();
    const prevExternal = this.getValue();
    const changed = defaultRaw !== this.internalRaw;
    this.isDirty = false;
    this.hasExplicitValue = false;

    if (!this.controlled) {
      this.internalRaw = defaultRaw;
      this.value = this.toExternalValue(defaultRaw);
      this.syncFormValue();
      this.syncToLinked();
      this.requestUpdate();
    }

    if (changed) {
      const nextExternal = this.toExternalValue(defaultRaw);
      this.dispatchSliderEvent('war-slider-change', {
        value: nextExternal,
        rawValue: defaultRaw,
        previousValue: prevExternal,
        programmatic: true,
        source: 'reset',
      });
      if (this.isConnected) {
        this.live.announce(
          this.message('sliderReset', { value: this.getFormattedValue(true) }),
        );
      }
    }
    return changed;
  }

  override focus(options?: FocusOptions): void {
    if (this.disabled) return;
    const thumb = this.shadowRoot?.querySelector<HTMLElement>('.thumb');
    if (thumb) {
      thumb.focus(options);
    } else {
      super.focus(options);
    }
  }

  formResetCallback(): void {
    this.reset();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.unwatchLocale?.();
    this.unwatchLocale = watchLocale(this, () => {
      this.stamp += 1;
    });
    this.unwatchConfig?.();
    this.unwatchConfig = WarUIConfig.subscribe(() => {
      this.stamp += 1;
      this.requestUpdate();
    });
    this.reconcileModel(false);
    this.attachLinkedElement();
  }

  override disconnectedCallback(): void {
    try {
      this.cancelDrag();
      this.detachLinkedElement();
      super.disconnectedCallback();
    } finally {
      this.unwatchLocale?.();
      this.unwatchLocale = undefined;
      this.unwatchConfig?.();
      this.unwatchConfig = undefined;
      this.loadedLocale = undefined;
    }
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (
      changed.has('disabled') ||
      changed.has('readOnly')
    ) {
      if (this.disabled || this.readOnly) {
        this.cancelDrag();
      }
    }

    if (changed.has('value')) {
      const parsed = this.parseExternalInput(this.value);
      if (parsed !== null) {
        this.hasExplicitValue = true;
        this.valueKind = parsed.kind;
        this.reconcileFromRaw(parsed.raw, true);
      } else if (this.value === null || this.value === undefined || this.value === '') {
        this.hasExplicitValue = false;
        this.internalRaw = this.resolveDefaultRaw();
      }
    }

    if (
      changed.has('min') ||
      changed.has('max') ||
      changed.has('step') ||
      changed.has('precision') ||
      changed.has('type') ||
      changed.has('stops') ||
      changed.has('defaultValue')
    ) {
      this.reconcileModel(false);
    }

    if (changed.has('syncWith')) {
      this.attachLinkedElement();
    }

    this.syncCatalog();
    this.syncFormValue();
    this.syncHostAttrs();
    this.syncToLinked();
  }

  private reconcileModel(emitClamp: boolean): void {
    const raw = this.hasExplicitValue
      ? this.internalRaw
      : this.resolveDefaultRaw();
    this.reconcileFromRaw(raw, emitClamp);
  }

  private reconcileFromRaw(raw: number, emitClamp: boolean): void {
    const { min, max } = this.bounds;
    const step = this.effectiveStep;
    const precision = this.effectivePrecision;
    const snapped = snapAndClamp(raw, min, max, step, precision);
    this.internalRaw = snapped.value;
    if (emitClamp && snapped.clamped && snapped.bound) {
      this.dispatchClamp(raw, snapped.value, min, max, snapped.bound);
    }
  }

  private applyRawChange(
    candidateRaw: number,
    options: {
      programmatic: boolean;
      source: WarSliderChangeSource;
      emitInput: boolean;
      emitChange: boolean;
    },
  ): boolean {
    if (!Number.isFinite(candidateRaw)) return false;
    const { min, max } = this.bounds;
    const step = this.effectiveStep;
    const precision = this.effectivePrecision;
    const prevRaw = this.internalRaw;
    const prevExternal = this.getValue();
    const snapped = snapAndClamp(candidateRaw, min, max, step, precision);

    if (snapped.clamped && snapped.bound) {
      this.dispatchClamp(candidateRaw, snapped.value, min, max, snapped.bound);
    }

    if (snapped.value === prevRaw) return false;

    const nextExternal = this.toExternalValue(snapped.value);
    const detail: WarSliderEventDetail = {
      value: nextExternal,
      rawValue: snapped.value,
      previousValue: prevExternal,
      programmatic: options.programmatic,
      source: options.source,
    };

    if (this.controlled) {
      if (options.emitInput) {
        this.dispatchSliderEvent('war-slider-input', detail);
      }
      if (options.emitChange) {
        this.dispatchSliderEvent('war-slider-change', detail);
      }
      return true;
    }

    let canceled = false;
    if (options.emitInput) {
      canceled = !this.dispatchSliderEvent('war-slider-input', detail);
    }
    if (canceled) return false;

    this.internalRaw = snapped.value;
    this.hasExplicitValue = true;
    this.isDirty = true;
    this.value = nextExternal;
    this.syncFormValue();
    this.syncHostAttrs();
    this.syncToLinked();
    this.requestUpdate();

    if (options.emitChange) {
      this.dispatchSliderEvent('war-slider-change', detail);
      if (this.announceChange && this.isConnected) {
        this.live.announce(this.getFormattedValue(true));
      }
    }
    return true;
  }

  private dispatchSliderEvent(
    name: 'war-slider-input' | 'war-slider-change',
    detail: WarSliderEventDetail,
  ): boolean {
    return this.dispatchEvent(
      new CustomEvent<WarSliderEventDetail>(name, {
        detail,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
  }

  private dispatchClamp(
    attemptedValue: number,
    clampedValue: number,
    min: number,
    max: number,
    bound: 'min' | 'max',
  ): void {
    this.dispatchEvent(
      new CustomEvent<WarSliderClampDetail>('war-slider-clamp', {
        detail: { attemptedValue, clampedValue, min, max, bound },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private syncFormValue(): void {
    if (!this.internals) return;
    if (this.disabled) {
      this.internals.setFormValue(null);
      return;
    }
    this.internals.setFormValue(String(this.getValue()));
  }

  private syncHostAttrs(): void {
    const set = (name: string, val: string) => {
      if (this.getAttribute(name) !== val) this.setAttribute(name, val);
    };
    set('data-war-value', String(this.getValue()));
    set('data-war-disabled', String(this.disabled));
    set('data-war-readonly', String(this.readOnly));
    if (WarUITestMode.instantTransitions) set('data-war-test-mode', '');
    else this.removeAttribute('data-war-test-mode');
  }

  // --- Linked value display (SLID-A01-F12) ---

  private resolveLinkedTarget(): HTMLElement | null {
    if (!this.syncWith) return null;
    if (this.syncWith instanceof HTMLElement) return this.syncWith;
    if (typeof this.syncWith === 'string') {
      const selector = this.syncWith.trim();
      if (!selector) return null;
      const root = this.getRootNode();
      const scope: Document | ShadowRoot =
        root instanceof ShadowRoot ? root : this.ownerDocument;
      if (!selector.startsWith('#') && !selector.startsWith('.')) {
        const byId =
          'getElementById' in scope
            ? scope.getElementById(selector)
            : this.ownerDocument.getElementById(selector);
        if (byId) return byId;
      }
      try {
        return scope.querySelector<HTMLElement>(selector);
      } catch {
        return null;
      }
    }
    return null;
  }

  private attachLinkedElement(): void {
    const next = this.resolveLinkedTarget();
    if (next === this.linkedEl) {
      this.syncToLinked();
      return;
    }
    this.detachLinkedElement();
    this.linkedEl = next;
    if (this.linkedEl) {
      this.linkedEl.addEventListener('input', this.onLinkedInput);
      this.linkedEl.addEventListener('change', this.onLinkedChange);
      this.syncToLinked();
    }
  }

  private detachLinkedElement(): void {
    if (!this.linkedEl) return;
    this.linkedEl.removeEventListener('input', this.onLinkedInput);
    this.linkedEl.removeEventListener('change', this.onLinkedChange);
    this.linkedEl = null;
  }

  private syncToLinked(): void {
    if (!this.linkedEl || this.syncing) return;
    this.syncing = true;
    try {
      if (this.linkedEl instanceof HTMLInputElement) {
        const nextText =
          this.linkedEl.type === 'number'
            ? String(this.internalRaw)
            : this.getFormattedValue(false);
        if (this.linkedEl.value !== nextText) {
          this.linkedEl.value = nextText;
        }
        this.linkedEl.removeAttribute('aria-invalid');
      } else {
        const nextText = this.getFormattedValue(false);
        if (this.linkedEl.textContent !== nextText) {
          this.linkedEl.textContent = nextText;
        }
      }
    } finally {
      this.syncing = false;
    }
  }

  private readonly onLinkedInput = (event: Event): void => {
    this.handleLinkedEvent(event, false);
  };

  private readonly onLinkedChange = (event: Event): void => {
    this.handleLinkedEvent(event, true);
  };

  private handleLinkedEvent(event: Event, commit: boolean): void {
    if (this.syncing || this.disabled || this.readOnly) return;
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    const rawText = target.value;

    const parsed =
      this.effectiveType === 'number' && this.normalizedStops.length === 0
        ? parseLocaleNumber(rawText, this.resolvedLocale)
        : (this.parseExternalInput(rawText)?.raw ?? null);

    if (parsed === null) {
      target.setAttribute('aria-invalid', 'true');
      this.dispatchEvent(
        new CustomEvent<WarSliderSyncErrorDetail>('war-slider-sync-error', {
          detail: {
            rawInput: rawText,
            message: this.message('sliderInvalidInput'),
          },
          bubbles: true,
          composed: true,
        }),
      );
      return;
    }

    target.removeAttribute('aria-invalid');
    this.syncing = true;
    try {
      this.applyRawChange(parsed, {
        programmatic: false,
        source: 'sync',
        emitInput: true,
        emitChange: commit,
      });
    } finally {
      this.syncing = false;
    }
    if (commit) {
      this.syncToLinked();
    }
  }

  // --- Pointer interaction ---

  private rawFromPointer(clientX: number, clientY: number): number | null {
    const track = this.shadowRoot?.querySelector<HTMLElement>('.track');
    if (!track) return null;
    const rect = track.getBoundingClientRect();
    let ratio: number;
    if (this.effectiveOrientation === 'vertical') {
      if (rect.height <= 0) return null;
      const fromTop = (clientY - rect.top) / rect.height;
      ratio = this.isVisuallyReversed ? fromTop : 1 - fromTop;
    } else {
      if (rect.width <= 0) return null;
      const fromLeft = (clientX - rect.left) / rect.width;
      ratio = this.isVisuallyReversed ? 1 - fromLeft : fromLeft;
    }
    const clampedRatio = Math.min(1, Math.max(0, ratio));
    const { min, max } = this.bounds;
    return min + clampedRatio * (max - min);
  }

  private onTrackPointerDown(event: PointerEvent): void {
    if (this.disabled || this.readOnly) return;
    if (event.button !== 0 && event.pointerType === 'mouse') return;

    const track = event.currentTarget as HTMLElement;
    this.activePointerId = event.pointerId;
    this.dragging = true;
    this.dragStartRaw = this.internalRaw;
    this.dragStartExternal = this.getValue();
    this.dragChanged = false;

    try {
      track.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic pointer events in test environments may not support capture.
    }

    this.focus();

    const candidate = this.rawFromPointer(event.clientX, event.clientY);
    if (candidate !== null) {
      const moved = this.applyRawChange(candidate, {
        programmatic: false,
        source: 'user',
        emitInput: true,
        emitChange: false,
      });
      if (moved) this.dragChanged = true;
    }
  }

  private onTrackPointerMove(event: PointerEvent): void {
    if (
      !this.dragging ||
      this.activePointerId !== event.pointerId ||
      this.disabled ||
      this.readOnly
    ) {
      return;
    }
    const candidate = this.rawFromPointer(event.clientX, event.clientY);
    if (candidate !== null) {
      const moved = this.applyRawChange(candidate, {
        programmatic: false,
        source: 'user',
        emitInput: true,
        emitChange: false,
      });
      if (moved) this.dragChanged = true;
    }
  }

  private onTrackPointerUp(event: PointerEvent): void {
    if (!this.dragging || this.activePointerId !== event.pointerId) return;
    const track = event.currentTarget as HTMLElement;
    try {
      track.releasePointerCapture?.(event.pointerId);
    } catch {
      // Ignore if capture was not set.
    }

    const wasChanged =
      this.dragChanged || this.internalRaw !== this.dragStartRaw;
    this.dragging = false;
    this.activePointerId = null;

    if (wasChanged) {
      this.dispatchSliderEvent('war-slider-change', {
        value: this.getValue(),
        rawValue: this.internalRaw,
        previousValue: this.dragStartExternal,
        programmatic: false,
        source: 'user',
      });
      if (this.announceChange && this.isConnected) {
        this.live.announce(this.getFormattedValue(true));
      }
    }
  }

  private cancelDrag(): void {
    this.dragging = false;
    this.activePointerId = null;
    this.dragChanged = false;
  }

  // --- Keyboard interaction ---

  private onThumbKeyDown(event: KeyboardEvent): void {
    if (this.disabled || this.readOnly) return;

    const { min, max } = this.bounds;
    const step = this.effectiveStep;
    const largeStep =
      this.normalizedStops.length > 0 ? 1 : Math.min(max - min, step * 10);
    const reversed = this.isVisuallyReversed;
    const vertical = this.effectiveOrientation === 'vertical';

    let nextRaw: number | null = null;
    switch (event.key) {
      case 'ArrowRight':
        nextRaw =
          this.internalRaw + (!vertical && reversed ? -step : step);
        break;
      case 'ArrowLeft':
        nextRaw =
          this.internalRaw + (!vertical && reversed ? step : -step);
        break;
      case 'ArrowUp':
        nextRaw =
          this.internalRaw + (vertical && reversed ? -step : step);
        break;
      case 'ArrowDown':
        nextRaw =
          this.internalRaw + (vertical && reversed ? step : -step);
        break;
      case 'PageUp':
        nextRaw = this.internalRaw + largeStep;
        break;
      case 'PageDown':
        nextRaw = this.internalRaw - largeStep;
        break;
      case 'Home':
        nextRaw = min;
        break;
      case 'End':
        nextRaw = max;
        break;
      default:
        return;
    }

    event.preventDefault();
    this.applyRawChange(nextRaw, {
      programmatic: false,
      source: 'user',
      emitInput: true,
      emitChange: true,
    });
  }

  override render() {
    const { min, max } = this.bounds;
    const pct = valueToPercent(this.internalRaw, min, max);
    const direction = this.resolvedDirection;
    const orientation = this.effectiveOrientation;
    const reversed = this.isVisuallyReversed;
    const stops = this.normalizedStops;
    const formatted = this.getFormattedValue(false);
    const spoken = this.getFormattedValue(true);

    const accessibleName =
      this.ariaLabel ||
      this.label ||
      this.message('sliderField');

    const activeReason = this.disabled
      ? this.disabledReason
      : this.readOnly
        ? this.readOnlyReason
        : '';

    const fillStyle =
      orientation === 'vertical'
        ? reversed
          ? `top: 0; height: ${pct}%;`
          : `bottom: 0; height: ${pct}%;`
        : reversed
          ? `right: 0; width: ${pct}%;`
          : `left: 0; width: ${pct}%;`;

    const thumbStyle =
      orientation === 'vertical'
        ? reversed
          ? `top: ${pct}%; transform: translate(-50%, -50%);`
          : `bottom: ${pct}%;`
        : reversed
          ? `left: ${100 - pct}%;`
          : `left: ${pct}%;`;

    return html`
      <div
        class="base"
        part="base"
        dir=${direction}
        data-dir=${direction}
        data-orientation=${orientation}
        ?data-reverse=${this.reverse}
        ?data-disabled=${this.disabled}
        ?data-readonly=${this.readOnly}
        ?data-dragging=${this.dragging}
      >
        ${this.label || this.showValue
          ? html`<div class="header" part="header">
              ${this.label
                ? html`<span class="label" part="label">${this.label}</span>`
                : nothing}
              ${this.showValue
                ? html`<span class="value" part="value">${formatted}</span>`
                : nothing}
            </div>`
          : nothing}

        <div
          class="track"
          part="track"
          @pointerdown=${(e: PointerEvent) => this.onTrackPointerDown(e)}
          @pointermove=${(e: PointerEvent) => this.onTrackPointerMove(e)}
          @pointerup=${(e: PointerEvent) => this.onTrackPointerUp(e)}
          @pointercancel=${() => this.cancelDrag()}
        >
          <div class="rail" part="rail">
            <div class="fill" part="fill" style=${fillStyle}></div>
          </div>
          <div
            class="thumb"
            part="thumb"
            role="slider"
            style=${thumbStyle}
            tabindex=${this.disabled ? -1 : 0}
            aria-label=${this.ariaLabelledby ? nothing : accessibleName}
            aria-labelledby=${this.ariaLabelledby || nothing}
            aria-describedby=${activeReason ? this.reasonId : nothing}
            aria-valuemin=${min}
            aria-valuemax=${max}
            aria-valuenow=${this.internalRaw}
            aria-valuetext=${spoken}
            aria-orientation=${orientation}
            aria-disabled=${this.disabled ? 'true' : nothing}
            aria-readonly=${this.readOnly ? 'true' : nothing}
            @keydown=${(e: KeyboardEvent) => this.onThumbKeyDown(e)}
          ></div>
        </div>

        ${stops.length > 0 && orientation === 'horizontal'
          ? html`<div class="stops" part="stops" aria-hidden="true">
              ${stops.map((stop) => {
                const stopPct = valueToPercent(stop.index, min, max);
                const pos = reversed ? 100 - stopPct : stopPct;
                const active = Math.round(this.internalRaw) === stop.index;
                return html`<span
                  class="stop"
                  part="stop"
                  style=${`left: ${pos}%;`}
                  title=${stop.label}
                  ?data-active=${active}
                  >${stop.label}</span
                >`;
              })}
            </div>`
          : nothing}

        ${activeReason
          ? html`<p class="reason" part="reason" id=${this.reasonId}>
              ${activeReason}
            </p>`
          : nothing}
      </div>
    `;
  }
}

/** Element type of `<war-slider>`. */
export type WarSliderElement = WarSlider;

defineWarElement('slider', WarSlider);

/** Registers `<war-slider>` under a custom tag name (idempotent). */
export function registerWarSlider(tagName = 'war-slider'): string {
  const registry = globalThis.customElements;
  if (!registry || registry.get(tagName)) return tagName;
  registry.define(tagName, class extends WarSlider {});
  return tagName;
}
