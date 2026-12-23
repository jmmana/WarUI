/** Reading the columns of a SQL-like result. Pure: no element, no styles, no Lit. */
import { toNumber } from './chart-fields.js';

const ISO_DATE =
  /^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?([T ]\d{2}:\d{2}.*)?$/;
const ID_NAME =
  /(^|[\s_.-])(id|uuid|guid|code|codigo|código|nit|zip)$|[a-z](Id|ID)$|^(id|uuid|guid)[\s_.-]/;
const PREVIOUS_WORDS = new Set(
  'previous prev prior anterior anteriores previo previa previos previas'.split(' '),
);
const CURRENT_WORDS = new Set(['current', 'curr', 'actual']);

/** What a column holds, from its name and its non-empty values. */
export interface ColumnProfile {
  index: number;
  kind: 'number' | 'time' | 'category' | 'empty';
  /** Numbers or text that identify a record: never a measure. */
  isId: boolean;
  distinct: number;
}

/** The non-empty values of one column. */
export function getColumnValues(
  rows: readonly (readonly unknown[])[],
  index: number,
): unknown[] {
  return rows
    .map((row) => row[index])
    .filter((value) => value !== null && value !== undefined && value !== '');
}

/** The kind of a column: time, number, category or empty. */
function resolveColumnKind(values: unknown[]): ColumnProfile['kind'] {
  if (!values.length) return 'empty';
  const isTime = values.every((value) =>
    value instanceof Date
      ? Number.isFinite(value.getTime())
      : typeof value === 'string' && ISO_DATE.test(value.trim()),
  );
  if (isTime) return 'time';
  return values.every((value) => toNumber(value) !== null) ? 'number' : 'category';
}

/** Describes one column of a result. */
export function computeColumnProfile(
  name: string,
  rows: readonly (readonly unknown[])[],
  index: number,
): ColumnProfile {
  const values = getColumnValues(rows, index);
  return {
    index,
    kind: resolveColumnKind(values),
    isId: ID_NAME.test(name.trim()),
    distinct: new Set(values.map(String)).size,
  };
}

/** Lower-case words of a column name, split on case changes and separators. */
function parseNameWords(name: string): string[] {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** Whether a column name says it holds the value of an earlier period. */
export function isPreviousName(name: string): boolean {
  return parseNameWords(name).some((word) => PREVIOUS_WORDS.has(word));
}

/** The name without its previous or current words, to match a pair. */
export function computeNameStem(name: string): string {
  return parseNameWords(name)
    .filter((word) => !PREVIOUS_WORDS.has(word) && !CURRENT_WORDS.has(word))
    .join(' ');
}
