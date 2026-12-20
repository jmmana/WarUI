/**
 * Headless data-grid integration for time columns: the editing life cycle, cell
 * navigation, validation, filtering, clipboard and edit history. It holds `HH:mm`
 * strings and knows nothing about the DOM, so any grid can host the picker as an
 * editor. Kept out of the element bundle on purpose.
 */

export type TimeGridStartTrigger = 'dblclick' | 'enter' | 'f2' | 'typing';

export type TimeGridInvalidPolicy = 'block' | 'revert' | 'allowAndFlag';

export type TimeGridFilterCondition =
  'eq' | 'lt' | 'lte' | 'gt' | 'gte' | 'between';


export interface TimeGridCell {
  readonly row: number;
  readonly column: string;
}


export interface TimeGridCellError {
  readonly row: number;
  readonly column: string;
  readonly message: string;
}


export interface TimeGridFilter {
  readonly condition: TimeGridFilterCondition;
  readonly term: string;
  readonly terms?: readonly [string, string];
}


export interface TimeGridOptions {
  readonly columns: readonly string[];
  readonly rows: readonly Record<string, string | null>[];
  startEditOn?: readonly TimeGridStartTrigger[];
  cellEditableCondition?: (cell: TimeGridCell) => boolean;
  blurPolicy?: 'commit' | 'cancel';
  beforeCommit?: (change: TimeGridChange) => string | undefined;
  validators?: Readonly<
    Record<
      string,
      (
        value: string | null,
        row: Record<string, string | null>,
      ) => string | undefined
    >
  >;
  rowValidator?: (row: Record<string, string | null>) => string | undefined;
  invalidCommitPolicy?: TimeGridInvalidPolicy;
  tabBehavior?: 'cell' | 'segment';
  enterBehavior?: 'commit' | 'commitAndMoveDown';
  keepEditingOnNavigate?: boolean;
  wrapNavigation?: boolean;
  skipNonEditable?: boolean;
  enableEditHistory?: boolean;
  historyLimit?: number;
}


export interface TimeGridChange extends TimeGridCell {
  readonly oldValue: string | null;
  readonly newValue: string | null;
}


export type TimeGridEventName =
  | 'beginCellEdit'
  | 'afterCellEdit'
  | 'cancelCellEdit'
  | 'cellError'
  | 'cellNav'
  | 'filterChanged'
  | 'filterParseError'
  | 'pasteRejected'
  | 'afterRangePaste'
  | 'historyChanged';


export interface TimeGridReport {
  readonly applied: readonly TimeGridChange[];
  readonly rejected: readonly {
    row: number;
    column: string;
    text: string;
    reason: string;
  }[];
}


const pad = (n: number): string => String(n).padStart(2, '0');


/** Minutes after midnight for an `HH:mm` string, or undefined. */
export function toMinutes(text: string | null | undefined): number | undefined {
  const match = /^(\d{2}):(\d{2})$/.exec(text ?? '');
  if (!match) return undefined;
  return Number(match[1]) * 60 + Number(match[2]);
}


/**
 * Parses what people type or paste: `14:30`, `0930`, `9am`, `2:30 PM`, `930p`.
 * Returns `HH:mm`, or undefined when the text is not a time.
 */
export function parseTimeText(
  text: string,
  options: { step?: number; locale?: string } = {},
): string | undefined {
  const match = /^\s*(\d{1,2})(?::?(\d{2}))?\s*([ap])?\.?m?\.?\s*$/i.exec(
    text.trim(),
  );
  if (!match) return undefined;
  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  const meridiem = match[3]?.toLowerCase();
  if (meridiem) {
    if (hours < 1 || hours > 12) return undefined;
    hours = (hours % 12) + (meridiem === 'p' ? 12 : 0);
  }
  if (hours > 23 || minutes > 59) return undefined;
  let total = hours * 60 + minutes;
  if (options.step && options.step > 1)
    total = Math.round(total / options.step) * options.step;
  total %= 24 * 60;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}


/** Formats `HH:mm` for display (`h:mm a` when twelve-hour). */
export function displayTime(value: string | null, hour12: boolean): string {
  const minutes = toMinutes(value);
  if (minutes === undefined) return '';
  const h = Math.floor(minutes / 60);
  if (!hour12) return value ?? '';
  return `${h % 12 === 0 ? 12 : h % 12}:${pad(minutes % 60)} ${h < 12 ? 'AM' : 'PM'}`;
}


/** Parses a quick filter such as `>=9am`, `<17:00`, `9am-12pm` or `=08:30`. */
export function parseFilterExpression(
  text: string,
): TimeGridFilter | undefined {
  const range = /^\s*(.+?)\s*(?:-|\.\.|to)\s*(.+?)\s*$/i.exec(text);
  if (range && !/^[<>=]/.test(text)) {
    const from = parseTimeText(range[1] ?? '');
    const to = parseTimeText(range[2] ?? '');
    if (from && to)
      return { condition: 'between', term: from, terms: [from, to] };
  }
  const single = /^\s*(>=|<=|>|<|=)?\s*(.+?)\s*$/.exec(text);
  const value = parseTimeText(single?.[2] ?? '');
  if (!value) return undefined;
  const condition = (
    {
      '>=': 'gte',
      '<=': 'lte',
      '>': 'gt',
      '<': 'lt',
      '=': 'eq',
      '': 'eq',
    } as const
  )[(single?.[1] ?? '') as '>=' | '<=' | '>' | '<' | '=' | ''];
  return { condition, term: value };
}


export function formatFilterExpression(filter: TimeGridFilter): string {
  const symbol = { eq: '=', lt: '<', lte: '<=', gt: '>', gte: '>=' } as const;
  if (filter.condition === 'between' && filter.terms)
    return `${filter.terms[0]}-${filter.terms[1]}`;
  return `${symbol[filter.condition as keyof typeof symbol] ?? '='}${filter.term}`;
}


/** Whether a value passes a filter; bounds are inclusive. */
export function matchesFilter(
  value: string | null,
  filter: TimeGridFilter,
): boolean {
  const v = toMinutes(value);
  const a = toMinutes(filter.term);
  if (v === undefined || a === undefined) return false;
  switch (filter.condition) {
    case 'eq':
      return v === a;
    case 'lt':
      return v < a;
    case 'lte':
      return v <= a;
    case 'gt':
      return v > a;
    case 'gte':
      return v >= a;
    case 'between': {
      const b = toMinutes(filter.terms?.[1]) ?? a;
      return v >= Math.min(a, b) && v <= Math.max(a, b);
    }
  }
}


export interface Entry {
  readonly changes: readonly TimeGridChange[];
}
