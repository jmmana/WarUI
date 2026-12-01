/**
 * WarMonthView: month grid with adjacent-day handling and day-state styling
 * (CALE-A02-F04..F06, issue #242).
 *
 * Framework-free DOM class, like `WarCalendar`: it needs only a host element.
 *
 * Options (`WarMonthView.defaults`):
 *
 * | option                 | default          | notes                                                  |
 * | ---------------------- | ---------------- | ------------------------------------------------------ |
 * | weekStartsOn           | 0                | 0 = Sunday ... 6 = Saturday                            |
 * | weeksMode              | 'fixed'          | 'fixed' = 6 rows, 'dynamic' = only the rows needed     |
 * | locale                 | 'en-US'          | month and weekday names                                |
 * | showAdjacentDays       | true             | false keeps the cells but renders them blank           |
 * | adjacentDaysStyle      | 'dimmed'         | 'normal' or 'dimmed'                                   |
 * | adjacentDayClickAction | 'navigate'       | 'navigate', 'select' or 'none'                         |
 * | nowIndicator           | true             | today class and aria-current                           |
 * | now                    | null             | Date, number or function; null = the real current time |
 * | weekendDays            | [0, 6]           | any subset of 0-6                                      |
 * | highlightPastDays      | false            | adds the past class                                    |
 * | validRange             | null             | `{ start?, end? }`, inclusive; outside = not actionable |
 * | dayCellClassNames      | null             | extra classes for visible day cells                    |
 *
 * Stable CSS class contract on every day cell (`td`):
 *
 * | class                       | applied when                                            |
 * | --------------------------- | ------------------------------------------------------- |
 * | war-cal-day                 | always                                                  |
 * | war-cal-day--other-month    | the day belongs to the previous or next month           |
 * | war-cal-day--dimmed         | adjacent day, visible, adjacentDaysStyle 'dimmed'       |
 * | war-cal-day--hidden         | adjacent day while showAdjacentDays is false            |
 * | war-cal-day--today          | the day is today and nowIndicator is on                 |
 * | war-cal-day--weekend        | the weekday is in weekendDays                           |
 * | war-cal-day--past           | the day is before today and highlightPastDays is on     |
 * | war-cal-day--selected       | the day is the selected date                            |
 * | war-cal-day--out-of-range   | the day is outside validRange                           |
 *
 * Hidden cells stay in the grid, render no number, are `aria-hidden` with
 * `role="presentation"` and are skipped by keyboard navigation.
 *
 * Dimmed text uses the `--war-color-border` token, which the themes contrast
 * test requires to reach 3:1 against the surface.
 */

export type AdjacentDaysStyle = 'normal' | 'dimmed';
export type AdjacentDayClickAction = 'navigate' | 'select' | 'none';
export type WeeksMode = 'fixed' | 'dynamic';
export type NowValue = Date | number;
export type NowInput = NowValue | (() => NowValue);

export interface DayCellInfo {
  readonly date: Date;
  readonly dateStr: string;
  readonly isOtherMonth: boolean;
  readonly isToday: boolean;
  readonly isWeekend: boolean;
  readonly isPast: boolean;
  readonly isSelected: boolean;
}

export type DayCellClassNames = (
  info: DayCellInfo,
) => string | readonly string[] | null | undefined;

export interface ValidRange {
  start?: Date | number | null;
  end?: Date | number | null;
}

export interface WarMonthViewOptions {
  /** Initial month (and focus date). Defaults to now. Use `gotoDate()` to navigate later. */
  date?: Date | number;
  weekStartsOn?: number;
  weeksMode?: WeeksMode;
  locale?: string;
  showAdjacentDays?: boolean;
  adjacentDaysStyle?: AdjacentDaysStyle;
  adjacentDayClickAction?: AdjacentDayClickAction;
  nowIndicator?: boolean;
  now?: NowInput | null;
  weekendDays?: readonly number[];
  highlightPastDays?: boolean;
  validRange?: ValidRange | null;
  dayCellClassNames?: DayCellClassNames | null;
}

export interface ResolvedWarMonthViewOptions {
  readonly weekStartsOn: number;
  readonly weeksMode: WeeksMode;
  readonly locale: string;
  readonly showAdjacentDays: boolean;
  readonly adjacentDaysStyle: AdjacentDaysStyle;
  readonly adjacentDayClickAction: AdjacentDayClickAction;
  readonly nowIndicator: boolean;
  readonly now: NowInput | null;
  readonly weekendDays: readonly number[];
  readonly highlightPastDays: boolean;
  readonly validRange: {
    readonly start: string | null;
    readonly end: string | null;
  } | null;
  readonly dayCellClassNames: DayCellClassNames | null;
}

export interface DateClickInfo {
  date: Date;
  dateStr: string;
  isOtherMonth: boolean;
  isToday: boolean;
  isOutOfRange: boolean;
}

export interface DatesSetInfo {
  /** First date of the rendered grid. */
  start: Date;
  /** Last date of the rendered grid (inclusive). */
  end: Date;
  year: number;
  /** 1-12 */
  month: number;
  title: string;
}

export interface DateSelectInfo {
  date: Date;
  dateStr: string;
}

export interface WarMonthViewEventMap {
  dateClick: DateClickInfo;
  datesSet: DatesSetInfo;
  select: DateSelectInfo;
}

interface CellModel {
  readonly key: string;
  readonly date: Date;
  readonly other: boolean;
  readonly hidden: boolean;
  readonly outOfRange: boolean;
  readonly el: HTMLElement;
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] };

const STYLE = `
.war-month{display:block}
.war-month__grid{border-collapse:collapse;inline-size:100%;table-layout:fixed}
.war-month__grid th,.war-month__grid td{border:1px solid var(--war-color-border,#767676);padding:0.25rem;text-align:start;vertical-align:top}
.war-month__grid td{block-size:4rem}
.war-cal-day{cursor:pointer}
.war-cal-day__number{display:inline-block}
.war-cal-day--dimmed .war-cal-day__number{color:var(--war-color-border,#767676)}
.war-cal-day--weekend{background:var(--war-calendar-weekend-bg,color-mix(in srgb,currentColor 6%,transparent))}
.war-cal-day--past{background:var(--war-calendar-past-bg,color-mix(in srgb,currentColor 3%,transparent))}
.war-cal-day--today .war-cal-day__number{font-weight:700;padding-inline:0.4em;border-radius:999px;outline:2px solid var(--war-color-primary,currentColor)}
.war-cal-day--selected{box-shadow:inset 0 0 0 2px var(--war-color-primary,currentColor)}
.war-cal-day--out-of-range{cursor:not-allowed}
.war-cal-day--hidden{cursor:default;background:none;border-color:transparent}
.war-cal-day:focus-visible{outline:2px solid var(--war-color-focus-ring,currentColor);outline-offset:-2px}
`;

const ADJACENT_STYLES: readonly string[] = ['normal', 'dimmed'];
const ADJACENT_ACTIONS: readonly string[] = ['navigate', 'select', 'none'];
const WEEKS_MODES: readonly string[] = ['fixed', 'dynamic'];

function pad(value: number, size: number): string {
  return String(value).padStart(size, '0');
}

function keyOf(date: Date): string {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1, 2)}-${pad(date.getDate(), 2)}`;
}

function toDate(value: unknown, name: string): Date {
  const date = new Date(value as number | Date);
  if (Number.isNaN(date.getTime())) {
    throw new RangeError(`WarMonthView: ${name} is not a valid date.`);
  }
  return date;
}

function bound(value: Date | number | null | undefined, name: string): string | null {
  return value === null || value === undefined ? null : keyOf(toDate(value, name));
}

function resolveOptions(
  base: ResolvedWarMonthViewOptions,
  input: Omit<WarMonthViewOptions, 'date'>,
): ResolvedWarMonthViewOptions {
  const next: Mutable<ResolvedWarMonthViewOptions> = { ...base };
  if (input.weekStartsOn !== undefined) {
    const day = input.weekStartsOn;
    if (!Number.isInteger(day) || day < 0 || day > 6) {
      throw new RangeError('WarMonthView: weekStartsOn must be an integer from 0 to 6.');
    }
    next.weekStartsOn = day;
  }
  if (input.weeksMode !== undefined) {
    if (!WEEKS_MODES.includes(input.weeksMode)) {
      throw new RangeError("WarMonthView: weeksMode must be 'fixed' or 'dynamic'.");
    }
    next.weeksMode = input.weeksMode;
  }
  if (input.locale !== undefined) next.locale = String(input.locale);
  if (input.showAdjacentDays !== undefined)
    next.showAdjacentDays = Boolean(input.showAdjacentDays);
  if (input.adjacentDaysStyle !== undefined) {
    if (!ADJACENT_STYLES.includes(input.adjacentDaysStyle)) {
      throw new RangeError("WarMonthView: adjacentDaysStyle must be 'normal' or 'dimmed'.");
    }
    next.adjacentDaysStyle = input.adjacentDaysStyle;
  }
  if (input.adjacentDayClickAction !== undefined) {
    if (!ADJACENT_ACTIONS.includes(input.adjacentDayClickAction)) {
      throw new RangeError(
        "WarMonthView: adjacentDayClickAction must be 'navigate', 'select' or 'none'.",
      );
    }
    next.adjacentDayClickAction = input.adjacentDayClickAction;
  }
  if (input.nowIndicator !== undefined) next.nowIndicator = Boolean(input.nowIndicator);
  if (input.now !== undefined) {
    if (typeof input.now !== 'function' && input.now !== null) {
      toDate(input.now, 'now');
    }
    next.now = input.now;
  }
  if (input.weekendDays !== undefined) {
    for (const day of input.weekendDays) {
      if (!Number.isInteger(day) || day < 0 || day > 6) {
        throw new RangeError('WarMonthView: weekendDays must only contain integers from 0 to 6.');
      }
    }
    next.weekendDays = Object.freeze([...new Set(input.weekendDays)]);
  }
  if (input.highlightPastDays !== undefined)
    next.highlightPastDays = Boolean(input.highlightPastDays);
  if (input.validRange !== undefined) {
    next.validRange =
      input.validRange === null
        ? null
        : {
            start: bound(input.validRange.start, 'validRange.start'),
            end: bound(input.validRange.end, 'validRange.end'),
          };
  }
  if (input.dayCellClassNames !== undefined) next.dayCellClassNames = input.dayCellClassNames;
  return next;
}

export class WarMonthView {
  static readonly rootClassName = 'war-month';
  static readonly defaults: ResolvedWarMonthViewOptions = Object.freeze({
    weekStartsOn: 0,
    weeksMode: 'fixed',
    locale: 'en-US',
    showAdjacentDays: true,
    adjacentDaysStyle: 'dimmed',
    adjacentDayClickAction: 'navigate',
    nowIndicator: true,
    now: null,
    weekendDays: Object.freeze([0, 6]),
    highlightPastDays: false,
    validRange: null,
    dayCellClassNames: null,
  } as const);

  readonly el: HTMLElement;

  private opts: ResolvedWarMonthViewOptions;
  private root: HTMLElement | undefined;
  private table: HTMLElement | undefined;
  private year: number;
  private month: number;
  private focusKey: string | undefined;
  private selectedKey: string | undefined;
  private cells = new Map<string, CellModel>();
  private order: CellModel[] = [];
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly listeners: {
    [K in keyof WarMonthViewEventMap]: Set<(detail: WarMonthViewEventMap[K]) => void>;
  } = { dateClick: new Set(), datesSet: new Set(), select: new Set() };

  constructor(el: HTMLElement, options: WarMonthViewOptions = {}) {
    if (!el || el.nodeType !== 1) {
      throw new TypeError('WarMonthView: a target element is required.');
    }
    this.el = el;
    const { date, ...rest } = options;
    this.opts = resolveOptions(WarMonthView.defaults, rest);
    const initial = date === undefined ? this.currentNow() : toDate(date, 'date');
    this.year = initial.getFullYear();
    this.month = initial.getMonth();
    if (date !== undefined) this.focusKey = keyOf(initial);
  }

  get mounted(): boolean {
    return this.root !== undefined;
  }

  /** The currently resolved options. */
  get resolved(): ResolvedWarMonthViewOptions {
    return Object.freeze({ ...this.opts });
  }

  mount(): void {
    if (this.root) return;
    const root = this.el.ownerDocument.createElement('div');
    root.className = WarMonthView.rootClassName;
    const style = this.el.ownerDocument.createElement('style');
    style.textContent = STYLE;
    root.append(style);
    root.addEventListener('click', (event) => {
      const model = this.modelFor(event.target);
      if (model && !model.hidden) this.activate(model);
    });
    root.addEventListener('keydown', (event) => this.onKeydown(event));
    this.root = root;
    this.el.append(root);
    this.render(false);
    this.scheduleRollover();
    this.emitDatesSet();
  }

  unmount(): void {
    this.clearTimer();
    this.root?.remove();
    this.root = undefined;
    this.table = undefined;
    this.cells.clear();
    this.order = [];
  }

  /** Merges options and re-renders synchronously. Invalid values throw before anything changes. */
  setOptions(options: Omit<WarMonthViewOptions, 'date'>): void {
    this.opts = resolveOptions(this.opts, options);
    if (!this.root) return;
    this.render(false);
    this.scheduleRollover();
  }

  /** Shows the month of `value` and moves the roving focus target to that date. */
  gotoDate(value: Date | number): void {
    this.show(toDate(value, 'date'), false);
  }

  getSelectedDate(): Date | null {
    return this.selectedKey ? (this.cells.get(this.selectedKey)?.date ?? null) : null;
  }

  getCellElement(dateStr: string): HTMLElement | null {
    return this.cells.get(dateStr)?.el ?? null;
  }

  on<K extends keyof WarMonthViewEventMap>(
    type: K,
    listener: (detail: WarMonthViewEventMap[K]) => void,
  ): () => void {
    this.listeners[type].add(listener);
    return () => {
      this.listeners[type].delete(listener);
    };
  }

  private emit<K extends keyof WarMonthViewEventMap>(
    type: K,
    detail: WarMonthViewEventMap[K],
  ): void {
    const set = this.listeners[type] as Set<(detail: WarMonthViewEventMap[K]) => void>;
    for (const listener of [...set]) {
      try {
        listener(detail);
      } catch (error) {
        console.error(error);
      }
    }
  }

  // ---- time -------------------------------------------------------------------------------

  private currentNow(): Date {
    const source = this.opts.now;
    if (source === null || source === undefined) return new Date();
    const value = typeof source === 'function' ? source() : source;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? new Date() : date;
  }

  private todayKey(): string {
    return keyOf(this.currentNow());
  }

  private clearTimer(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  }

  /** A fixed `now` never rolls over; the real clock and functions re-check at local midnight. */
  private scheduleRollover(): void {
    this.clearTimer();
    const source = this.opts.now;
    if (!this.root || (source !== null && typeof source !== 'function')) return;
    const now = this.currentNow();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const delay = Math.max(midnight.getTime() - now.getTime(), 1);
    this.timer = setTimeout(() => {
      this.timer = undefined;
      if (!this.root) return;
      this.refreshStates();
      this.scheduleRollover();
    }, delay);
  }

  // ---- rendering --------------------------------------------------------------------------

  private title(): string {
    return new Intl.DateTimeFormat(this.opts.locale, {
      month: 'long',
      year: 'numeric',
    }).format(new Date(this.year, this.month, 1));
  }

  private gridDates(): Date[][] {
    const first = new Date(this.year, this.month, 1);
    const lead = (first.getDay() - this.opts.weekStartsOn + 7) % 7;
    const days = new Date(this.year, this.month + 1, 0).getDate();
    const rows = this.opts.weeksMode === 'fixed' ? 6 : Math.ceil((lead + days) / 7);
    const weeks: Date[][] = [];
    for (let r = 0; r < rows; r++) {
      const week: Date[] = [];
      for (let c = 0; c < 7; c++) {
        week.push(new Date(this.year, this.month, 1 - lead + r * 7 + c));
      }
      weeks.push(week);
    }
    return weeks;
  }

  private isOutOfRange(key: string): boolean {
    const range = this.opts.validRange;
    if (!range) return false;
    return (range.start !== null && key < range.start) || (range.end !== null && key > range.end);
  }

  private render(forceFocus: boolean): void {
    const root = this.root;
    if (!root) return;
    const doc = root.ownerDocument;
    const hadFocus = forceFocus || root.contains(doc.activeElement);
    const locale = this.opts.locale;
    const todayKey = this.todayKey();

    const table = doc.createElement('table');
    table.className = 'war-month__grid';
    table.setAttribute('role', 'grid');
    table.setAttribute('aria-label', this.title());

    const head = doc.createElement('thead');
    const headRow = doc.createElement('tr');
    headRow.setAttribute('role', 'row');
    const short = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const long = new Intl.DateTimeFormat(locale, { weekday: 'long' });
    for (let i = 0; i < 7; i++) {
      // 2024-01-07 is a Sunday.
      const sample = new Date(2024, 0, 7 + ((this.opts.weekStartsOn + i) % 7));
      const th = doc.createElement('th');
      th.scope = 'col';
      th.setAttribute('role', 'columnheader');
      th.setAttribute('abbr', long.format(sample));
      th.textContent = short.format(sample);
      headRow.append(th);
    }
    head.append(headRow);

    const body = doc.createElement('tbody');
    this.cells.clear();
    this.order = [];
    const monthName = new Intl.DateTimeFormat(locale, { month: 'long' });
    const fullDate = new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const action = this.opts.adjacentDayClickAction;

    for (const week of this.gridDates()) {
      const tr = doc.createElement('tr');
      tr.setAttribute('role', 'row');
      for (const date of week) {
        const key = keyOf(date);
        const other = date.getMonth() !== this.month || date.getFullYear() !== this.year;
        const hidden = other && !this.opts.showAdjacentDays;
        const td = doc.createElement('td');
        td.dataset.date = key;
        if (hidden) {
          td.setAttribute('role', 'presentation');
          td.setAttribute('aria-hidden', 'true');
        } else {
          td.setAttribute('role', 'gridcell');
          td.tabIndex = -1;
          td.setAttribute('aria-label', fullDate.format(date));
          const number = doc.createElement('span');
          number.className = 'war-cal-day__number';
          number.textContent = String(date.getDate());
          td.append(number);
          if (other && action === 'navigate') {
            td.setAttribute('aria-description', `opens ${monthName.format(date)}`);
          } else if (other && action === 'select') {
            td.setAttribute('aria-description', 'selects this date');
          }
        }
        const outOfRange = !hidden && this.isOutOfRange(key);
        if (outOfRange) td.setAttribute('aria-disabled', 'true');
        const model: CellModel = { key, date, other, hidden, outOfRange, el: td };
        this.cells.set(key, model);
        this.order.push(model);
        this.applyState(model, todayKey);
        tr.append(td);
      }
      body.append(tr);
    }

    table.append(head, body);
    this.table?.remove();
    this.table = table;
    root.append(table);

    this.focusKey = this.resolveFocusKey(todayKey);
    this.updateRoving();
    if (hadFocus) this.cells.get(this.focusKey)?.el.focus();
  }

  private resolveFocusKey(todayKey: string): string {
    const current = this.focusKey ? this.cells.get(this.focusKey) : undefined;
    if (current && !current.hidden) return current.key;
    const today = this.cells.get(todayKey);
    if (today && !today.other) return today.key;
    return keyOf(new Date(this.year, this.month, 1));
  }

  private updateRoving(): void {
    for (const model of this.order) {
      if (!model.hidden) model.el.tabIndex = model.key === this.focusKey ? 0 : -1;
    }
  }

  private extraClasses(info: DayCellInfo): string[] {
    const fn = this.opts.dayCellClassNames;
    if (!fn) return [];
    try {
      const result = fn(info);
      const list = typeof result === 'string' ? [result] : result ? [...result] : [];
      return list.flatMap((name) => name.split(/\s+/)).filter(Boolean);
    } catch (error) {
      console.error(error);
      return [];
    }
  }

  private applyState(model: CellModel, todayKey: string): void {
    const classes = ['war-cal-day'];
    if (model.other) classes.push('war-cal-day--other-month');
    if (model.hidden) {
      classes.push('war-cal-day--hidden');
      model.el.className = classes.join(' ');
      return;
    }
    if (model.other && this.opts.adjacentDaysStyle === 'dimmed') {
      classes.push('war-cal-day--dimmed');
    }
    const isToday = this.opts.nowIndicator && model.key === todayKey;
    const isWeekend = this.opts.weekendDays.includes(model.date.getDay());
    const isPast = this.opts.highlightPastDays && model.key < todayKey;
    const isSelected = model.key === this.selectedKey;
    if (isToday) classes.push('war-cal-day--today');
    if (isWeekend) classes.push('war-cal-day--weekend');
    if (isPast) classes.push('war-cal-day--past');
    if (isSelected) classes.push('war-cal-day--selected');
    if (model.outOfRange) classes.push('war-cal-day--out-of-range');
    classes.push(
      ...this.extraClasses({
        date: new Date(model.date),
        dateStr: model.key,
        isOtherMonth: model.other,
        isToday,
        isWeekend,
        isPast,
        isSelected,
      }),
    );
    model.el.className = classes.join(' ');
    if (isToday) model.el.setAttribute('aria-current', 'date');
    else model.el.removeAttribute('aria-current');
    if (isSelected) model.el.setAttribute('aria-selected', 'true');
    else model.el.removeAttribute('aria-selected');
  }

  private refreshStates(): void {
    const todayKey = this.todayKey();
    for (const model of this.order) this.applyState(model, todayKey);
  }

  // ---- interaction ------------------------------------------------------------------------

  private modelFor(target: EventTarget | null): CellModel | undefined {
    const node = target as Element | null;
    const td = node?.closest?.('td[data-date]') as HTMLElement | null | undefined;
    const key = td?.dataset.date;
    return key ? this.cells.get(key) : undefined;
  }

  private moveFocus(model: CellModel): void {
    this.focusKey = model.key;
    this.updateRoving();
    model.el.focus();
  }

  private onKeydown(event: KeyboardEvent): void {
    const model = this.modelFor(event.target);
    if (!model || model.hidden) return;
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        this.activate(model);
        return;
      case 'ArrowLeft':
      case 'ArrowRight': {
        event.preventDefault();
        const focusable = this.order.filter((m) => !m.hidden);
        const next = focusable[focusable.indexOf(model) + (event.key === 'ArrowLeft' ? -1 : 1)];
        if (next) this.moveFocus(next);
        return;
      }
      case 'ArrowUp':
      case 'ArrowDown': {
        event.preventDefault();
        const step = event.key === 'ArrowUp' ? -7 : 7;
        const target = new Date(
          model.date.getFullYear(),
          model.date.getMonth(),
          model.date.getDate() + step,
        );
        const next = this.cells.get(keyOf(target));
        if (next && !next.hidden) this.moveFocus(next);
        return;
      }
      default:
    }
  }

  /** Pointer click and Enter/Space share this path. */
  private activate(model: CellModel): void {
    this.focusKey = model.key;
    this.updateRoving();
    this.emit('dateClick', {
      date: new Date(model.date),
      dateStr: model.key,
      isOtherMonth: model.other,
      isToday: model.key === this.todayKey(),
      isOutOfRange: model.outOfRange,
    });
    if (model.outOfRange) return;
    if (model.other) {
      const action = this.opts.adjacentDayClickAction;
      if (action === 'none') return;
      if (action === 'navigate') {
        this.show(model.date, true);
        return;
      }
    }
    this.selectedKey = model.key;
    this.refreshStates();
    this.emit('select', { date: new Date(model.date), dateStr: model.key });
  }

  private show(date: Date, focus: boolean): void {
    const changed = date.getFullYear() !== this.year || date.getMonth() !== this.month;
    this.year = date.getFullYear();
    this.month = date.getMonth();
    this.focusKey = keyOf(date);
    if (!this.root) return;
    if (changed) {
      this.render(focus);
      this.emitDatesSet();
    } else {
      this.updateRoving();
      if (focus) this.cells.get(this.focusKey)?.el.focus();
    }
  }

  private emitDatesSet(): void {
    const first = this.order[0];
    const last = this.order[this.order.length - 1];
    if (!first || !last) return;
    this.emit('datesSet', {
      start: new Date(first.date),
      end: new Date(last.date),
      year: this.year,
      month: this.month + 1,
      title: this.title(),
    });
  }
}