/** Rules for time constraints: presets, relative bounds, durations, custom and async checks. */
import type {
  WarDateTimePickerDisabledTime,
  WarDateTimePickerTimeUnit,
} from './constraints.js';

export interface WarDateTimePickerConstraintPreset {
  minTime?: string;
  maxTime?: string;
  minuteStep?: number;
  allowOvernight?: boolean;
  disabledTimes?: WarDateTimePickerDisabledTime[];
}

const builtin: Record<string, WarDateTimePickerConstraintPreset> = {
  business: {
    minTime: '09:00',
    maxTime: '17:00',
    minuteStep: 15,
    disabledTimes: [{ start: '12:00', end: '13:00', reason: 'Lunch' }],
  },
  extended: { minTime: '07:00', maxTime: '20:00', minuteStep: 15 },
  retail: { minTime: '10:00', maxTime: '21:00', minuteStep: 30 },
};
const registry = new Map<string, WarDateTimePickerConstraintPreset>();

/** Adds an app-wide named constraint preset. */
export function registerConstraintPreset(
  name: string,
  preset: WarDateTimePickerConstraintPreset,
): void {
  registry.set(name, preset);
}

/** The built-in presets with their exact resolved values. */
export function builtinConstraintPresets(): Record<
  string,
  WarDateTimePickerConstraintPreset
> {
  return structuredClone(builtin);
}

/** A preset by name; undefined (the caller warns) when unknown. */
export function constraintPreset(
  name: string | undefined,
): WarDateTimePickerConstraintPreset | undefined {
  if (!name || name === 'none' || name === 'custom') return undefined;
  return registry.get(name) ?? builtin[name];
}

/** Minutes in an ISO 8601 time duration such as `PT1H30M`; undefined when it is not one. */
export function durationMinutes(text: string): number | undefined {
  const m = /^(-)?PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i.exec(text.trim());
  if (!m || (!m[2] && !m[3] && !m[4])) return undefined;
  const total =
    Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) + Number(m[4] ?? 0) / 60;
  return m[1] ? -total : total;
}

/** Minutes in `HH:mm`, an ISO duration, or undefined. */
export function minutesOfText(text: string | undefined): number | undefined {
  if (!text) return undefined;
  const clock = /^(\d{1,2}):(\d{2})/.exec(text);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  return durationMinutes(text);
}

export const clockText = (minutes: number): string => {
  const wrapped = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(wrapped / 60)).padStart(2, '0')}:${String(wrapped % 60).padStart(2, '0')}`;
};

/** `now`, `now+PT30M`, `now-PT1H`, resolved against the wall clock of `nowWall`; others pass through. */
export function resolveRelativeTime(
  text: string | undefined,
  nowWall: number,
): string | undefined {
  if (text === undefined) return undefined;
  const m = /^now(?:([+-])(P.+))?$/i.exec(text.trim());
  if (!m) return text;
  const at = new Date(nowWall);
  let minutes = at.getUTCHours() * 60 + at.getUTCMinutes();
  if (m[1] && m[2]) {
    const offset = durationMinutes(m[2]);
    if (offset === undefined) return text;
    minutes += m[1] === '-' ? -offset : offset;
  }
  return clockText(minutes);
}

/** Whether a time of day is inside [min, max]; with `overnight` a min after max wraps midnight. */
export function insideWindow(
  at: number,
  min: number | undefined,
  max: number | undefined,
  overnight: boolean,
): boolean {
  if (min === undefined && max === undefined) return true;
  if (overnight && min !== undefined && max !== undefined && min > max)
    return at >= min || at <= max;
  return (min === undefined || at >= min) && (max === undefined || at <= max);
}

/** `disabledHours`, `disabledMinutes`, `disabledSeconds` as one predicate, ignoring entries out of range. */
export function disabledByLists(
  lists: {
    hours?: readonly number[] | undefined;
    minutes?: readonly number[] | undefined;
    seconds?: readonly number[] | undefined;
  },
  warn: (message: string) => void,
): ((unit: WarDateTimePickerTimeUnit, value: number) => boolean) | undefined {
  const clean = (
    name: string,
    values: readonly number[] | undefined,
    max: number,
  ): ReadonlySet<number> | undefined => {
    if (!values) return undefined;
    const ok = values.filter((v) => Number.isInteger(v) && v >= 0 && v <= max);
    if (ok.length !== values.length)
      warn(`${name} entries outside 0-${max} are ignored.`);
    return new Set(ok);
  };
  const hours = clean('disabledHours', lists.hours, 23);
  const minutes = clean('disabledMinutes', lists.minutes, 59);
  const seconds = clean('disabledSeconds', lists.seconds, 59);
  if (!hours && !minutes && !seconds) return undefined;
  return (unit, value) =>
    (unit === 'hour' && hours?.has(value)) ||
    (unit === 'minute' && minutes?.has(value)) ||
    (unit === 'second' && seconds?.has(value)) ||
    false;
}

export interface WarDateTimePickerTimeValue {
  hour: number;
  minute: number;
  second: number;
  /** `HH:mm`. */
  time: string;
}

export interface WarDateTimePickerTimeValidatorContext {
  locale: string | undefined;
}

export interface WarDateTimePickerTimeValidatorResult {
  key: string;
  message: string | ((locale: string | undefined) => string);
}

export type WarDateTimePickerTimeValidator = (
  value: WarDateTimePickerTimeValue | null,
  context: WarDateTimePickerTimeValidatorContext,
) => string | WarDateTimePickerTimeValidatorResult | null | undefined;

export interface WarDateTimePickerTimeError {
  key: string;
  message: string;
}

/** Runs custom validators in order; every failure is listed unless `stopOnFirst`. */
export function runTimeValidators(
  validators: readonly WarDateTimePickerTimeValidator[],
  value: WarDateTimePickerTimeValue | null,
  locale: string | undefined,
  stopOnFirst: boolean,
): WarDateTimePickerTimeError[] {
  const errors: WarDateTimePickerTimeError[] = [];
  for (const [i, validator] of validators.entries()) {
    const result = validator(value, { locale });
    if (result === null || result === undefined || result === '') continue;
    const message = typeof result === 'string' ? result : result.message;
    errors.push({
      key: typeof result === 'string' ? `custom-${i}` : result.key,
      message: typeof message === 'function' ? message(locale) : message,
    });
    if (stopOnFirst) break;
  }
  return errors;
}

export type WarDateTimePickerAsyncTimeValidator = (
  time: string,
  signal: AbortSignal,
) => Promise<string | undefined>;

/** Debounced async check of the latest time only; older checks are aborted. */
export class TimeAsyncCheck {
  message: string | undefined;
  failed = false;
  pending = false;
  private key: string | undefined;
  private abort: AbortController | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly changed: () => void) {}

  run(
    time: string | null,
    validator: WarDateTimePickerAsyncTimeValidator | undefined,
    debounce: number,
  ): void {
    const key = validator && time ? time : undefined;
    if (key === this.key) return;
    this.key = key;
    this.cancel();
    this.message = undefined;
    this.failed = false;
    const was = this.pending;
    this.pending = key !== undefined;
    if (was !== this.pending) queueMicrotask(this.changed);
    if (key === undefined || !validator) return;
    const abort = (this.abort = new AbortController());
    const start = (): void => {
      void Promise.resolve()
        .then(() => validator(key, abort.signal))
        .catch(() => {
          this.failed = true;
          return 'Could not check this time. Try again.';
        })
        .then((message) => {
          if (abort.signal.aborted) return;
          this.message = message;
          this.pending = false;
          this.changed();
        });
    };
    if (debounce > 0) this.timer = setTimeout(start, debounce);
    else start();
  }

  /** Forgets the result so the same time is checked again. */
  retry(): void {
    this.key = undefined;
    this.cancel();
  }

  cancel(): void {
    this.abort?.abort();
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }
}
