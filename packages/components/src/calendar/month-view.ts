/**
 * WarMonthView: the Month View grid of WarCalendar (CALE-A02-F01..F03, issue #242).
 *
 * Framework-free DOM class. It needs only a host element and has no Lit dependency, so
 * it can be embedded by `WarCalendar` or by the Lit element later.
 *
 * Resolved defaults:
 *
 * | option          | default                          | notes                                          |
 * | --------------- | -------------------------------- | ---------------------------------------------- |
 * | initialDate     | today                            | the month containing it is shown               |
 * | height          | 'auto'                           | any CSS length, or a number of pixels          |
 * | locale          | 'en-US'                          | unknown locales fall back to 'en-US'           |
 * | firstDay        | the locale's first day of week   | 0 = Sunday .. 6 = Saturday; clamped to 0-6     |
 * | dayHeaderFormat | 'short'                          | 'narrow' | 'short' | 'long'                |
 * | titleFormat     | { month: 'long', year: 'numeric' } | Intl.DateTimeFormat options                  |
 * | weeksMode       | 'fixed'                          | 'fixed' = always 6 rows, 'dynamic' = 4 to 6    |
 * | datesSet        | null                             | called when the visible range changes          |
 *
 * `aria-rowcount` on the grid counts the weekday header row plus the rendered week rows.
 */

export type WeeksMode = 'fixed' | 'dynamic';
export type DayHeaderFormat = 'narrow' | 'short' | 'long';
export type DateInput = Date | string | number;

export interface DatesSetPayload {
  /** First visible date (local midnight). */
  readonly start: Date;
  /** End of the visible range, exclusive (local midnight). */
  readonly end: Date;
  /** First day of the month the grid is anchored on. */
  readonly activeMonth: Date;
}

export interface MonthViewOptions {
  initialDate?: DateInput;
  height?: string | number;
  firstDay?: number;
  locale?: string;
  dayHeaderFormat?: DayHeaderFormat;
  titleFormat?: Intl.DateTimeFormatOptions;
  weeksMode?: WeeksMode;
  datesSet?: ((payload: DatesSetPayload) => void) | null;
}

export interface MonthGrid {
  readonly rows: number;
  readonly weeks: readonly (readonly Date[])[];
  readonly start: Date;
  readonly end: Date;
  readonly activeMonth: Date;
}

const DEFAULT_LOCALE = 'en-US';
const HEADER_FORMATS: readonly DayHeaderFormat[] = ['narrow', 'short', 'long'];

/** Regions whose week starts on Sunday / Saturday; used when Intl has no week info. */
const SUNDAY_REGIONS = [
  'US', 'CA', 'JP', 'BR', 'MX', 'IL', 'IN', 'KR', 'PH', 'ZA', 'TW', 'HK', 'TH',
];
const SATURDAY_REGIONS = [
  'EG', 'SA', 'AE', 'DZ', 'IQ', 'JO', 'KW', 'LY', 'QA', 'SD', 'SY', 'BH', 'AF', 'IR', 'OM',
];

const VISIBLE_STYLE = {
  root: 'display:flex;flex-direction:column;box-sizing:border-box;min-height:0',
  title: 'font-weight:600;padding:0.25rem 0',
  grid: 'display:flex;flex-direction:column;flex:1 1 auto;min-height:0',
  row: 'display:grid;grid-template-columns:repeat(7,minmax(0,1fr))',
  weekRow: 'flex:1 1 0;min-height:4rem',
  header: 'padding:0.25rem;text-align:center;font-weight:600',
  cell: 'box-sizing:border-box;border:1px solid rgba(128,128,128,0.4);padding:0.25rem;overflow:hidden',
} as const;

function warn(message: string): void {
  if (WarMonthView.development) console.warn(`WarMonthView: ${message}`);
}

/** Creates a local-midnight date; unlike `new Date(y, m, d)` it is safe for years 0-99. */
function makeDate(year: number, month: number, day: number): Date {
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month, day);
  date.setHours(0, 0, 0, 0);
  return date;
}

function isoDate(date: Date): string {
  const pad = (value: number, size: number) => String(value).padStart(size, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

function today(): Date {
  const now = new Date();
  return makeDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function toDate(input: DateInput | undefined | null): Date {
  if (input === undefined || input === null) return today();
  let date: Date;
  if (typeof input === 'string') {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
    date = match
      ? makeDate(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
      : new Date(input);
  } else {
    date = new Date(input);
  }
  if (Number.isNaN(date.getTime())) {
    warn('initialDate is not a valid date; using today.');
    return today();
  }
  return makeDate(date.getFullYear(), date.getMonth(), date.getDate());
}

export function daysInMonth(year: number, month: number): number {
  return makeDate(year, month + 1, 0).getDate();
}

/** Returns a supported BCP 47 locale, or 'en-US' for missing, malformed or unknown input. */
export function resolveLocale(locale?: string): string {
  if (locale === undefined || locale === null || locale === '') return DEFAULT_LOCALE;
  try {
    const [canonical] = Intl.getCanonicalLocales(locale);
    if (canonical && Intl.DateTimeFormat.supportedLocalesOf([canonical]).length > 0) {
      return canonical;
    }
  } catch {
    // fall through to the fallback
  }
  warn(`locale "${String(locale)}" is not supported; falling back to ${DEFAULT_LOCALE}.`);
  return DEFAULT_LOCALE;
}

type WeekInfoLocale = Intl.Locale & {
  getWeekInfo?: () => { firstDay: number };
  weekInfo?: { firstDay: number };
};

/** The locale's own first day of week, 0 = Sunday .. 6 = Saturday. */
export function localeFirstDay(locale: string): number {
  try {
    const loc = new Intl.Locale(locale) as WeekInfoLocale;
    const info = typeof loc.getWeekInfo === 'function' ? loc.getWeekInfo() : loc.weekInfo;
    if (info && typeof info.firstDay === 'number') return info.firstDay % 7;
    const region = loc.maximize().region;
    if (region && SUNDAY_REGIONS.includes(region)) return 0;
    if (region && SATURDAY_REGIONS.includes(region)) return 6;
    return 1;
  } catch {
    return 0;
  }
}

/** An explicit firstDay wins over the locale default; invalid values are clamped to 0-6. */
export function resolveFirstDay(value: unknown, locale: string): number {
  if (value === undefined || value === null) return localeFirstDay(locale);
  const number = Number(value);
  if (!Number.isFinite(number)) {
    warn(`firstDay "${String(value)}" is not a number; using the locale default.`);
    return localeFirstDay(locale);
  }
  const clamped = Math.min(6, Math.max(0, Math.trunc(number)));
  if (clamped !== number) {
    warn(`firstDay ${String(value)} is not an integer from 0 to 6; using ${clamped}.`);
  }
  return clamped;
}

/** Generates the visible grid of the month containing `anchor`. */
export function buildMonthGrid(
  anchor: Date,
  firstDay: number,
  weeksMode: WeeksMode,
): MonthGrid {
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const first = makeDate(year, month, 1);
  const leading = (first.getDay() - firstDay + 7) % 7;
  const rows =
    weeksMode === 'fixed' ? 6 : Math.ceil((leading + daysInMonth(year, month)) / 7);
  const weeks: Date[][] = [];
  for (let row = 0; row < rows; row += 1) {
    const week: Date[] = [];
    for (let column = 0; column < 7; column += 1) {
      week.push(makeDate(year, month, 1 - leading + row * 7 + column));
    }
    weeks.push(week);
  }
  return {
    rows,
    weeks,
    start: weeks[0]![0]!,
    end: makeDate(year, month, 1 - leading + rows * 7),
    activeMonth: first,
  };
}

export class WarMonthView {
  /** Enables development-mode warnings. */
  static development = false;
  static readonly rootClassName = 'war-month-view';

  readonly el: HTMLElement;

  private options: MonthViewOptions;
  private anchor: Date;
  private root: HTMLElement | undefined;
  private lastRange: string | undefined;
  private locale = DEFAULT_LOCALE;
  private firstDay = 0;
  private weeksMode: WeeksMode = 'fixed';
  private headerFormat: DayHeaderFormat = 'short';

  constructor(el: HTMLElement, options: MonthViewOptions = {}) {
    if (!el || typeof el !== 'object' || el.nodeType !== 1) {
      throw new TypeError('WarMonthView: the target must be an element.');
    }
    this.el = el;
    this.options = { ...options };
    this.anchor = toDate(options.initialDate);
    this.resolve();
  }

  /** The resolved locale, first day, weeks mode and header format. */
  get resolved(): {
    locale: string;
    firstDay: number;
    weeksMode: WeeksMode;
    dayHeaderFormat: DayHeaderFormat;
  } {
    return {
      locale: this.locale,
      firstDay: this.firstDay,
      weeksMode: this.weeksMode,
      dayHeaderFormat: this.headerFormat,
    };
  }

  get mounted(): boolean {
    return this.root !== undefined;
  }

  mount(): void {
    if (this.root) {
      warn('mount() was called on an instance that is already mounted; ignoring.');
      return;
    }
    const root = this.el.ownerDocument.createElement('div');
    root.className = WarMonthView.rootClassName;
    root.setAttribute('role', 'region');
    root.style.cssText = VISIBLE_STYLE.root;
    this.root = root;
    this.el.append(root);
    this.render();
  }

  unmount(): void {
    this.root?.remove();
    this.root = undefined;
    this.lastRange = undefined;
  }

  /** Merges options and re-renders in place; the anchored date is kept unless initialDate is given. */
  setOptions(options: MonthViewOptions): void {
    this.options = { ...this.options, ...options };
    if (options.initialDate !== undefined) this.anchor = toDate(options.initialDate);
    this.resolve();
    this.render();
  }

  /** The date the current month is anchored on. */
  getDate(): Date {
    return new Date(this.anchor.getTime());
  }

  /** Anchors the view on the month containing `date`. */
  setDate(date: DateInput): void {
    this.anchor = toDate(date);
    this.render();
  }

  private resolve(): void {
    const o = this.options;
    this.locale = resolveLocale(o.locale);
    this.firstDay = resolveFirstDay(o.firstDay, this.locale);
    if (o.weeksMode === undefined || o.weeksMode === 'fixed' || o.weeksMode === 'dynamic') {
      this.weeksMode = o.weeksMode ?? 'fixed';
    } else {
      warn(`weeksMode "${String(o.weeksMode)}" is not valid; using "fixed".`);
      this.weeksMode = 'fixed';
    }
    if (o.dayHeaderFormat === undefined || HEADER_FORMATS.includes(o.dayHeaderFormat)) {
      this.headerFormat = o.dayHeaderFormat ?? 'short';
    } else {
      warn(`dayHeaderFormat "${String(o.dayHeaderFormat)}" is not valid; using "short".`);
      this.headerFormat = 'short';
    }
  }

  private render(): void {
    const root = this.root;
    if (!root) return;
    const doc = root.ownerDocument;
    const locale = this.locale;
    const format = (options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale, options);
    const numbers = new Intl.NumberFormat(locale);
    const grid = buildMonthGrid(this.anchor, this.firstDay, this.weeksMode);

    const title = format(
      this.options.titleFormat ?? { month: 'long', year: 'numeric' },
    ).format(grid.activeMonth);

    const height = this.options.height;
    root.style.height =
      height === undefined || height === 'auto'
        ? 'auto'
        : typeof height === 'number'
          ? `${height}px`
          : height;
    root.lang = locale;
    root.setAttribute('aria-label', `Month view, ${title}`);

    const titleEl = doc.createElement('div');
    titleEl.className = 'war-month-view__title';
    titleEl.style.cssText = VISIBLE_STYLE.title;
    titleEl.textContent = title;

    const gridEl = doc.createElement('div');
    gridEl.className = 'war-month-view__grid';
    gridEl.setAttribute('role', 'grid');
    gridEl.setAttribute('aria-rowcount', String(grid.rows + 1));
    gridEl.setAttribute('aria-colcount', '7');
    gridEl.style.cssText = VISIBLE_STYLE.grid;

    const headerRow = doc.createElement('div');
    headerRow.setAttribute('role', 'row');
    headerRow.className = 'war-month-view__header-row';
    headerRow.style.cssText = VISIBLE_STYLE.row;
    const short = format({ weekday: this.headerFormat });
    const long = format({ weekday: 'long' });
    for (let i = 0; i < 7; i += 1) {
      // 2023-01-01 is a Sunday, so day-of-week `dow` maps to January 1 + dow.
      const reference = makeDate(2023, 0, 1 + ((this.firstDay + i) % 7));
      const header = doc.createElement('div');
      header.className = 'war-month-view__weekday';
      header.setAttribute('role', 'columnheader');
      header.setAttribute('aria-label', long.format(reference));
      header.style.cssText = VISIBLE_STYLE.header;
      header.textContent = short.format(reference);
      headerRow.append(header);
    }
    gridEl.append(headerRow);

    const full = format({ dateStyle: 'full' });
    const now = today();
    for (const week of grid.weeks) {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.className = 'war-month-view__week';
      row.style.cssText = `${VISIBLE_STYLE.row};${VISIBLE_STYLE.weekRow}`;
      for (const date of week) {
        const cell = doc.createElement('div');
        cell.className = 'war-month-view__day';
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-label', full.format(date));
        cell.dataset.date = isoDate(date);
        cell.style.cssText = VISIBLE_STYLE.cell;
        if (date.getMonth() !== grid.activeMonth.getMonth()) {
          cell.classList.add('war-month-view__day--outside');
          cell.dataset.outside = 'true';
          cell.style.opacity = '0.55';
        }
        if (date.getTime() === now.getTime()) cell.setAttribute('aria-current', 'date');
        const number = doc.createElement('span');
        number.className = 'war-month-view__day-number';
        number.textContent = numbers.format(date.getDate());
        cell.append(number);
        row.append(cell);
      }
      gridEl.append(row);
    }

    root.replaceChildren(titleEl, gridEl);
    this.emitDatesSet(grid);
  }

  private emitDatesSet(grid: MonthGrid): void {
    const key = [grid.start, grid.end, grid.activeMonth].map((d) => d.getTime()).join('|');
    if (key === this.lastRange) return;
    this.lastRange = key;
    const listener = this.options.datesSet;
    if (!listener) return;
    try {
      listener({
        start: new Date(grid.start.getTime()),
        end: new Date(grid.end.getTime()),
        activeMonth: new Date(grid.activeMonth.getTime()),
      });
    } catch (error) {
      console.error(error);
    }
  }
}