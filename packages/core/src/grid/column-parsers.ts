/** GRID-A07-F15: value parsers that turn edited or pasted text into typed values. */

export type ParseResult<T = unknown> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly message: string };

export type ValueParser<T = unknown> = (text: string) => ParseResult<T>;

export interface ParseError {
  readonly rowId: string;
  readonly columnId: string;
  readonly text: string;
  readonly message: string;
}

const ok = <T>(value: T): ParseResult<T> => ({ ok: true, value });
const fail = <T>(message: string): ParseResult<T> => ({ ok: false, message });

const bidi = /[‎‏؜]/gu;

function symbols(locale: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(-1234567.5);
  const find = (type: Intl.NumberFormatPartTypes, fallback: string) =>
    parts.find((part) => part.type === type)?.value ?? fallback;
  const digits = new Intl.NumberFormat(locale, { useGrouping: false });
  return {
    group: find('group', ','),
    decimal: find('decimal', '.'),
    minus: find('minusSign', '-').replace(bidi, ''),
    digits: Array.from({ length: 10 }, (_, i) => digits.format(i)),
  };
}

/** Parses numbers written the way `Intl.NumberFormat(locale)` writes them. */
export function numberParser(locale = 'en-US'): ValueParser<number | null> {
  const { group, decimal, minus, digits } = symbols(locale);
  return (input) => {
    let text = input.replace(bidi, '').trim();
    if (!text) return ok(null);
    digits.forEach((digit, i) => {
      text = text.split(digit).join(String(i));
    });
    text = text.split(minus).join('-').replace(/−/gu, '-');
    // Grouping may be a (narrow) no-break space; accept a plain space for it.
    if (/\s/u.test(group)) text = text.replace(/\s/gu, '');
    else {
      const parts = text.split(decimal);
      const whole = parts[0] as string;
      const grouped = whole.split(group);
      if (
        grouped.length > 1 &&
        grouped.slice(1).some((chunk) => !/^\d{2,3}$/u.test(chunk))
      )
        return fail(`"${input}" is not a number in ${locale}.`);
      text = [grouped.join(''), ...parts.slice(1)].join(decimal);
    }
    text = text.split(decimal).join('.');
    return /^-?(\d+(\.\d*)?|\.\d+)$/u.test(text)
      ? ok(Number(text))
      : fail(`"${input}" is not a number in ${locale}.`);
  };
}

export function currencyParser(
  locale = 'en-US',
  currency = 'USD',
): ValueParser<number | null> {
  const parts = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).formatToParts(1);
  const symbol = parts.find((part) => part.type === 'currency')?.value ?? '';
  const parse = numberParser(locale);
  return (input) => {
    let text = input.replace(bidi, '').split(symbol).join('');
    text = text.split(currency).join('').trim();
    const negative = /^\(.*\)$/u.test(text);
    const result = parse(negative ? text.slice(1, -1) : text);
    return negative && result.ok && result.value !== null
      ? ok(-result.value)
      : result;
  };
}

/** Parses the short numeric date of a locale (or ISO) into `YYYY-MM-DD`. */
export function dateParser(locale = 'en-US'): ValueParser<string | null> {
  const order = new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    calendar: 'gregory',
    numberingSystem: 'latn',
    timeZone: 'UTC',
  })
    .formatToParts(new Date(Date.UTC(2001, 1, 3)))
    .map((part) => part.type)
    .filter((type) => type === 'year' || type === 'month' || type === 'day');
  return (input) => {
    const text = input.replace(bidi, '').trim();
    if (!text) return ok(null);
    const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/u.exec(text);
    let year: number;
    let month: number;
    let day: number;
    if (iso)
      [year, month, day] = iso.slice(1).map(Number) as [number, number, number];
    else {
      const numbers = text.match(/\d+/gu)?.map(Number) ?? [];
      if (numbers.length !== 3) return fail(`"${input}" is not a date.`);
      year = numbers[order.indexOf('year')] as number;
      month = numbers[order.indexOf('month')] as number;
      day = numbers[order.indexOf('day')] as number;
      if (year < 100) year += 2000;
    }
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCMonth() === month - 1 && date.getUTCDate() === day
      ? ok(date.toISOString().slice(0, 10))
      : fail(`"${input}" is not a date.`);
  };
}

export interface ParsedColumn<TRow> {
  readonly id: string;
  readonly parser?: ValueParser;
  /** Writes the parsed value; return a new row. Defaults to `{ ...row, [id]: value }`. */
  readonly valueSetter?: (row: TRow, value: unknown) => TRow;
}

export interface ValueParsingOptions<TRow> {
  readonly columns: readonly ParsedColumn<TRow>[];
  readonly onParseError?: (error: ParseError) => void;
}

/** Applies parsed input to a row; a failed parse never changes the row. */
export function createValueParsing<TRow extends object>(
  options: ValueParsingOptions<TRow>,
) {
  const apply = (
    row: TRow,
    rowId: string,
    columnId: string,
    text: string,
  ): {
    readonly ok: boolean;
    readonly row: TRow;
    readonly message?: string;
  } => {
    const column = options.columns.find((item) => item.id === columnId);
    const result = column?.parser ? column.parser(text) : ok<unknown>(text);
    if (!result.ok) {
      options.onParseError?.({
        rowId,
        columnId,
        text,
        message: result.message,
      });
      return { ok: false, row, message: result.message };
    }
    return {
      ok: true,
      row: column?.valueSetter
        ? column.valueSetter(row, result.value)
        : { ...row, [columnId]: result.value },
    };
  };
  return {
    apply,
    /** Pastes tab and newline separated text starting at a cell. Bad cells are skipped. */
    paste(
      rows: readonly TRow[],
      rowIds: readonly string[],
      anchor: { readonly rowIndex: number; readonly columnId: string },
      text: string,
    ): {
      readonly rows: TRow[];
      readonly applied: number;
      readonly rejected: number;
    } {
      const next = [...rows];
      let applied = 0;
      let rejected = 0;
      const start = options.columns.findIndex((c) => c.id === anchor.columnId);
      text
        .replace(/\r?\n$/u, '')
        .split(/\r?\n/u)
        .forEach((line, dy) => {
          const index = anchor.rowIndex + dy;
          line.split('\t').forEach((value, dx) => {
            const column = options.columns[start + dx];
            const row = next[index];
            if (start < 0 || !column || !row) return;
            const result = apply(row, rowIds[index] ?? '', column.id, value);
            if (result.ok) {
              next[index] = result.row;
              applied++;
            } else rejected++;
          });
        });
      return { rows: next, applied, rejected };
    },
  };
}
