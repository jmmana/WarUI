import type { TemplateResult } from 'lit';

/** Pure helpers behind the time panel: keyboard movement, typeahead, clock geometry and stepping. */

/** Index reached from `from` by `delta` over the enabled flags; wraps or clamps; undefined when none is enabled. */
export function moveActive(
  enabled: readonly boolean[],
  from: number,
  delta: number,
  wrap: boolean,
): number | undefined {
  const count = enabled.length;
  if (!enabled.some(Boolean)) return undefined;
  const dir = delta < 0 ? -1 : 1;
  let index = from;
  let left = Math.abs(delta);
  while (left > 0) {
    let next = index + dir;
    let guard = count;
    while (guard-- > 0 && (next < 0 || next >= count || !enabled[next])) {
      if (next < 0 || next >= count) {
        if (!wrap) {
          next = -1;
          break;
        }
        next = (next + count) % count;
      } else next += dir;
    }
    if (next < 0 || !enabled[next]) break;
    index = next;
    left--;
  }
  return index;
}

/** First or last enabled index. */
export function edgeActive(
  enabled: readonly boolean[],
  last: boolean,
): number | undefined {
  const i = last ? enabled.lastIndexOf(true) : enabled.indexOf(true);
  return i < 0 ? undefined : i;
}

/** Collects typed characters until `timeout` ms pass without a key. */
export class TypeaheadBuffer {
  private text = '';
  private last = 0;
  constructor(private readonly timeoutMs: () => number) {}
  push(char: string, at: number): string {
    if (at - this.last > this.timeoutMs()) this.text = '';
    this.last = at;
    this.text += char;
    return this.text;
  }
  reset(): void {
    this.text = '';
  }
}

/** The enabled option the typed text selects: a label prefix first, then the same number. */
export function typeaheadMatch(
  text: string,
  labels: readonly string[],
  enabled: readonly boolean[],
): number | undefined {
  const prefix = labels.findIndex((l, i) => enabled[i] && l.startsWith(text));
  if (prefix >= 0) return prefix;
  const number = Number(text);
  const same = labels.findIndex(
    (l, i) => enabled[i] && Number(l) === number && /^\d+$/.test(l),
  );
  if (same >= 0) return same;
  if (text.length > 1) return typeaheadMatch(text.slice(-1), labels, enabled);
  return undefined;
}

export type ClockUnit = 'hour' | 'minute' | 'second';

/** Angle in degrees clockwise from twelve o'clock for a point relative to the dial centre. */
export function pointAngle(dx: number, dy: number): number {
  const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  return (deg + 360) % 360;
}

/** Where a dial value sits: degrees clockwise from twelve. */
export function valueAngle(unit: ClockUnit, value: number): number {
  return unit === 'hour' ? (value % 12) * 30 : (value % 60) * 6;
}

/** Hour for an angle on a split dial: 0 to 11 on the outer ring, 12 to 23 on the inner one. */
export function getSplitHour(angle: number, inner: boolean): number {
  return (Math.round(angle / 30) % 12) + (inner ? 12 : 0);
}

/** Hour (0-23) for an angle; on the inner ring of a 24-hour dial it is 13-23 and 00. */
export function angleHour(angle: number, inner: boolean, pm: boolean): number {
  const slot = Math.round(angle / 30) % 12;
  if (inner) return slot === 0 ? 0 : slot + 12;
  return slot + (pm ? 12 : 0);
}

/** Minute or second for an angle, snapped to the nearest multiple of `step`. */
export function angleMinute(angle: number, step: number): number {
  const raw = Math.round(angle / 6) % 60;
  const size = Math.max(1, step);
  return (Math.round(raw / size) * size) % 60;
}

/** Hand position on a dial of radius `r` around (cx, cy). */
export function handPoint(
  angle: number,
  r: number,
  cx = 50,
  cy = 50,
): { x: number; y: number } {
  const rad = (angle * Math.PI) / 180;
  return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
}

/** Result of stepping a time part. `carry` is the hour change caused by the minute rolling over. */
export function stepPart(
  value: number,
  delta: number,
  size: number,
  wrap: boolean,
): { value: number; carry: -1 | 0 | 1; blocked: boolean } {
  const next = value + delta;
  if (next >= 0 && next < size)
    return { value: next, carry: 0, blocked: false };
  if (!wrap) return { value, carry: 0, blocked: true };
  return {
    value: ((next % size) + size) % size,
    carry: next >= size ? 1 : -1,
    blocked: false,
  };
}

export interface TimeParts {
  hour: number;
  minute: number;
  second: number;
}

export interface StepOptions {
  hourStep: number;
  minuteStep: number;
  secondStep: number;
  wrap: boolean;
  carry: boolean;
}

/** One step of a time part. Returns undefined when the step is blocked at a bound. */
export function stepTime(
  parts: TimeParts,
  unit: ClockUnit,
  dir: 1 | -1,
  o: StepOptions,
): TimeParts | undefined {
  const step =
    unit === 'hour'
      ? o.hourStep
      : unit === 'minute'
        ? o.minuteStep
        : o.secondStep;
  const delta = dir * Math.max(1, step);
  if (unit === 'hour') {
    const r = stepPart(parts.hour, delta, 24, o.wrap);
    return r.blocked ? undefined : { ...parts, hour: r.value };
  }
  if (!o.carry) {
    const r = stepPart(parts[unit], delta, 60, o.wrap);
    return r.blocked ? undefined : { ...parts, [unit]: r.value };
  }
  const unitSize = unit === 'minute' ? 60 : 1;
  const total = (parts.hour * 60 + parts.minute) * 60 + parts.second;
  const next = total + delta * unitSize;
  const day = 24 * 3600;
  if ((next < 0 || next >= day) && !o.wrap) return undefined;
  const wrapped = ((next % day) + day) % day;
  return {
    hour: Math.floor(wrapped / 3600),
    minute: Math.floor((wrapped % 3600) / 60),
    second: wrapped % 60,
  };
}

export type WarDateTimePickerTimeView =
  'columns' | 'list' | 'clock' | 'stepper' | 'spin';

/** What a custom time slot renderer receives. */
export interface WarDateTimePickerSlotContext {
  time: string;
  hour: number;
  minute: number;
  selected: boolean;
  disabled: boolean;
  active: boolean;
  meta: unknown;
  /** The same as `time`. */
  value?: string;
  /** The slot has the focus. */
  focused?: boolean;
}

/** What a time column cell template receives. */
export interface WarDateTimePickerCellContext {
  value: number;
  unit: 'hour' | 'minute' | 'second' | 'millisecond' | 'period';
  selected: boolean;
  disabled: boolean;
  focused: boolean;
}

/** Content a slot renderer may return. */
export type WarDateTimePickerSlotContent = TemplateResult | string;

/** What `formatter` receives. */
export interface WarDateTimePickerFormatContext {
  locale: string | undefined;
  format: string;
  target: 'input' | 'column';
  /** The text the picker would show without the hook. */
  defaultFormat: () => string;
}

/** What `parser` receives. */
export interface WarDateTimePickerParseContext {
  locale: string | undefined;
  format: string;
  /** The built-in reading of a text. */
  defaultParse: (text: string) => Date | null;
}
