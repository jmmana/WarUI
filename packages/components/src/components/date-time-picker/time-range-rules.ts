import type { WarDateTimePicker } from './war-date-time-picker.js';
import { type WarTimePickerRangeOptions, type WarTimePickerRangeValue, DAY, DEFAULT_RANGE_OPTIONS, formatRangeDuration, parseRangeMinutes, getMinutesOption, DEFAULT_MESSAGES } from './time-range-types.js';
import { clockText } from './time-rules.js';



/** State, readings and bound rules of the time range controller. */
export class TimeRangeRules extends EventTarget {
  protected start: number | null = null;

  protected end: number | null = null;

  protected values: number[] = [];

  protected syncing = false;

  protected touched = false;

  protected custom: string | null = null;

  protected announceTimer: ReturnType<typeof setTimeout> | undefined;

  protected live: HTMLElement | undefined;

  protected lastDuration: number | undefined;

  readonly options: WarTimePickerRangeOptions;

  constructor(
    protected readonly startPicker: WarDateTimePicker,
    protected readonly endPicker: WarDateTimePicker | undefined,
    options: WarTimePickerRangeOptions = {},
  ) {
    super();
    this.options = { ...DEFAULT_RANGE_OPTIONS, ...options };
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


  protected isOvernight(): boolean {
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

  protected bound(
    key: 'min' | 'max',
    which: 'start' | 'end',
  ): number | undefined {
    const o = this.options;
    const global =
      parseRangeMinutes(key === 'min' ? o.minTime : o.maxTime) ?? undefined;
    const own =
      parseRangeMinutes(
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


  protected insideWindow(m: number, which: 'start' | 'end'): boolean {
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


  protected blocked(): { s: number; e: number }[] {
    return (this.options.blockedRanges ?? []).map((b) => ({
      s: parseRangeMinutes(b.start) ?? 0,
      e: parseRangeMinutes(b.end) ?? 0,
    }));
  }


  protected inBlocked(m: number, endpoint: 'start' | 'end' = 'start'): boolean {
    return this.blocked().some((b) => {
      const from = endpoint === 'end' ? b.s + 1 : b.s;
      return b.s <= b.e ? m >= from && m < b.e : m >= from || m < b.e;
    });
  }


  protected startProblem(m: number): string | undefined {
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
    const min = getMinutesOption(this.options.minDuration);
    const max = getMinutesOption(this.options.maxDuration);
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


  protected multiProblem(m: number): string | undefined {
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


  protected hover: number | null = null;


  protected markOf(m: number): 'start' | 'end' | 'in' | undefined {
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


  protected dispatch(name: string, detail: unknown): void {
    this.dispatchEvent(new CustomEvent(name, { detail }));
  }


  protected msg(kind: string, values: Record<string, string>): string {
    const template =
      this.options.messages?.[kind] ?? DEFAULT_MESSAGES[kind] ?? kind;
    return template.replace(/\{(\w+)\}/g, (all, k: string) => values[k] ?? all);
  }


  protected say(kind: string, values: Record<string, string>): void {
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
}
