import type { WarDateTimePicker } from './war-date-time-picker.js';
import { clockText, durationMinutes, minutesOfText } from './time-rules.js';

/** A time of day as `HH:mm`. */
export type WarTimePickerRangeTime = string;

export interface WarTimePickerRangeValue {
  start: WarTimePickerRangeTime | null;
  end: WarTimePickerRangeTime | null;
  /** 1 when the end falls on the next day. */
  endDayOffset: 0 | 1;
}

export interface WarTimePickerRangePreset {
  id: string;
  label?: string;
  description?: string;
  icon?: string;
  range?: { start: WarTimePickerRangeTime; end: WarTimePickerRangeTime };
  resolve?: (now: Date) => {
    start: WarTimePickerRangeTime;
    end: WarTimePickerRangeTime;
  };
}

export type WarTimePickerRangeDurationFormat =
  'short' | 'long' | 'clock' | 'decimal' | 'iso';
export type WarTimePickerRangeSwapBehavior =
  'swap' | 'invalid' | 'overnight' | 'none';

export interface WarTimePickerRangeBlocked {
  start: WarTimePickerRangeTime;
  end: WarTimePickerRangeTime;
  label?: string;
}

export interface WarTimePickerRangeResult<T = unknown> {
  ok: boolean;
  value?: T;
  error?: string;
}

export interface WarTimePickerRangeValidity {
  startMissing: boolean;
  endMissing: boolean;
  belowMinDuration: boolean;
  aboveMaxDuration: boolean;
  outOfBounds: boolean;
  custom: boolean;
  valid: boolean;
}

export interface WarTimePickerRangeOptions {
  mode?: 'range' | 'multiple';
  linkedConstraints?: boolean;
  allowEqualStartEnd?: boolean;
  minTime?: string;
  maxTime?: string;
  startMinTime?: string;
  startMaxTime?: string;
  endMinTime?: string;
  endMaxTime?: string;
  /** Minutes or an ISO 8601 duration. */
  minDuration?: number | string;
  maxDuration?: number | string;
  defaultDuration?: number | string;
  preserveDurationOnStartChange?: boolean;
  allowOvernight?: boolean;
  swapBehavior?: WarTimePickerRangeSwapBehavior;
  durationFormat?: WarTimePickerRangeDurationFormat;
  decimalPrecision?: number;
  locale?: string;
  showOptionDuration?: boolean;
  renderDuration?: (context: {
    minutes: number;
    start: string;
    end: string;
    text: string;
  }) => string;
  presets?: WarTimePickerRangePreset[];
  now?: () => Date;
  blockedRanges?: WarTimePickerRangeBlocked[];
  preventSpanningBlocked?: boolean;
  highlightRange?: boolean;
  keyboardShortcuts?: Record<string, string> | false;
  rangeShiftStep?: number;
  announcements?: boolean;
  announcementPoliteness?: 'polite' | 'assertive';
  announcementDebounce?: number;
  getAnnouncementText?: (kind: string, text: string) => string | undefined;
  messages?: Record<string, string>;
  required?: boolean;
  startName?: string;
  endName?: string;
  name?: string;
  validate?: (value: WarTimePickerRangeValue) => string | null | undefined;
  /** Multiple mode. */
  sortValues?: boolean;
  allowDuplicates?: boolean;
  maxSelections?: number;
  minSelections?: number;
  /** Minutes between two chosen times. */
  minGap?: number;
  defaultValue?: { start?: string; end?: string; values?: string[] };
}

const DAY = 1440;
const mod = (n: number): number => ((n % DAY) + DAY) % DAY;

const DEFAULT_PRESETS: WarTimePickerRangePreset[] = [
  { id: 'morning', label: 'Morning', range: { start: '06:00', end: '12:00' } },
  {
    id: 'afternoon',
    label: 'Afternoon',
    range: { start: '12:00', end: '18:00' },
  },
  { id: 'evening', label: 'Evening', range: { start: '18:00', end: '22:00' } },
];

const DEFAULT_MESSAGES: Record<string, string> = {
  complete: 'Range {start} to {end}, {duration}',
  cleared: 'Range cleared',
  swap: 'Start and end swapped: {start} to {end}',
  violation: 'Not allowed: {reason}',
  preset: '{label} applied',
  count: '{count} times selected',
  cannotMoveLater: 'Cannot move later',
  cannotMoveEarlier: 'Cannot move earlier',
};

const DEFAULT_SHORTCUTS: Record<string, string> = {
  'Alt+ArrowRight': 'shiftLater',
  'Alt+ArrowLeft': 'shiftEarlier',
  'Alt+ArrowUp': 'extend',
  'Alt+ArrowDown': 'shrink',
  'Alt+Backspace': 'clear',
};

const toMinutes = (text: string | null | undefined): number | null => {
  if (!text) return null;
  const m = minutesOfText(text);
  return m === undefined ? null : m;
};
const minutesOption = (
  value: number | string | undefined,
): number | undefined =>
  typeof value === 'number'
    ? value
    : value === undefined
      ? undefined
      : (durationMinutes(value) ?? minutesOfText(value));

/** Formats a number of minutes in one of the documented duration formats. */
export function formatRangeDuration(
  minutes: number,
  format: WarTimePickerRangeDurationFormat = 'short',
  locale?: string,
  precision = 1,
): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (format === 'iso')
    return `PT${h > 0 ? `${String(h)}H` : ''}${m > 0 || h === 0 ? `${String(m)}M` : ''}`;
  if (format === 'clock') return `${String(h)}:${String(m).padStart(2, '0')}`;
  const unit = (
    value: number,
    name: 'hour' | 'minute',
    display: 'narrow' | 'long',
  ): string => {
    try {
      return new Intl.NumberFormat(locale, {
        style: 'unit',
        unit: name,
        unitDisplay: display,
      }).format(value);
    } catch {
      return `${String(value)} ${name === 'hour' ? 'h' : 'min'}`;
    }
  };
  if (format === 'decimal') {
    const factor = 10 ** precision;
    const value = Math.floor((minutes / 60) * factor + 0.5 + 1e-9) / factor;
    return new Intl.NumberFormat(locale, {
      style: 'unit',
      unit: 'hour',
      unitDisplay: 'short',
      minimumFractionDigits: precision,
      maximumFractionDigits: precision,
    }).format(value);
  }
  const display = format === 'long' ? 'long' : 'narrow';
  return [
    h > 0 ? unit(h, 'hour', display) : '',
    m > 0 || h === 0 ? unit(m, 'minute', display) : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/**
 * A headless controller for time ranges and multiple times. It binds two pickers (start and end)
 * or one picker (multiple mode), enforces linked, window, duration and blocked-interval rules, and
 * offers presets, shortcuts, announcements and a programmatic API.
 */
export class WarTimePickerRange extends EventTarget {
  private start: number | null = null;
  private end: number | null = null;
  private values: number[] = [];
  private syncing = false;
  private touched = false;
  private custom: string | null = null;
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private live: HTMLElement | undefined;
  private lastDuration: number | undefined;
  readonly options: WarTimePickerRangeOptions;

  constructor(
    private readonly startPicker: WarDateTimePicker,
    private readonly endPicker: WarDateTimePicker | undefined,
    options: WarTimePickerRangeOptions = {},
  ) {
    super();
    this.options = {
      mode: 'range',
      linkedConstraints: true,
      allowEqualStartEnd: true,
      swapBehavior: 'none',
      durationFormat: 'short',
      decimalPrecision: 1,
      announcementDebounce: 300,
      announcementPoliteness: 'polite',
      rangeShiftStep: 15,
      sortValues: true,
      ...options,
    };
    const min = minutesOption(this.options.minDuration);
    const max = minutesOption(this.options.maxDuration);
    if (min !== undefined && max !== undefined && max < min)
      console.warn(
        'WarTimePickerRange: maxDuration is below minDuration; the configuration is invalid.',
      );
    startPicker.addEventListener('war-value-change', this.onStart);
    endPicker?.addEventListener('war-value-change', this.onEnd);
    startPicker.addEventListener('keydown', this.onKey);
    endPicker?.addEventListener('keydown', this.onKey);
    startPicker.addEventListener('war-time-toggle', this.onToggle);
    endPicker?.addEventListener('war-slot-hover', this.onHover);
    this.applyConstraints();
    const d = this.options.defaultValue;
    if (d?.values)
      this.silently(() => {
        this.values = d
          .values!.map((v) => toMinutes(v)!)
          .filter((v) => v !== null);
        this.pushValues();
      });
    if (d?.start) this.setStart(d.start);
    if (d?.end) this.setEnd(d.end);
    if (this.options.announcements) {
      this.live = startPicker.ownerDocument.createElement('div');
      this.live.setAttribute('role', 'status');
      this.live.setAttribute(
        'aria-live',
        this.options.announcementPoliteness ?? 'polite',
      );
      this.live.setAttribute('part', 'range-live');
      startPicker.after(this.live);
    }
  }

  // ---- reading ----

  get isRange(): boolean {
    return this.options.mode !== 'multiple';
  }

  /** The current range value. */
  getValue(): WarTimePickerRangeValue {
    const overnight = this.isOvernight();
    return {
      start: this.start === null ? null : clockText(this.start),
      end: this.end === null ? null : clockText(this.end),
      endDayOffset: overnight ? 1 : 0,
    };
  }

  /** The chosen times in multiple mode. */
  getValues(): string[] {
    return this.values.map(clockText);
  }

  private isOvernight(): boolean {
    return (
      !!this.options.allowOvernight &&
      this.start !== null &&
      this.end !== null &&
      this.end < this.start
    );
  }

  /** Minutes between start and end; overnight ranges add 24 hours. */
  getDuration(): number | null {
    if (this.start === null || this.end === null) return null;
    return this.isOvernight()
      ? DAY - this.start + this.end
      : this.end - this.start;
  }

  /** Text of the duration in the configured format, or the custom renderer's. */
  durationText(): string {
    const minutes = this.getDuration();
    if (minutes === null) return '';
    const text = formatRangeDuration(
      minutes,
      this.options.durationFormat,
      this.options.locale,
      this.options.decimalPrecision,
    );
    const v = this.getValue();
    return (
      this.options.renderDuration?.({
        minutes,
        start: v.start ?? '',
        end: v.end ?? '',
        text,
      }) ?? text
    );
  }

  // ---- constraints ----

  private bound(
    key: 'min' | 'max',
    which: 'start' | 'end',
  ): number | undefined {
    const o = this.options;
    const global =
      toMinutes(key === 'min' ? o.minTime : o.maxTime) ?? undefined;
    const own =
      toMinutes(
        which === 'start'
          ? key === 'min'
            ? o.startMinTime
            : o.startMaxTime
          : key === 'min'
            ? o.endMinTime
            : o.endMaxTime,
      ) ?? undefined;
    if (global === undefined) return own;
    if (own === undefined) return global;
    return key === 'min' ? Math.max(global, own) : Math.min(global, own);
  }

  private insideWindow(m: number, which: 'start' | 'end'): boolean {
    const min = this.bound('min', which);
    const max = this.bound('max', which);
    if (
      this.options.allowOvernight &&
      min !== undefined &&
      max !== undefined &&
      min > max
    )
      return m >= min || m <= max;
    return (min === undefined || m >= min) && (max === undefined || m <= max);
  }

  private blocked(): { s: number; e: number }[] {
    return (this.options.blockedRanges ?? []).map((b) => ({
      s: toMinutes(b.start) ?? 0,
      e: toMinutes(b.end) ?? 0,
    }));
  }

  private inBlocked(m: number, endpoint: 'start' | 'end' = 'start'): boolean {
    return this.blocked().some((b) => {
      const from = endpoint === 'end' ? b.s + 1 : b.s;
      return b.s <= b.e ? m >= from && m < b.e : m >= from || m < b.e;
    });
  }

  private startProblem(m: number): string | undefined {
    if (!this.insideWindow(m, 'start')) return 'outOfBounds';
    if (this.inBlocked(m)) return 'blocked';
    return undefined;
  }

  /** Why an end time cannot be chosen with the current start, or undefined. */
  endProblem(m: number, start: number | null = this.start): string | undefined {
    if (!this.insideWindow(m, 'end')) return 'outOfBounds';
    if (this.inBlocked(m, 'end')) return 'blocked';
    if (start === null || this.options.mode === 'multiple') return undefined;
    const overnight = !!this.options.allowOvernight && m < start;
    if (this.options.linkedConstraints !== false && !overnight) {
      if (m < start) return 'endBeforeStart';
      if (m === start && this.options.allowEqualStartEnd === false)
        return 'endBeforeStart';
    }
    if (
      this.options.linkedConstraints === false &&
      this.options.swapBehavior !== 'none'
    )
      return undefined;
    const duration = overnight ? DAY - start + m : m - start;
    const min = minutesOption(this.options.minDuration);
    const max = minutesOption(this.options.maxDuration);
    if (min !== undefined && duration < min) return 'belowMinDuration';
    if (max !== undefined && duration > max) return 'aboveMaxDuration';
    if (this.options.preventSpanningBlocked)
      for (const b of this.blocked()) {
        const cover = (x: number): boolean =>
          start <= m ? x >= start && x < m : x >= start || x < m;
        if (cover(b.s) || (b.s <= b.e ? cover(b.s) : false))
          return 'spansBlocked';
      }
    return undefined;
  }

  private multiProblem(m: number): string | undefined {
    if (!this.insideWindow(m, 'start')) return 'outOfBounds';
    if (this.inBlocked(m)) return 'blocked';
    const selected = this.values.includes(m);
    const max = this.options.maxSelections;
    if (!selected && max !== undefined && this.values.length >= max)
      return 'maxSelections';
    const gap = this.options.minGap;
    if (
      !selected &&
      gap !== undefined &&
      this.values.some(
        (v) => Math.min(Math.abs(v - m), DAY - Math.abs(v - m)) < gap,
      )
    )
      return 'minGap';
    return undefined;
  }

  /** Re-applies the rules to the pickers. Call after changing `options`. */
  applyConstraints(): void {
    const own =
      (which: 'start' | 'end') => (_u: unknown, _v: number, date: Date) => {
        const m = date.getUTCHours() * 60 + date.getUTCMinutes();
        if (!this.isRange) return this.multiProblem(m) !== undefined;
        return (
          (which === 'start' ? this.startProblem(m) : this.endProblem(m)) !==
          undefined
        );
      };
    this.startPicker.isTimeDisabled = own('start');
    this.startPicker.requestUpdate();
    if (this.endPicker) {
      this.endPicker.isTimeDisabled = own('end');
      if (this.options.showOptionDuration)
        this.endPicker.renderSlot = (ctx) => {
          const m = ctx.hour * 60 + ctx.minute;
          if (this.start === null) return ctx.time;
          const overnight = !!this.options.allowOvernight && m < this.start;
          const d = overnight ? DAY - this.start + m : m - this.start;
          return d < 0
            ? ctx.time
            : `${ctx.time} (${formatRangeDuration(d, this.options.durationFormat, this.options.locale, this.options.decimalPrecision)})`;
        };
      if (this.options.highlightRange)
        this.endPicker.slotRange = (time) =>
          this.markOf(minutesOfText(time) ?? -1);
      this.endPicker.requestUpdate();
    }
    if (!this.isRange) {
      this.startPicker.timeMultiple = true;
      this.startPicker.slotRange = undefined;
    }
  }

  private readonly onToggle = (event: Event): void => {
    if (!this.isRange)
      this.addTime((event as CustomEvent<{ time: string }>).detail.time);
  };

  private readonly onHover = (event: Event): void => {
    const m = toMinutes((event as CustomEvent<{ time: string }>).detail.time);
    if (this.options.highlightRange && this.end === null) this.preview(m);
  };

  private hover: number | null = null;
  /** Previews a range end while hovering or focusing an option. */
  preview(m: number | null): void {
    this.hover = m;
    this.endPicker?.requestUpdate();
  }

  private markOf(m: number): 'start' | 'end' | 'in' | undefined {
    const end = this.end ?? this.hover;
    if (this.start === null || end === null) return undefined;
    if (m === this.start) return 'start';
    if (m === end) return 'end';
    const overnight = !!this.options.allowOvernight && end < this.start;
    const inside = overnight
      ? m > this.start || m < end
      : m > this.start && m < end;
    return inside ? 'in' : undefined;
  }

  // ---- events from the pickers ----

  private silently(run: () => void): void {
    const was = this.syncing;
    this.syncing = true;
    try {
      run();
    } finally {
      this.syncing = was;
    }
  }

  private put(picker: WarDateTimePicker, m: number | null): void {
    this.silently(() => {
      if (m === null) picker.clear({ silent: true });
      else picker.setValue(`${clockText(m)}:00`, { silent: true });
    });
  }

  private pushValues(): void {
    this.startPicker.timeSelections = this.values.map(clockText);
    this.startPicker.requestUpdate();
  }

  private readonly onStart = (): void => {
    if (this.syncing) return;
    if (!this.isRange) return;
    const m = this.startPicker.getTimeMinutes() ?? null;
    if (m !== null && this.startProblem(m)) {
      this.violation(this.startProblem(m)!, m);
      this.put(this.startPicker, this.start);
      return;
    }
    const before = this.start;
    this.start = m;
    this.touched = true;
    if (
      m !== null &&
      this.end === null &&
      this.options.defaultDuration !== undefined
    ) {
      const target = mod(
        m + (minutesOption(this.options.defaultDuration) ?? 0),
      );
      if (this.endProblem(target, m) === undefined) {
        this.end = target;
        this.put(this.endPicker!, target);
      }
    } else if (m !== null && before !== null && this.end !== null) {
      if (this.options.preserveDurationOnStartChange) {
        const d = this.lastDuration ?? this.end - before;
        const target = mod(m + d);
        if (this.endProblem(target, m) === undefined) {
          this.end = target;
          this.put(this.endPicker!, target);
        } else {
          this.end = null;
          this.put(this.endPicker!, null);
        }
      } else if (
        this.endProblem(this.end, m) !== undefined &&
        !this.reconcile()
      ) {
        this.end = null;
        this.put(this.endPicker!, null);
      }
    }
    this.emitChange('user', 'start');
    if (m !== null && this.end === null) this.endPicker?.focus();
  };

  private readonly onEnd = (): void => {
    if (this.syncing || !this.isRange) return;
    const m = this.endPicker!.getTimeMinutes() ?? null;
    if (m !== null) {
      const problem = this.endProblem(m);
      if (problem) {
        this.violation(problem, m);
        this.put(this.endPicker!, this.end);
        return;
      }
    }
    this.end = m;
    this.touched = true;
    if (this.start !== null && this.end !== null) this.reconcile();
    if (this.start !== null && this.end !== null)
      this.lastDuration = this.getDuration() ?? undefined;
    this.emitChange('user', 'end');
  };

  /** Swap handling for an end before the start when linked constraints are off. Returns true when handled. */
  private reconcile(): boolean {
    if (this.start === null || this.end === null) return false;
    if (this.end >= this.start) return true;
    const behavior = this.options.swapBehavior ?? 'none';
    if (behavior === 'swap') {
      const original = this.getValue();
      [this.start, this.end] = [this.end, this.start];
      this.put(this.startPicker, this.start);
      this.put(this.endPicker!, this.end);
      this.dispatch('range-swap', { original, corrected: this.getValue() });
      this.say('swap', {
        start: clockText(this.start),
        end: clockText(this.end),
      });
      return true;
    }
    if (behavior === 'overnight') {
      if (this.options.allowOvernight) return true;
      console.warn(
        'WarTimePickerRange: swapBehavior "overnight" needs allowOvernight; using "invalid".',
      );
      return false;
    }
    return behavior === 'none';
  }

  private emitChange(source: 'user' | 'api', part?: 'start' | 'end'): void {
    const value = this.getValue();
    this.endPicker?.requestUpdate();
    this.dispatch('range-change', { value, source });
    if (part) this.dispatch(`${part}-change`, { value: value[part], source });
    if (this.start !== null && this.end !== null) {
      this.dispatch('range-commit', { value, source });
      this.say('complete', {
        start: value.start ?? '',
        end: value.end ?? '',
        duration: this.durationText(),
      });
    }
    this.dispatch('validity-change', { validity: this.validity() });
  }

  private violation(reason: string, attempted: number): void {
    this.dispatch('constraint-violation', {
      reason,
      attempted: clockText(attempted),
    });
    this.say('violation', { reason });
  }

  private dispatch(name: string, detail: unknown): void {
    this.dispatchEvent(new CustomEvent(name, { detail }));
  }

  // ---- validity and forms ----

  /** The validity flags of the range. */
  validity(): WarTimePickerRangeValidity {
    const required = !!this.options.required;
    const startMissing = required && this.start === null;
    const endMissing = required && this.end === null && this.isRange;
    let belowMinDuration = false;
    let aboveMaxDuration = false;
    let outOfBounds = false;
    const duration = this.getDuration();
    if (duration !== null) {
      const min = minutesOption(this.options.minDuration);
      const max = minutesOption(this.options.maxDuration);
      belowMinDuration = min !== undefined && duration < min;
      aboveMaxDuration = max !== undefined && duration > max;
    }
    if (this.start !== null && !this.insideWindow(this.start, 'start'))
      outOfBounds = true;
    if (this.end !== null && !this.insideWindow(this.end, 'end'))
      outOfBounds = true;
    const badOrder =
      this.start !== null &&
      this.end !== null &&
      this.end < this.start &&
      !this.options.allowOvernight &&
      this.options.swapBehavior === 'invalid';
    this.custom =
      this.options.validate?.(this.getValue()) ??
      (badOrder ? this.msg('violation', { reason: 'endBeforeStart' }) : null);
    const custom = this.custom !== null;
    return {
      startMissing,
      endMissing,
      belowMinDuration,
      aboveMaxDuration,
      outOfBounds,
      custom,
      valid: !(
        startMissing ||
        endMissing ||
        belowMinDuration ||
        aboveMaxDuration ||
        outOfBounds ||
        custom
      ),
    };
  }

  /** The first problem as text, for an error message. */
  errorMessage(): string {
    const v = this.validity();
    if (v.valid) return '';
    if (v.custom) return this.custom ?? '';
    const key = v.startMissing
      ? 'startMissing'
      : v.endMissing
        ? 'endMissing'
        : v.belowMinDuration
          ? 'belowMinDuration'
          : v.aboveMaxDuration
            ? 'aboveMaxDuration'
            : 'outOfBounds';
    return this.options.messages?.[key] ?? key;
  }

  /** Focuses the first invalid picker; returns false when the range is valid. */
  reportValidity(): boolean {
    const v = this.validity();
    if (v.valid) return true;
    const first =
      v.startMissing || v.outOfBounds
        ? this.startPicker
        : (this.endPicker ?? this.startPicker);
    first.focus();
    this.dispatch('validity-change', { validity: v });
    return false;
  }

  /** The form fields of the range: two named fields, or one `start/end` interval. */
  serialize(shape: 'fields' | 'interval' = 'fields'): [string, string][] {
    const v = this.getValue();
    if (!this.isRange)
      return this.getValues().map((t) => [
        this.options.name ?? this.options.startName ?? 'time',
        t,
      ]);
    if (v.start === null && v.end === null) return [];
    if (shape === 'interval')
      return [
        [this.options.name ?? 'range', `${v.start ?? ''}/${v.end ?? ''}`],
      ];
    return [
      [
        this.options.startName ?? `${this.options.name ?? 'range'}-start`,
        v.start ?? '',
      ],
      [
        this.options.endName ?? `${this.options.name ?? 'range'}-end`,
        v.end ?? '',
      ],
    ];
  }

  /** Adds the fields to a form on submit and restores the default on reset. */
  attachForm(
    form: HTMLFormElement,
    shape: 'fields' | 'interval' = 'fields',
  ): () => void {
    const onData = (e: Event): void => {
      for (const [name, value] of this.serialize(shape))
        (e as FormDataEvent).formData.append(name, value);
    };
    const onReset = (): void => {
      this.reset();
    };
    const onInvalid = (): void => {
      this.reportValidity();
    };
    form.addEventListener('formdata', onData);
    form.addEventListener('reset', onReset);
    form.addEventListener('submit', (e) => {
      if (!this.validity().valid) {
        e.preventDefault();
        onInvalid();
      }
    });
    return () => {
      form.removeEventListener('formdata', onData);
      form.removeEventListener('reset', onReset);
    };
  }

  /** Restores the default value. */
  reset(): void {
    const d = this.options.defaultValue;
    this.silently(() => {
      this.start = toMinutes(d?.start);
      this.end = toMinutes(d?.end);
      this.values = (d?.values ?? [])
        .map((v) => toMinutes(v)!)
        .filter((v) => v !== null);
      this.put(this.startPicker, this.start);
      if (this.endPicker) this.put(this.endPicker, this.end);
      this.pushValues();
    });
    this.emitChange('api');
  }

  // ---- presets ----

  private presetRange(
    preset: WarTimePickerRangePreset,
  ): { start: number; end: number } | undefined {
    const raw = preset.resolve
      ? preset.resolve(this.options.now?.() ?? new Date())
      : preset.range;
    if (!raw) return undefined;
    const step = Math.max(1, this.endPicker?.minuteStep ?? 1);
    const snap = (t: string): number =>
      Math.round((toMinutes(t) ?? 0) / step) * step;
    return { start: snap(raw.start), end: snap(raw.end) };
  }

  /** The presets in use. */
  presetList(): WarTimePickerRangePreset[] {
    return (this.options.presets ?? DEFAULT_PRESETS).map((p) => ({
      ...p,
      label: this.options.messages?.[`preset.${p.id}`] ?? p.label ?? p.id,
    }));
  }

  /** Whether a preset can be applied and whether the value matches it. */
  presetState(id: string): { disabled: boolean; active: boolean } {
    const preset = this.presetList().find((p) => p.id === id);
    const r = preset ? this.presetRange(preset) : undefined;
    if (!r) return { disabled: true, active: false };
    const disabled =
      this.startProblem(r.start) !== undefined ||
      this.endProblem(r.end, r.start) !== undefined;
    return { disabled, active: this.start === r.start && this.end === r.end };
  }

  /** Applies a preset in one change. */
  applyPreset(id: string): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    if (!this.isRange) return { ok: false, error: 'modeMismatch' };
    const preset = this.presetList().find((p) => p.id === id);
    const r = preset ? this.presetRange(preset) : undefined;
    if (!preset || !r) return { ok: false, error: 'unknownPreset' };
    if (this.presetState(id).disabled)
      return { ok: false, error: 'presetNotAllowed' };
    this.start = r.start;
    this.end = r.end;
    this.put(this.startPicker, r.start);
    this.put(this.endPicker!, r.end);
    this.lastDuration = this.getDuration() ?? undefined;
    this.dispatch('preset-select', { id });
    this.emitChange('api');
    this.say('preset', { label: preset.label ?? id });
    return { ok: true, value: this.getValue() };
  }

  /** Buttons for the presets, with `aria-pressed` and a described-by description. */
  renderPresets(host: HTMLElement): void {
    host.replaceChildren();
    for (const preset of this.presetList()) {
      const button = host.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = preset.label ?? preset.id;
      button.dataset['preset'] = preset.id;
      const state = this.presetState(preset.id);
      button.disabled = state.disabled;
      button.setAttribute('aria-pressed', state.active ? 'true' : 'false');
      if (preset.description) {
        const note = host.ownerDocument.createElement('span');
        note.id = `preset-${preset.id}-note`;
        note.hidden = true;
        note.textContent = preset.description;
        button.setAttribute('aria-describedby', note.id);
        host.append(note);
      }
      button.addEventListener('click', () => {
        this.applyPreset(preset.id);
        this.renderPresets(host);
      });
      host.append(button);
    }
  }

  // ---- programmatic API ----

  private fail<T>(error: string): WarTimePickerRangeResult<T> {
    return { ok: false, error };
  }

  /** Sets both ends. */
  setRange(
    start: string,
    end: string,
  ): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    if (!this.isRange) return this.fail('modeMismatch');
    const s = toMinutes(start);
    const e = toMinutes(end);
    if (s === null || e === null) return this.fail('invalidTime');
    const sp = this.startProblem(s) ?? this.endProblem(e, s);
    if (sp) return this.fail(sp);
    this.start = s;
    this.end = e;
    this.put(this.startPicker, s);
    this.put(this.endPicker!, e);
    this.lastDuration = this.getDuration() ?? undefined;
    this.emitChange('api');
    return { ok: true, value: this.getValue() };
  }

  setStart(start: string): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    if (!this.isRange) return this.fail('modeMismatch');
    const s = toMinutes(start);
    if (s === null) return this.fail('invalidTime');
    const problem = this.startProblem(s);
    if (problem) return this.fail(problem);
    this.start = s;
    this.put(this.startPicker, s);
    if (this.end !== null && this.endProblem(this.end, s)) {
      this.end = null;
      this.put(this.endPicker!, null);
    }
    this.emitChange('api', 'start');
    return { ok: true, value: this.getValue() };
  }

  setEnd(end: string): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    if (!this.isRange) return this.fail('modeMismatch');
    const e = toMinutes(end);
    if (e === null) return this.fail('invalidTime');
    const problem = this.endProblem(e);
    if (problem) return this.fail(problem);
    this.end = e;
    this.put(this.endPicker!, e);
    this.lastDuration = this.getDuration() ?? undefined;
    this.emitChange('api', 'end');
    return { ok: true, value: this.getValue() };
  }

  /** Moves the whole range by minutes; blocked at the window bounds. */
  shiftRange(
    minutes: number,
  ): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    if (!this.isRange) return this.fail('modeMismatch');
    if (this.start === null || this.end === null)
      return this.fail('incomplete');
    const s = this.start + minutes;
    const e = this.end + minutes;
    if (s < 0 || e >= DAY || this.startProblem(s) || this.endProblem(e, s)) {
      this.say(minutes > 0 ? 'cannotMoveLater' : 'cannotMoveEarlier', {});
      return this.fail(minutes > 0 ? 'cannotMoveLater' : 'cannotMoveEarlier');
    }
    return this.setRange(clockText(s), clockText(e));
  }

  /** Clears the value. */
  clear(): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    this.start = null;
    this.end = null;
    this.values = [];
    this.put(this.startPicker, null);
    if (this.endPicker) this.put(this.endPicker, null);
    this.pushValues();
    this.emitChange('api');
    this.say('cleared', {});
    return { ok: true, value: this.getValue() };
  }

  // ---- multiple mode ----

  /** Adds a time (or removes it when already chosen, unless duplicates are allowed). */
  addTime(time: string): WarTimePickerRangeResult<string[]> {
    if (this.isRange) return this.fail('modeMismatch');
    const m = toMinutes(time);
    if (m === null) return this.fail('invalidTime');
    if (this.values.includes(m) && !this.options.allowDuplicates)
      return this.removeTime(time);
    const problem = this.multiProblem(m);
    if (problem) {
      this.violation(problem, m);
      return this.fail(problem);
    }
    this.values.push(m);
    if (this.options.sortValues) this.values.sort((a, b) => a - b);
    return this.changed();
  }

  removeTime(time: string): WarTimePickerRangeResult<string[]> {
    if (this.isRange) return this.fail('modeMismatch');
    const m = toMinutes(time);
    const at = m === null ? -1 : this.values.indexOf(m);
    if (at < 0) return this.fail('notSelected');
    this.values.splice(at, 1);
    return this.changed();
  }

  private changed(): WarTimePickerRangeResult<string[]> {
    this.pushValues();
    this.applyConstraints();
    const values = this.getValues();
    this.dispatch('values-change', { values, source: 'api' });
    this.say('count', { count: String(values.length) });
    this.touched = true;
    return { ok: true, value: values };
  }

  /** Whether the minimum number of selections is missing (after the first blur). */
  get belowMinSelections(): boolean {
    return (
      this.touched && this.values.length < (this.options.minSelections ?? 0)
    );
  }

  /** The reason a time cannot be added now, for `aria-describedby` text. */
  reasonFor(time: string): string | undefined {
    const m = toMinutes(time);
    if (m === null) return undefined;
    return this.isRange ? this.endProblem(m) : this.multiProblem(m);
  }

  /** Chips with a remove button each. */
  renderChips(host: HTMLElement, renderChip?: (time: string) => string): void {
    host.replaceChildren();
    for (const time of this.getValues()) {
      const chip = host.ownerDocument.createElement('span');
      chip.dataset['chip'] = time;
      chip.textContent = renderChip?.(time) ?? time;
      const remove = host.ownerDocument.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Remove ${renderChip?.(time) ?? time}`);
      remove.addEventListener('click', () => {
        this.removeTime(time);
        this.renderChips(host, renderChip);
      });
      chip.append(remove);
      host.append(chip);
    }
  }

  // ---- keyboard and announcements ----

  private readonly onKey = (event: KeyboardEvent): void => {
    const map = this.options.keyboardShortcuts;
    if (map === false || !this.isRange) return;
    const chord = `${event.altKey ? 'Alt+' : ''}${event.ctrlKey ? 'Ctrl+' : ''}${event.shiftKey ? 'Shift+' : ''}${event.key}`;
    const command = { ...DEFAULT_SHORTCUTS, ...map }[chord];
    if (!command) return;
    event.preventDefault();
    const step = this.options.rangeShiftStep ?? 15;
    let result: WarTimePickerRangeResult | undefined;
    if (command === 'shiftLater') result = this.shiftRange(step);
    else if (command === 'shiftEarlier') result = this.shiftRange(-step);
    else if (command === 'extend' && this.end !== null)
      result = this.setEnd(clockText(this.end + step));
    else if (command === 'shrink' && this.end !== null)
      result = this.setEnd(clockText(this.end - step));
    else if (command === 'clear') result = this.clear();
    this.dispatch('keyboard-command', {
      command,
      chord,
      ok: result?.ok ?? false,
    });
  };

  private msg(kind: string, values: Record<string, string>): string {
    const template =
      this.options.messages?.[kind] ?? DEFAULT_MESSAGES[kind] ?? kind;
    return template.replace(/\{(\w+)\}/g, (all, k: string) => values[k] ?? all);
  }

  private say(kind: string, values: Record<string, string>): void {
    if (!this.options.announcements) return;
    const text =
      this.options.getAnnouncementText?.(kind, this.msg(kind, values)) ??
      this.msg(kind, values);
    if (this.announceTimer !== undefined) clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => {
      if (this.live) this.live.textContent = text;
      this.dispatch('announce', { kind, message: text });
    }, this.options.announcementDebounce ?? 300);
  }

  /** Removes listeners and the live region. */
  destroy(): void {
    this.startPicker.removeEventListener('war-value-change', this.onStart);
    this.endPicker?.removeEventListener('war-value-change', this.onEnd);
    this.startPicker.removeEventListener('keydown', this.onKey);
    this.endPicker?.removeEventListener('keydown', this.onKey);
    this.startPicker.removeEventListener('war-time-toggle', this.onToggle);
    this.endPicker?.removeEventListener('war-slot-hover', this.onHover);
    if (this.announceTimer !== undefined) clearTimeout(this.announceTimer);
    this.live?.remove();
  }
}
