/** Framework binding recipes, Temporal interop and range/week serialization (pure, no DOM). */

export interface TemporalLike {
  PlainDate?: { from(text: string): { toString(): string } };
  PlainDateTime?: { from(text: string): { toString(): string } };
  ZonedDateTime?: { from(text: string): { toString(): string } };
  Instant?: { from(text: string): { toString(): string } };
}
export type TemporalKind =
  'PlainDate' | 'PlainDateTime' | 'ZonedDateTime' | 'Instant';

/** Converts an ISO string to a Temporal object using the host-supplied Temporal (none is bundled). */
export function toTemporal(
  text: string,
  kind: TemporalKind,
  temporal: TemporalLike | undefined,
): unknown {
  const factory = temporal?.[kind];
  if (!factory) {
    throw new Error(`Temporal.${kind} is not available; inject a polyfill`);
  }
  return factory.from(text);
}

/** Converts any Temporal value (or ISO string) back to the ISO string the picker stores. */
export function fromTemporal(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object')
    return (value as { toString(): string }).toString();
  throw new Error('not a Temporal value');
}

export function temporalAvailable(temporal: TemporalLike | undefined): boolean {
  return !!temporal?.PlainDate;
}

/** React: controlled when `value` is defined, otherwise uncontrolled from `defaultValue`. */
export function createReactBinding<T>(props: {
  value?: T;
  defaultValue?: T;
  onValueChange?: (next: T) => void;
}) {
  let internal = props.defaultValue;
  return {
    controlled: props.value !== undefined,
    get value(): T | undefined {
      return props.value !== undefined ? props.value : internal;
    },
    change(next: T): void {
      if (props.value === undefined) internal = next;
      props.onValueChange?.(next);
    },
  };
}

/** Adapter recipe for form libraries exposing a field (name, value, onChange, onBlur, ref). */
export function reactFieldAdapter<T>(field: {
  name: string;
  value: T;
  onChange: (next: T) => void;
  onBlur: () => void;
  ref?: (el: unknown) => void;
}) {
  return {
    name: field.name,
    value: field.value,
    onValueChange: field.onChange,
    onBlur: field.onBlur,
    ref: field.ref,
  };
}

export type ModelModifier = 'iso' | 'epoch' | 'date' | 'number';

/** Vue: `.iso` / `.epoch` / `.date` modifiers on v-model choose the value type declaratively. */
export function modelModifiersToValueType(
  modifiers: Partial<Record<ModelModifier, boolean>> | undefined,
): 'iso' | 'epoch' | 'date' {
  if (modifiers?.epoch || modifiers?.number) return 'epoch';
  if (modifiers?.date) return 'date';
  return 'iso';
}

export function vueModelBinding(
  name: string,
  modifiers?: Partial<Record<ModelModifier, boolean>>,
) {
  const prop = name === 'modelValue' ? 'modelValue' : name;
  return {
    prop,
    event: `update:${prop}`,
    valueType: modelModifiersToValueType(modifiers),
  };
}

/** Angular ControlValueAccessor logic as a plain class so it is testable without Angular. */
export class PickerValueAccessor<T> {
  value: T | null = null;
  disabled = false;
  touched = false;
  private onChange: (v: T | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  constructor(private readonly apply: (v: T | null) => void) {}
  writeValue(v: T | null): void {
    this.value = v;
    this.apply(v);
  }
  registerOnChange(fn: (v: T | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }
  /** Called by the host when the picker emits a value. */
  emit(v: T | null): void {
    this.value = v;
    this.onChange(v);
  }
  blur(): void {
    this.touched = true;
    this.onTouched();
  }
}

export interface RangeInput {
  start: string | null;
  end: string | null;
}

/** Orders reversed clicks; with emitPartial false a half-finished range yields null. */
export function serializeRange(
  range: RangeInput,
  emitPartial: boolean,
): RangeInput | null {
  let { start, end } = range;
  if (start && end && end < start) [start, end] = [end, start];
  if (!start) return null;
  if (!end) return emitPartial ? { start, end: null } : null;
  return { start, end };
}

const DAY = 86_400_000;

/** Serializes a week as ISO week string plus explicit start/end (week-year may differ from calendar year). */
export function serializeWeek(
  isoDate: string,
  weekStart: 0 | 1 | 6 = 1,
): { week: string; start: string; end: string } {
  const t = Date.parse(isoDate + 'T00:00:00Z');
  const dow = new Date(t).getUTCDay();
  const start = t - ((dow - weekStart + 7) % 7) * DAY;
  const thursday = start + 3 * DAY;
  const year = new Date(thursday).getUTCFullYear();
  const jan1 = Date.UTC(year, 0, 1);
  const week = Math.floor((thursday - jan1) / DAY / 7) + 1;
  const iso = (n: number) => new Date(n).toISOString().slice(0, 10);
  return {
    week: `${year}-W${String(week).padStart(2, '0')}`,
    start: iso(start),
    end: iso(start + 6 * DAY),
  };
}
