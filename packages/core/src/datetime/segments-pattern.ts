import { type MeridiemLabels } from './format.js';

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

export const TOKEN =
  /'((?:[^']|'')*)'|yyyy|yy|YYYY|MMMM|MMM|MM|M|dd|d|EEEE|EEE|HH|H|hh|h|mm|ss|SSS|a|A|ww|\{q\}/g;

export const FIELDS: Record<string, [SegmentKind, number, number, number]> = {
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

export const pad = (n: number, w: number): string => String(n).padStart(w, '0');
