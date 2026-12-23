/**
 * Headless platform layer for the time picker: the framework-agnostic state machine,
 * adapter contracts (React, Vue, Angular, Svelte), pointer and touch helpers, native
 * fallback rules, SSR determinism and environment detection. Pure functions and small
 * classes, so each adapter and each demo drives the same code.
 */

export type TimeString = `${number}${number}:${number}${number}`;

export type TimeValueType = 'string' | 'minutes' | 'date';

export type TimeValue<T extends TimeValueType = 'string'> = T extends 'minutes'
  ? number
  : T extends 'date'
    ? Date
    : TimeString;


export interface TimePickerOptions {
  value?: string | null;
  defaultValue?: string | null;
  format?: string;
  hourCycle?: 'h12' | 'h23';
  step?: number;
  min?: string;
  max?: string;
  disabled?: boolean;
  onChange?: (value: string | null) => void;
  onOpenChange?: (open: boolean) => void;
}


/** Parses an HH:mm text into minutes since midnight, or undefined when it does not match. */
export const parseTimeMinutes = (t: string | null | undefined): number | undefined => {
  const m = /^(\d{2}):(\d{2})$/.exec(t ?? '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : undefined;
};

/** Formats minutes since midnight as HH:mm. */
const formatMinutesText = (m: number): string =>
  `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;


/** Converts between the three value types. */
export function getConvertedTimeValue(
  value: string | null,
  to: TimeValueType,
  base = new Date(Date.UTC(2024, 0, 1)),
): string | number | Date | null {
  const m = parseTimeMinutes(value);
  if (m === undefined) return null;
  if (to === 'minutes') return m;
  if (to === 'date') return new Date(base.getTime() + m * 60_000);
  return formatMinutesText(m);
}


/** F01 / F09 / F19: one state machine behind every adapter and the headless renderers. */
export class TimePickerState {
  private options: TimePickerOptions;
  private current: string | null;
  private isOpenState = false;
  private isFocusState = false;
  private readonly subscribers = new Set<
    (state: ReturnType<TimePickerState['snapshot']>) => void
  >();
  destroyed = false;
  constructor(options: TimePickerOptions = {}) {
    this.options = { ...options };
    this.current = options.value ?? options.defaultValue ?? null;
  }
  get controlled(): boolean {
    return this.options.value !== undefined;
  }
  snapshot() {
    return {
      value: this.value(),
      open: this.isOpenState,
      focused: this.isFocusState,
      disabled: this.options.disabled === true,
    };
  }
  private emit(): void {
    const s = this.snapshot();
    this.subscribers.forEach((f) => f(s));
  }
  subscribe(
    listener: (state: ReturnType<TimePickerState['snapshot']>) => void,
  ): () => void {
    this.subscribers.add(listener);
    return () => this.subscribers.delete(listener);
  }
  value(): string | null {
    return this.controlled ? (this.options.value ?? null) : this.current;
  }
  getValue = (): string | null => this.value();
  isOpen = (): boolean => this.isOpenState;
  /** Applies the step and bounds; returns false when the value is not allowed. */
  setValue(next: string | null): boolean {
    if (this.options.disabled || this.destroyed) return false;
    if (next !== null) {
      const m = parseTimeMinutes(next);
      const lo = parseTimeMinutes(this.options.min) ?? 0;
      const hi = parseTimeMinutes(this.options.max) ?? 1439;
      if (
        m === undefined ||
        m < lo ||
        m > hi ||
        (m - lo) % (this.options.step ?? 1) !== 0
      )
        return false;
    }
    if (next === this.value()) return true;
    if (!this.controlled) this.current = next;
    this.options.onChange?.(next);
    this.emit();
    return true;
  }
  clear = (): boolean => this.setValue(null);
  open(): void {
    if (this.options.disabled || this.isOpenState || this.destroyed) return;
    this.isOpenState = true;
    this.options.onOpenChange?.(true);
    this.emit();
  }
  close(): void {
    if (!this.isOpenState) return;
    this.isOpenState = false;
    this.options.onOpenChange?.(false);
    this.emit();
  }
  toggle(): void {
    if (this.isOpenState) this.close();
    else this.open();
  }
  focus(): void {
    this.isFocusState = true;
    this.emit();
  }
  update(options: Partial<TimePickerOptions>): void {
    this.options = { ...this.options, ...options };
    this.emit();
  }
  dispatch(
    action:
      | { type: 'select'; value: string }
      | { type: 'clear' }
      | { type: 'open' }
      | { type: 'close' }
      | { type: 'toggle' }
      | { type: 'step'; delta: number },
  ): void {
    if (action.type === 'select') this.setValue(action.value);
    else if (action.type === 'clear') this.clear();
    else if (action.type === 'step') {
      const m = parseTimeMinutes(this.value()) ?? 0;
      this.setValue(
        formatMinutesText(
          (((m + action.delta * (this.options.step ?? 1)) % 1440) + 1440) %
            1440,
        ),
      );
    } else this[action.type]();
  }
  destroy(): void {
    this.destroyed = true;
    this.subscribers.clear();
  }
  getInputProps(id = 'war-time') {
    const v = this.value();
    return {
      id,
      role: 'combobox',
      'aria-expanded': this.isOpenState,
      'aria-haspopup': 'listbox',
      disabled: this.options.disabled === true,
      value: v ?? '',
      inputMode: 'numeric' as const,
    };
  }
  getSegmentProps(kind: 'hour' | 'minute' | 'meridiem') {
    const m = parseTimeMinutes(this.value());
    const v =
      m === undefined
        ? undefined
        : kind === 'hour'
          ? Math.floor(m / 60)
          : kind === 'minute'
            ? m % 60
            : m < 720
              ? 0
              : 1;
    return {
      role: 'spinbutton',
      'aria-label': kind,
      ...(v !== undefined ? { 'aria-valuenow': v } : {}),
      tabIndex: 0,
    };
  }
  getCellProps(time: string) {
    return {
      role: 'option',
      'aria-selected': this.value() === time,
      'data-time': time,
      'aria-disabled': !this.isAllowed(time),
    };
  }
  private isAllowed(t: string): boolean {
    const m = parseTimeMinutes(t) ?? -1;
    const lo = parseTimeMinutes(this.options.min) ?? 0;
    return (
      m >= lo &&
      m <= (parseTimeMinutes(this.options.max) ?? 1439) &&
      (m - lo) % (this.options.step ?? 1) === 0
    );
  }
}

/** Creates a time picker state from the options. */
export function createTimePicker(options?: TimePickerOptions): TimePickerState {
  return new TimePickerState(options);
}
