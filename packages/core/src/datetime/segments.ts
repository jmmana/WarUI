import {
  monthNames,
  dayPeriods,
  matchMeridiem,
  type MeridiemLabels,
} from './format.js';
import { DAY_MS, addUnits } from './period.js';
import { partsToWall, wallParts } from './zone.js';

export type SegmentKind =
  | 'year'
  | 'month'
  | 'monthName'
  | 'day'
  | 'hour'
  | 'minute'
  | 'second'
  | 'millisecond'
  | 'period'
  | 'quarter'
  | 'week'
  | 'weekYear';

export type SegmentWrap = 'wrap' | 'clamp' | 'roll';

/** One editable field or a literal separator of a pattern. */
export interface SegmentDef {
  literal: boolean;
  /** Pattern token, or the literal text. */
  token: string;
  kind?: SegmentKind;
  min: number;
  max: number;
  /** Maximum digit count for numeric fields. */
  digits: number;
}

const TOKEN =
  /'((?:[^']|'')*)'|yyyy|yy|YYYY|MMMM|MMM|MM|M|dd|d|EEEE|EEE|HH|H|hh|h|mm|ss|SSS|a|A|ww|\{q\}/g;

const FIELDS: Record<string, [SegmentKind, number, number, number]> = {
  yyyy: ['year', 1, 9999, 4],
  yy: ['year', 0, 99, 2],
  YYYY: ['weekYear', 1, 9999, 4],
  MM: ['month', 1, 12, 2],
  M: ['month', 1, 12, 2],
  MMMM: ['monthName', 1, 12, 0],
  MMM: ['monthName', 1, 12, 0],
  dd: ['day', 1, 31, 2],
  d: ['day', 1, 31, 2],
  HH: ['hour', 0, 23, 2],
  H: ['hour', 0, 23, 2],
  hh: ['hour', 1, 12, 2],
  h: ['hour', 1, 12, 2],
  mm: ['minute', 0, 59, 2],
  ss: ['second', 0, 59, 2],
  SSS: ['millisecond', 0, 999, 3],
  a: ['period', 0, 1, 0],
  A: ['period', 0, 1, 0],
  ww: ['week', 1, 53, 2],
  '{q}': ['quarter', 1, 4, 1],
};

/** Splits a pattern into editable segments and literals. Weekday tokens become literals. */
export function segmentPattern(pattern: string): SegmentDef[] {
  const out: SegmentDef[] = [];
  const literal = (text: string): void => {
    if (text === '') return;
    const last = out.at(-1);
    if (last?.literal) last.token += text;
    else out.push({ literal: true, token: text, min: 0, max: 0, digits: 0 });
  };
  let last = 0;
  for (const m of pattern.matchAll(TOKEN)) {
    literal(pattern.slice(last, m.index));
    last = m.index + m[0].length;
    if (m[1] !== undefined) {
      literal(m[1] === '' ? "'" : m[1].replace(/''/g, "'"));
      continue;
    }
    const field = FIELDS[m[0]];
    if (!field) literal(m[0]);
    else
      out.push({
        literal: false,
        token: m[0],
        kind: field[0],
        min: field[1],
        max: field[2],
        digits: field[3],
      });
  }
  literal(pattern.slice(last));
  return out;
}

export interface SegmentEditorOptions {
  locale?: string;
  meridiemLabels?: MeridiemLabels;
  meridiemAliases?: Partial<Record<'am' | 'pm', readonly string[]>>;
  autoAdvance?: boolean;
  segmentWrap?: SegmentWrap;
  minuteStep?: number;
  secondStep?: number;
  /** Arrow-key page step per kind (PageUp/PageDown). */
  pageStep?: Partial<Record<SegmentKind, number>>;
  /** Called for two-digit years while typing: expands the typed value. */
  expandYear?: (yy: number) => number | undefined;
  /** Allowed wall range for stepping; a step that leaves it is ignored. */
  bounds?: { min?: number; max?: number };
  /** Source of defaults for an empty segment stepped for the first time. */
  reference?: () => number;
}

export type SegmentValues = Partial<Record<SegmentKind, number>>;

const pad = (n: number, w: number): string => String(n).padStart(w, '0');

/**
 * Headless editor for segment-based entry: it owns the raw value of each segment, the active
 * segment, the digit buffer and the keyboard rules. It never touches the DOM.
 */
export class SegmentEditor {
  readonly segments: SegmentDef[];
  values: SegmentValues = {};
  active = 0;
  private buffer = '';
  private letters = '';
  private options: SegmentEditorOptions;

  constructor(pattern: string, options: SegmentEditorOptions = {}) {
    this.segments = segmentPattern(pattern);
    this.options = options;
    this.active = this.editable()[0] ?? 0;
  }

  configure(options: SegmentEditorOptions): void {
    this.options = options;
  }

  editable(): number[] {
    return this.segments.flatMap((s, i) => (s.literal ? [] : [i]));
  }

  get activeSegment(): SegmentDef | undefined {
    return this.segments[this.active];
  }

  focus(index: number): boolean {
    if (this.segments[index]?.literal !== false) return false;
    this.active = index;
    this.buffer = '';
    this.letters = '';
    return true;
  }

  focusKind(kind: SegmentKind): boolean {
    const i = this.segments.findIndex((s) => s.kind === kind);
    return i >= 0 && this.focus(i);
  }

  move(direction: 1 | -1): boolean {
    const list = this.editable();
    const at = list.indexOf(this.active);
    const next = list[at + direction];
    if (next === undefined) return false;
    this.focus(next);
    return true;
  }

  get hasPeriod(): boolean {
    return this.segments.some((s) => s.kind === 'period');
  }

  get complete(): boolean {
    return this.editable().every((i) => this.has(this.segments[i]?.kind));
  }

  get empty(): boolean {
    return this.editable().every((i) => !this.has(this.segments[i]?.kind));
  }

  private has(kind: SegmentKind | undefined): boolean {
    return kind !== undefined && this.values[kind] !== undefined;
  }

  /** Loads the segments from a wall time (or empties them). */
  load(wall: number | null): void {
    this.values = {};
    this.buffer = '';
    this.letters = '';
    if (wall === null) return;
    const p = wallParts(wall);
    const kinds = new Set(this.segments.map((s) => s.kind));
    const set = (kind: SegmentKind, value: number): void => {
      if (kinds.has(kind)) this.values[kind] = value;
    };
    set('year', p.year);
    set('month', p.month);
    set('monthName', p.month);
    set('day', p.day);
    set('hour', this.hasPeriod ? p.hour % 12 || 12 : p.hour);
    set('period', p.hour >= 12 ? 1 : 0);
    set('minute', p.minute);
    set('second', p.second);
    set('millisecond', p.millisecond);
    if (this.segments.some((s) => s.token === 'yy')) this.values.year = p.year;
  }

  /** The 24-hour hour of the current values, when determinable. */
  private hour24(): number | undefined {
    const h = this.values.hour;
    if (h === undefined) return undefined;
    if (!this.hasPeriod) return h;
    const pm = this.values.period;
    return pm === undefined ? undefined : (h % 12) + (pm === 1 ? 12 : 0);
  }

  /** The values as parts for the picker (hour is 24-hour; month name folds into month). */
  parts(): {
    year?: number;
    month?: number;
    day?: number;
    hour?: number;
    minute?: number;
    second?: number;
    millisecond?: number;
    quarter?: number;
    week?: number;
    weekYear?: number;
  } {
    const v = this.values;
    const out: ReturnType<SegmentEditor['parts']> = {};
    if (v.year !== undefined) out.year = v.year;
    const month = v.month ?? v.monthName;
    if (month !== undefined) out.month = month;
    if (v.day !== undefined) out.day = v.day;
    const hour = this.hour24();
    if (hour !== undefined) out.hour = hour;
    if (v.minute !== undefined) out.minute = v.minute;
    if (v.second !== undefined) out.second = v.second;
    if (v.millisecond !== undefined) out.millisecond = v.millisecond;
    if (v.quarter !== undefined) out.quarter = v.quarter;
    if (v.week !== undefined) out.week = v.week;
    if (v.weekYear !== undefined) out.weekYear = v.weekYear;
    return out;
  }

  /** A readout like `{month: 3, day: 14, year: null}` for partial entry. */
  partial(): Record<string, number | null> {
    const out: Record<string, number | null> = {};
    for (const i of this.editable()) {
      const kind = this.segments[i]?.kind;
      if (kind) out[kind] = this.values[kind] ?? null;
    }
    return out;
  }

  /** Display text of one segment, with a placeholder when empty. */
  segmentText(index: number): string {
    const s = this.segments[index];
    if (!s) return '';
    if (s.literal) return s.token;
    const value = s.kind ? this.values[s.kind] : undefined;
    if (s.kind === 'monthName') {
      if (value === undefined) return s.token === 'MMMM' ? 'month' : 'mon';
      return (
        monthNames(this.options.locale, s.token === 'MMMM' ? 'long' : 'short')[
          value - 1
        ] ?? ''
      );
    }
    if (s.kind === 'period') {
      const names = dayPeriods(
        this.options.locale,
        this.options.meridiemLabels,
      );
      const text =
        value === undefined ? 'am/pm' : value === 1 ? names.pm : names.am;
      return s.token === 'A'
        ? text.toLocaleUpperCase(this.options.locale)
        : text;
    }
    if (value === undefined)
      return s.token.length > 1
        ? s.token.toLowerCase().replace(/(.)\1*/, (m) => m)
        : s.token;
    return s.token === 'yy'
      ? pad(value % 100, 2)
      : pad(value, s.digits === 4 ? 4 : s.token.length === 1 ? 1 : s.digits);
  }

  text(): string {
    return this.segments.map((_, i) => this.segmentText(i)).join('');
  }

  // ---- typing -----------------------------------------------------------------------------

  /**
   * Types one character into the active segment. Returns what happened so the caller can
   * announce, advance focus and emit events.
   */
  type(char: string): {
    changed: boolean;
    advanced: boolean;
    rejected: boolean;
  } {
    const s = this.activeSegment;
    if (!s || s.literal || !s.kind)
      return { changed: false, advanced: false, rejected: true };
    if (s.kind === 'period') return this.typePeriod(char);
    if (s.kind === 'monthName') return this.typeName(char);
    if (!/^\d$/.test(char)) {
      const advanced = this.buffer !== '' && this.move(1);
      return { changed: false, advanced, rejected: !advanced };
    }
    let next = this.buffer + char;
    if (next.length > s.digits || Number(next) > s.max) next = char;
    this.buffer = next;
    const n = Number(next);
    const done = next.length >= s.digits || n * 10 > s.max;
    if (n < s.min && !(s.kind === 'year' && s.token === 'yyyy')) {
      if (done) {
        this.buffer = '';
        return { changed: false, advanced: false, rejected: true };
      }
      delete this.values[s.kind];
      return { changed: false, advanced: false, rejected: false };
    }
    this.values[s.kind] =
      s.kind === 'year' && s.token === 'yy' ? this.twoDigit(n) : n;
    let advanced = false;
    if (done && this.options.autoAdvance !== false) {
      advanced = this.move(1);
      if (!advanced) this.buffer = '';
    }
    return { changed: true, advanced, rejected: false };
  }

  private twoDigit(n: number): number {
    return this.options.expandYear?.(n) ?? n;
  }

  private typePeriod(char: string): {
    changed: boolean;
    advanced: boolean;
    rejected: boolean;
  } {
    const names = dayPeriods(this.options.locale, this.options.meridiemLabels);
    const c = char.toLowerCase();
    const named = matchMeridiem(char, this.options.locale, {
      ...(this.options.meridiemLabels
        ? { meridiemLabels: this.options.meridiemLabels }
        : {}),
      ...(this.options.meridiemAliases
        ? { meridiemAliases: this.options.meridiemAliases }
        : {}),
    });
    if (named === 'am') this.values.period = 0;
    else if (named === 'pm') this.values.period = 1;
    else if (c === names.am.charAt(0).toLowerCase() || c === 'a')
      this.values.period = 0;
    else if (c === names.pm.charAt(0).toLowerCase() || c === 'p')
      this.values.period = 1;
    else return { changed: false, advanced: false, rejected: true };
    const advanced = this.options.autoAdvance !== false && this.move(1);
    return { changed: true, advanced, rejected: false };
  }

  private typeName(char: string): {
    changed: boolean;
    advanced: boolean;
    rejected: boolean;
  } {
    if (!/^\p{L}$/u.test(char))
      return { changed: false, advanced: false, rejected: true };
    this.letters += char.toLowerCase();
    const names = monthNames(this.options.locale, 'long').map((n) =>
      n.toLowerCase(),
    );
    let matches = names.flatMap((n, i) =>
      n.startsWith(this.letters) ? [i] : [],
    );
    if (matches.length === 0) {
      this.letters = char.toLowerCase();
      matches = names.flatMap((n, i) =>
        n.startsWith(this.letters) ? [i] : [],
      );
    }
    if (matches.length === 0)
      return { changed: false, advanced: false, rejected: true };
    this.values.monthName = (matches[0] ?? 0) + 1;
    const advanced =
      matches.length === 1 &&
      this.options.autoAdvance !== false &&
      this.move(1);
    return { changed: true, advanced, rejected: false };
  }

  /** Backspace: empties the active segment; on an empty one it moves to the previous. */
  backspace(): 'cleared' | 'moved' | 'none' {
    const kind = this.activeSegment?.kind;
    if (kind && this.values[kind] !== undefined) {
      delete this.values[kind];
      this.buffer = '';
      this.letters = '';
      return 'cleared';
    }
    return this.move(-1) ? 'moved' : 'none';
  }

  clearAll(): void {
    this.values = {};
    this.buffer = '';
    this.letters = '';
    this.active = this.editable()[0] ?? 0;
  }

  // ---- stepping ---------------------------------------------------------------------------

  private stepSize(kind: SegmentKind): number {
    if (kind === 'minute') return Math.max(1, this.options.minuteStep ?? 1);
    if (kind === 'second') return Math.max(1, this.options.secondStep ?? 1);
    return 1;
  }

  pageSize(kind: SegmentKind): number {
    const configured = this.options.pageStep?.[kind];
    if (configured !== undefined) return configured;
    return kind === 'minute' || kind === 'second'
      ? 10
      : kind === 'year'
        ? 10
        : kind === 'millisecond'
          ? 100
          : kind === 'day'
            ? 7
            : 3;
  }

  /** Wall time of the complete values, or undefined. */
  toWall(): number | undefined {
    const p = this.parts();
    if (p.year === undefined || p.month === undefined || p.day === undefined)
      return undefined;
    return partsToWall({
      year: p.year,
      month: p.month,
      day: p.day,
      hour: p.hour ?? 0,
      minute: p.minute ?? 0,
      second: p.second ?? 0,
      millisecond: p.millisecond ?? 0,
    });
  }

  /**
   * Steps the active segment by `direction` times its step (or its page step). Returns false when
   * nothing changed, for example when a bound stopped the step.
   */
  step(direction: 1 | -1, page = false): boolean {
    const s = this.activeSegment;
    const kind = s?.kind;
    if (!s || !kind) return false;
    const size =
      (page ? this.pageSize(kind) : 1) * this.stepSize(kind) * direction;
    const before = JSON.stringify(this.values);
    this.buffer = '';
    if (this.values[kind] === undefined) {
      this.values[kind] = this.seed(kind, direction);
      return JSON.stringify(this.values) !== before;
    }
    if (kind === 'period') {
      this.values.period = this.values.period === 1 ? 0 : 1;
      return true;
    }
    const current = this.values[kind];
    let next = current + size;
    const mode = this.options.segmentWrap ?? 'wrap';
    const over = next > s.max || next < s.min;
    if (over && mode === 'roll') {
      const wall = this.toWall();
      if (wall !== undefined) return this.roll(kind, size, wall);
    }
    if (over) {
      const span = s.max - s.min + 1;
      next =
        mode === 'clamp'
          ? Math.min(s.max, Math.max(s.min, next))
          : ((((next - s.min) % span) + span) % span) + s.min;
    }
    if (kind === 'minute' || kind === 'second') {
      const step = this.stepSize(kind);
      if (!over && step > 1) next = Math.round(next / step) * step;
    }
    if (next === current) return false;
    const previous = this.values[kind];
    this.values[kind] = next;
    if (this.outOfBounds()) {
      if (previous === undefined) delete this.values[kind];
      else this.values[kind] = previous;
      return false;
    }
    return true;
  }

  private seed(kind: SegmentKind, direction: 1 | -1): number {
    const reference = this.options.reference?.();
    const s = this.segments.find((x) => x.kind === kind);
    if (reference !== undefined) {
      const p = wallParts(reference);
      const map: Partial<Record<SegmentKind, number>> = {
        year: p.year,
        month: p.month,
        monthName: p.month,
        day: p.day,
        hour: this.hasPeriod ? p.hour % 12 || 12 : p.hour,
        minute: p.minute,
        second: p.second,
        millisecond: p.millisecond,
        period: p.hour >= 12 ? 1 : 0,
        quarter: Math.ceil(p.month / 3),
      };
      const v = map[kind];
      if (v !== undefined) return v;
    }
    return direction === 1 ? (s?.min ?? 0) : (s?.max ?? 0);
  }

  private roll(kind: SegmentKind, size: number, wall: number): boolean {
    let next: number;
    switch (kind) {
      case 'year':
        next = addUnits(wall, size, 'year');
        break;
      case 'month':
      case 'monthName':
        next = addUnits(wall, size, 'month');
        break;
      case 'day':
        next = wall + size * DAY_MS;
        break;
      case 'hour':
        next = wall + size * 3_600_000;
        break;
      case 'minute':
        next = wall + size * 60_000;
        break;
      case 'second':
        next = wall + size * 1000;
        break;
      case 'millisecond':
        next = wall + size;
        break;
      default:
        return false;
    }
    const { min, max } = this.options.bounds ?? {};
    if ((max !== undefined && next > max) || (min !== undefined && next < min))
      return false;
    const active = this.active;
    this.load(next);
    this.active = active;
    return true;
  }

  private outOfBounds(): boolean {
    const { min, max } = this.options.bounds ?? {};
    if (min === undefined && max === undefined) return false;
    const wall = this.toWall();
    if (wall === undefined) return false;
    return (
      (max !== undefined && wall > max) || (min !== undefined && wall < min)
    );
  }
}
