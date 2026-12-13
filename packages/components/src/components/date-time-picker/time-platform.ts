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

const minutesOf = (t: string | null | undefined): number | undefined => {
  const m = /^(\d{2}):(\d{2})$/.exec(t ?? '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : undefined;
};
const text = (m: number): string =>
  `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

/** Converts between the three value types. */
export function convertTimeValue(
  value: string | null,
  to: TimeValueType,
  base = new Date(Date.UTC(2024, 0, 1)),
): string | number | Date | null {
  const m = minutesOf(value);
  if (m === undefined) return null;
  if (to === 'minutes') return m;
  if (to === 'date') return new Date(base.getTime() + m * 60_000);
  return text(m);
}

/** F01 / F09 / F19: one state machine behind every adapter and the headless renderers. */
export class TimePickerState {
  private options: TimePickerOptions;
  private current: string | null;
  private openState = false;
  private focusState = false;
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
      open: this.openState,
      focused: this.focusState,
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
  isOpen = (): boolean => this.openState;
  /** Applies the step and bounds; returns false when the value is not allowed. */
  setValue(next: string | null): boolean {
    if (this.options.disabled || this.destroyed) return false;
    if (next !== null) {
      const m = minutesOf(next);
      const lo = minutesOf(this.options.min) ?? 0;
      const hi = minutesOf(this.options.max) ?? 1439;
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
    if (this.options.disabled || this.openState || this.destroyed) return;
    this.openState = true;
    this.options.onOpenChange?.(true);
    this.emit();
  }
  close(): void {
    if (!this.openState) return;
    this.openState = false;
    this.options.onOpenChange?.(false);
    this.emit();
  }
  toggle(): void {
    if (this.openState) this.close();
    else this.open();
  }
  focus(): void {
    this.focusState = true;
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
      const m = minutesOf(this.value()) ?? 0;
      this.setValue(
        text(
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
      'aria-expanded': this.openState,
      'aria-haspopup': 'listbox',
      disabled: this.options.disabled === true,
      value: v ?? '',
      inputMode: 'numeric' as const,
    };
  }
  getSegmentProps(kind: 'hour' | 'minute' | 'meridiem') {
    const m = minutesOf(this.value());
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
      'aria-disabled': !this.allowed(time),
    };
  }
  private allowed(t: string): boolean {
    const m = minutesOf(t) ?? -1;
    const lo = minutesOf(this.options.min) ?? 0;
    return (
      m >= lo &&
      m <= (minutesOf(this.options.max) ?? 1439) &&
      (m - lo) % (this.options.step ?? 1) === 0
    );
  }
}
export function createTimePicker(options?: TimePickerOptions): TimePickerState {
  return new TimePickerState(options);
}

// ---- F03-F06 adapter contracts ---------------------------------------------------

/** React: a controlled prop wins, otherwise internal state; onChange always fires. */
export function reactValue(
  props: { value?: string | null; defaultValue?: string | null },
  internal: string | null,
): string | null {
  return props.value !== undefined
    ? props.value
    : (internal ?? props.defaultValue ?? null);
}
/** Vue v-model: update:modelValue payload with the modifiers applied. */
export function vueModelUpdate(
  value: string | null,
  modifiers: { lazy?: boolean; number?: boolean; trim?: boolean } = {},
): string | number | null {
  if (value === null) return null;
  return modifiers.number ? (minutesOf(value) ?? null) : value;
}
export interface TimeControlValueAccessor {
  writeValue(value: string | null): void;
  registerOnChange(fn: (v: string | null) => void): void;
  registerOnTouched(fn: () => void): void;
  setDisabledState(disabled: boolean): void;
  validate(
    value: string | null,
    o: { required?: boolean; min?: string; max?: string },
  ): Record<string, boolean> | null;
}
export function createControlValueAccessor(
  state: TimePickerState,
): TimeControlValueAccessor {
  let change: (v: string | null) => void = () => undefined;
  state.subscribe(() => undefined);
  return {
    writeValue: (v) => state.update({ value: v }),
    registerOnChange: (fn) => {
      change = fn;
      state.update({ onChange: (v) => change(v) });
    },
    registerOnTouched: () => undefined,
    setDisabledState: (d) => state.update({ disabled: d }),
    validate: (v, o): Record<string, boolean> | null => {
      const m = minutesOf(v);
      if (o.required && v === null) return { required: true };
      if (m !== undefined && o.min && m < (minutesOf(o.min) ?? 0))
        return { min: true };
      if (m !== undefined && o.max && m > (minutesOf(o.max) ?? 1439))
        return { max: true };
      return null;
    },
  };
}
/** Svelte bind:value: a store-like object. */
export function createBindableValue(state: TimePickerState): {
  subscribe(run: (v: string | null) => void): () => void;
  set(v: string | null): void;
} {
  return {
    subscribe: (run) => {
      run(state.value());
      return state.subscribe((s) => run(s.value));
    },
    set: (v) => void state.setValue(v),
  };
}

// ---- F07: parity ------------------------------------------------------------------

export const timeEventMap: Readonly<
  Record<
    string,
    Readonly<Record<'element' | 'react' | 'vue' | 'angular' | 'svelte', string>>
  >
> = {
  change: {
    element: 'war-change',
    react: 'onChange',
    vue: 'update:modelValue',
    angular: 'valueChange',
    svelte: 'onchange',
  },
  open: {
    element: 'war-open',
    react: 'onOpenChange(true)',
    vue: 'open',
    angular: 'opened',
    svelte: 'onopenchange',
  },
  close: {
    element: 'war-close',
    react: 'onOpenChange(false)',
    vue: 'close',
    angular: 'closed',
    svelte: 'onopenchange',
  },
};
export function parityRows(): {
  event: string;
  adapter: string;
  name: string;
}[] {
  return Object.entries(timeEventMap).flatMap(([event, names]) =>
    Object.entries(names).map(([adapter, name]) => ({ event, adapter, name })),
  );
}

// ---- F10: form participation -------------------------------------------------------

export function validityOf(
  value: string | null,
  o: { required?: boolean; min?: string; max?: string; step?: number },
): {
  valid: boolean;
  valueMissing: boolean;
  rangeUnderflow: boolean;
  rangeOverflow: boolean;
  stepMismatch: boolean;
} {
  const m = minutesOf(value);
  const lo = minutesOf(o.min);
  const hi = minutesOf(o.max);
  const flags = {
    valueMissing: !!o.required && m === undefined,
    rangeUnderflow: m !== undefined && lo !== undefined && m < lo,
    rangeOverflow: m !== undefined && hi !== undefined && m > hi,
    stepMismatch:
      m !== undefined &&
      !!o.step &&
      o.step > 1 &&
      (m - (lo ?? 0)) % o.step !== 0,
  };
  return { ...flags, valid: !Object.values(flags).some(Boolean) };
}

// ---- F11 / F12 / F13: pointer and touch ---------------------------------------------

export interface PointerLike {
  pointerType: string;
  clientX: number;
  clientY: number;
  pointerId: number;
}
export class PointerTracker {
  captured: number | undefined;
  startY = 0;
  lastY = 0;
  lastT = 0;
  velocity = 0;
  type = '';
  down(e: PointerLike, t = 0): void {
    this.captured = e.pointerId;
    this.type = e.pointerType;
    this.startY = this.lastY = e.clientY;
    this.lastT = t;
    this.velocity = 0;
  }
  move(e: PointerLike, t: number): number {
    if (this.captured !== e.pointerId) return 0;
    const dt = Math.max(1, t - this.lastT);
    this.velocity = (e.clientY - this.lastY) / dt;
    this.lastY = e.clientY;
    this.lastT = t;
    return e.clientY - this.startY;
  }
  up(e: PointerLike): { pointerType: string; velocity: number } {
    if (this.captured === e.pointerId) this.captured = undefined;
    return { pointerType: this.type, velocity: this.velocity };
  }
}
export function resolveDensity(
  density: 'auto' | 'compact' | 'touch',
  coarse: boolean,
): { density: 'compact' | 'touch'; hitSize: number } {
  const d = density === 'auto' ? (coarse ? 'touch' : 'compact') : density;
  return { density: d, hitSize: d === 'touch' ? 44 : 32 };
}
/** Where a flick ends: momentum distance, snapped to the item height, optionally looped. */
export function settleWheel(o: {
  offset: number;
  velocity: number;
  itemHeight: number;
  count: number;
  momentum?: boolean;
  snap?: boolean;
  loop?: boolean;
}): { index: number; offset: number } {
  let target = o.offset + (o.momentum === false ? 0 : o.velocity * 200);
  if (o.snap !== false)
    target = Math.round(target / o.itemHeight) * o.itemHeight;
  let index = Math.round(target / o.itemHeight);
  index = o.loop
    ? ((index % o.count) + o.count) % o.count
    : Math.min(o.count - 1, Math.max(0, index));
  return { index, offset: index * o.itemHeight };
}

// ---- F14: native fallback ------------------------------------------------------------

export function shouldUseNative(
  useNative: 'never' | 'mobile' | 'always',
  env: { mobile: boolean; supportsTimeInput: boolean },
): boolean {
  if (!env.supportsTimeInput) return false;
  return useNative === 'always' || (useNative === 'mobile' && env.mobile);
}
export function keyboardAttributes(hourCycle: 'h12' | 'h23'): {
  inputmode: string;
  enterkeyhint: string;
  autocomplete: string;
} {
  return {
    inputmode: hourCycle === 'h23' ? 'numeric' : 'text',
    enterkeyhint: 'done',
    autocomplete: 'off',
  };
}
export function keyboardInset(
  layoutHeight: number,
  visualHeight: number,
  offsetTop = 0,
): number {
  return Math.max(0, layoutHeight - visualHeight - offsetTop);
}

// ---- F15 / F16 / F17 / F18 -------------------------------------------------------------

let idCounter = 0;
/** Stable ids: a seeded counter gives the same ids on the server and the client. */
export function createTimeIdGenerator(seed = 'war-time'): () => string {
  let n = 0;
  return () => `${seed}-${(n += 1)}`;
}
export function nextGlobalId(): string {
  return `war-time-${(idCounter += 1)}`;
}
export const isTimeServer = (): boolean => typeof document === 'undefined';
export function deterministicFormat(
  minutes: number,
  o: { locale: string; hourCycle: 'h12' | 'h23'; timeZone?: string },
): string {
  return new Intl.DateTimeFormat(o.locale, {
    hour: 'numeric',
    minute: '2-digit',
    hourCycle: o.hourCycle,
    timeZone: 'UTC',
  }).format(Date.UTC(2024, 0, 1, 0, minutes));
}
export function resolvePortal(
  portal: 'inline' | 'body' | { id: string },
  strategy: 'fixed' | 'absolute' = 'fixed',
  ssr = false,
): { host: string; strategy: string; mounted: boolean } {
  return {
    host: typeof portal === 'string' ? portal : `#${portal.id}`,
    strategy,
    mounted: !ssr,
  };
}
export const timePickerParts = [
  'input',
  'popup',
  'cell',
  'column',
  'segment',
  'footer',
] as const;
export function unstyledParts(unstyled: boolean): readonly string[] {
  return unstyled ? [] : timePickerParts;
}

// ---- F20 / F21 -------------------------------------------------------------------------------

export interface EnvironmentSupport {
  intl: boolean;
  pointerEvents: boolean;
  customElements: boolean;
  popover: boolean;
  visualViewport: boolean;
  fallbacks: string[];
}
export function getEnvironmentSupport(
  g: Record<string, unknown> = globalThis as Record<string, unknown>,
): EnvironmentSupport {
  const doc = g.document as
    { createElement?: (t: string) => Record<string, unknown> } | undefined;
  const support = {
    intl:
      typeof Intl !== 'undefined' && typeof Intl.DateTimeFormat === 'function',
    pointerEvents: 'PointerEvent' in g,
    customElements: 'customElements' in g,
    popover:
      !!doc?.createElement && 'popover' in (doc.createElement('div') ?? {}),
    visualViewport: 'visualViewport' in g,
  };
  const fallbacks = [
    !support.popover && 'fixed-position popup',
    !support.pointerEvents && 'mouse and touch events',
    !support.visualViewport && 'no keyboard repositioning',
  ].filter(Boolean) as string[];
  return { ...support, fallbacks };
}
export const timePackageExports: Readonly<
  Record<string, { sideEffects: boolean; peer: string | undefined }>
> = {
  '.': { sideEffects: false, peer: undefined },
  './core': { sideEffects: false, peer: undefined },
  './element': { sideEffects: true, peer: undefined },
  './react': { sideEffects: false, peer: 'react' },
  './vue': { sideEffects: false, peer: 'vue' },
  './angular': { sideEffects: false, peer: '@angular/core' },
  './svelte': { sideEffects: false, peer: 'svelte' },
  './seconds': { sideEffects: false, peer: undefined },
  './meridiem': { sideEffects: false, peer: undefined },
};
