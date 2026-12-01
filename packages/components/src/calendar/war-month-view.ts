/**
 * WarMonthView: month navigation, week numbers and interactive week numbers
 * (CALE-A02-F07..F09, issue #242).
 *
 * Framework-free DOM class. It renders a navigation toolbar and a month grid
 * into a host element and has no Lit dependency.
 *
 * Resolved defaults (`WarMonthView.defaults`):
 *
 * | option                 | default                    | notes                                              |
 * | ---------------------- | -------------------------- | -------------------------------------------------- |
 * | firstDay               | 0                          | 0 = Sunday … 6 = Saturday                          |
 * | locale                 | 'en'                       | month title, weekday names, locale week rule      |
 * | direction              | 'ltr'                      | 'rtl' moves the week-number column to the right    |
 * | headerToolbar          | 'prev today next title'    | `false` hides the toolbar; tokens: prev next today title |
 * | validRange             | { start: null, end: null } | start inclusive, end exclusive; blocks navigation  |
 * | weekNumbers            | false                      | leading week-number column                         |
 * | weekNumberRule         | 'iso'                      | 'iso' | 'locale' | 'custom'                        |
 * | weekNumberCalculation  | null                       | `(rowStart: Date) => number | string` for 'custom'  |
 * | weekNumberFormat       | ''                         | prefix for iso/locale numbers, e.g. 'KW '          |
 * | weekLabel              | 'Week'                     | aria-label prefix and hidden column header         |
 * | weekNumberAction       | 'none'                     | 'none' | 'select' | 'navigate'                     |
 * | weekNumberContent      | null                       | replaces the week-number cell content              |
 *
 * Navigation: `prev`, `next`, `today`, `gotoDate` and `incrementDate` return
 * `true` when the visible month changed. While mounted, every change emits
 * `datesSet` exactly once; `mount()` emits the initial `datesSet`. Toolbar
 * clicks are coalesced and applied as one navigation per task (`flush()`
 * applies them immediately).
 */

import {
  type DateInput,
  type WeekNumberRule,
  addDays,
  addMonths,
  formatIsoDate,
  isSameMonth,
  monthGridStart,
  startOfMonth,
  toDate,
  weekNumberForRow,
  weeksInMonth,
} from './month-math.js';

export type WeekNumberAction = 'none' | 'select' | 'navigate';

export interface WeekNumberContentContext {
  readonly weekNumber: number | string;
  /** Accessible label, e.g. "Week 14". */
  readonly label: string;
  readonly start: Date;
  /** Exclusive end of the row. */
  readonly end: Date;
  readonly action: WeekNumberAction;
}

/** Returns replacement content, `undefined` for the default, `null` for empty content. */
export type WeekNumberContent = (
  context: WeekNumberContentContext,
) => string | Node | null | undefined;

export interface ValidRangeInput {
  /** Inclusive. */
  start?: DateInput;
  /** Exclusive. */
  end?: DateInput;
}

export interface WarMonthViewOptions {
  /** Initial date; the month that contains it is shown. Default: today. */
  date?: DateInput;
  firstDay?: number;
  locale?: string;
  direction?: 'ltr' | 'rtl';
  headerToolbar?: false | string;
  validRange?: ValidRangeInput | null;
  weekNumbers?: boolean;
  weekNumberRule?: WeekNumberRule;
  weekNumberCalculation?: ((rowStart: Date) => number | string) | null;
  weekNumberFormat?: string;
  weekLabel?: string;
  weekNumberAction?: WeekNumberAction;
  weekNumberContent?: WeekNumberContent | null;
}

export interface ResolvedWarMonthViewOptions {
  readonly firstDay: number;
  readonly locale: string;
  readonly direction: 'ltr' | 'rtl';
  readonly headerToolbar: false | string;
  readonly validRange: { readonly start: Date | null; readonly end: Date | null };
  readonly weekNumbers: boolean;
  readonly weekNumberRule: WeekNumberRule;
  readonly weekNumberCalculation:
    | ((rowStart: Date) => number | string)
    | null;
  readonly weekNumberFormat: string;
  readonly weekLabel: string;
  readonly weekNumberAction: WeekNumberAction;
  readonly weekNumberContent: WeekNumberContent | null;
}

export interface DatesSetDetail {
  /** First visible day of the grid. */
  start: Date;
  /** Exclusive end of the grid. */
  end: Date;
  /** First day of the shown month. */
  monthStart: Date;
  /** First day of the following month (exclusive end of the month). */
  monthEnd: Date;
  title: string;
}

export interface WeekNumberClickDetail {
  start: Date;
  /** Exclusive end of the row. */
  end: Date;
  weekNumber: number | string;
}

export interface SelectDetail {
  start: Date;
  /** Exclusive end. */
  end: Date;
}

export interface WarMonthViewEventMap {
  datesSet: DatesSetDetail;
  weekNumberClick: WeekNumberClickDetail;
  select: SelectDetail;
}

export type WeekViewHandler = (detail: WeekNumberClickDetail) => void;

type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type ToolbarToken = 'prev' | 'next' | 'today' | 'title';

const TOOLBAR_TOKENS: readonly ToolbarToken[] = ['prev', 'next', 'today', 'title'];
const RULES: readonly WeekNumberRule[] = ['iso', 'locale', 'custom'];
const ACTIONS: readonly WeekNumberAction[] = ['none', 'select', 'navigate'];

const VISUALLY_HIDDEN =
  'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
const DAY_MIN = '2.5rem';
const WEEK_COLUMN = '3rem';

const BUTTONS = {
  prev: { label: 'Previous month', text: '\u2039' },
  next: { label: 'Next month', text: '\u203A' },
  today: { label: 'Today', text: 'Today' },
} as const;

function resolveOptions(
  base: ResolvedWarMonthViewOptions,
  input: Omit<WarMonthViewOptions, 'date'>,
): ResolvedWarMonthViewOptions {
  const next: Mutable<ResolvedWarMonthViewOptions> = { ...base };
  if (input.firstDay !== undefined) {
    if (
      !Number.isInteger(input.firstDay) ||
      input.firstDay < 0 ||
      input.firstDay > 6
    ) {
      throw new RangeError(
        'WarMonthView: firstDay must be an integer from 0 (Sunday) to 6 (Saturday).',
      );
    }
    next.firstDay = input.firstDay;
  }
  if (input.locale !== undefined) next.locale = String(input.locale);
  if (input.direction !== undefined) {
    if (input.direction !== 'ltr' && input.direction !== 'rtl') {
      throw new RangeError('WarMonthView: direction must be "ltr" or "rtl".');
    }
    next.direction = input.direction;
  }
  if (input.headerToolbar !== undefined) {
    next.headerToolbar =
      input.headerToolbar === false ? false : String(input.headerToolbar);
  }
  if (input.validRange !== undefined) {
    const range = input.validRange;
    next.validRange = {
      start:
        range === null || range.start === undefined ? null : toDate(range.start),
      end: range === null || range.end === undefined ? null : toDate(range.end),
    };
  }
  if (input.weekNumbers !== undefined) next.weekNumbers = Boolean(input.weekNumbers);
  if (input.weekNumberRule !== undefined) {
    if (!RULES.includes(input.weekNumberRule)) {
      throw new RangeError(
        'WarMonthView: weekNumberRule must be "iso", "locale" or "custom".',
      );
    }
    next.weekNumberRule = input.weekNumberRule;
  }
  if (input.weekNumberCalculation !== undefined) {
    next.weekNumberCalculation = input.weekNumberCalculation;
  }
  if (input.weekNumberFormat !== undefined) {
    next.weekNumberFormat = String(input.weekNumberFormat);
  }
  if (input.weekLabel !== undefined) next.weekLabel = String(input.weekLabel);
  if (input.weekNumberAction !== undefined) {
    if (!ACTIONS.includes(input.weekNumberAction)) {
      throw new RangeError(
        'WarMonthView: weekNumberAction must be "none", "select" or "navigate".',
      );
    }
    next.weekNumberAction = input.weekNumberAction;
  }
  if (input.weekNumberContent !== undefined) {
    next.weekNumberContent = input.weekNumberContent;
  }
  return next;
}

export class WarMonthView {
  /** Enables development-mode warnings. */
  static development = false;
  static readonly rootClassName = 'war-month-view';
  static readonly defaults: ResolvedWarMonthViewOptions = Object.freeze({
    firstDay: 0,
    locale: 'en',
    direction: 'ltr',
    headerToolbar: 'prev today next title',
    validRange: Object.freeze({ start: null, end: null }),
    weekNumbers: false,
    weekNumberRule: 'iso',
    weekNumberCalculation: null,
    weekNumberFormat: '',
    weekLabel: 'Week',
    weekNumberAction: 'none',
    weekNumberContent: null,
  } as const);

  readonly el: HTMLElement;

  private resolved: ResolvedWarMonthViewOptions;
  private month: Date;
  private root: HTMLElement | undefined;
  private toolbar: HTMLElement | undefined;
  private titleEl: HTMLElement | undefined;
  private scroller: HTMLElement | undefined;
  private table: HTMLTableElement | undefined;
  private readonly buttons: Record<
    'prev' | 'next' | 'today',
    HTMLButtonElement | undefined
  > = { prev: undefined, next: undefined, today: undefined };
  private pending: Date | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private selection: { start: Date; end: Date } | undefined;
  private readonly warned = new Set<string>();
  private readonly views = new Map<'week', WeekViewHandler>();
  private readonly listeners: {
    [K in keyof WarMonthViewEventMap]: Set<
      (detail: WarMonthViewEventMap[K]) => void
    >;
  } = { datesSet: new Set(), weekNumberClick: new Set(), select: new Set() };

  constructor(el: HTMLElement, options: WarMonthViewOptions = {}) {
    if (!el || typeof el !== 'object' || el.nodeType !== 1) {
      throw new TypeError('WarMonthView: a target element is required.');
    }
    const { date, ...rest } = options;
    this.el = el;
    this.resolved = resolveOptions(WarMonthView.defaults, rest);
    this.month = this.clampMonth(
      startOfMonth(date === undefined ? new Date() : toDate(date)),
    );
  }

  /** The currently resolved options. */
  get defaults(): ResolvedWarMonthViewOptions {
    return Object.freeze({ ...this.resolved });
  }

  get mounted(): boolean {
    return this.root !== undefined;
  }

  /** First day of the shown month (a copy). */
  getDate(): Date {
    return new Date(this.month.getTime());
  }

  getSelection(): SelectDetail | undefined {
    return this.selection
      ? { start: new Date(this.selection.start), end: new Date(this.selection.end) }
      : undefined;
  }

  mount(): void {
    if (this.root) {
      this.warn('mounted', 'mount() was called on an instance that is already mounted; ignoring.');
      return;
    }
    const root = this.el.ownerDocument.createElement('div');
    root.className = WarMonthView.rootClassName;
    this.root = root;
    this.el.append(root);
    this.buildToolbar();
    this.update();
    this.emit('datesSet', this.datesSetDetail());
  }

  unmount(): void {
    this.cancelPending();
    this.root?.remove();
    this.root = undefined;
    this.toolbar = undefined;
    this.titleEl = undefined;
    this.scroller = undefined;
    this.table = undefined;
    this.buttons.prev = undefined;
    this.buttons.next = undefined;
    this.buttons.today = undefined;
  }

  /** Merges options and re-renders. The shown month is kept (clamped to validRange). */
  setOptions(options: Omit<WarMonthViewOptions, 'date'>): void {
    const toolbarBefore = this.resolved.headerToolbar;
    this.resolved = resolveOptions(this.resolved, options);
    if (!this.root) {
      this.month = this.clampMonth(this.month);
      return;
    }
    if (this.resolved.headerToolbar !== toolbarBefore) this.buildToolbar();
    if (!this.navigate(this.clampMonth(this.month))) this.update();
  }

  // ---- navigation (CALE-A02-F07) ----------------------------------------------------------

  prev(): boolean {
    return this.incrementDate(-1);
  }

  next(): boolean {
    return this.incrementDate(1);
  }

  today(): boolean {
    return this.navigate(startOfMonth(new Date()));
  }

  /** Shows the month that contains the date (Date, ISO string or timestamp). */
  gotoDate(date: DateInput): boolean {
    return this.navigate(startOfMonth(toDate(date)));
  }

  /** Moves by whole calendar months; a plain number counts months. */
  incrementDate(amount: number | { years?: number; months?: number }): boolean {
    const months =
      typeof amount === 'number'
        ? amount
        : (amount.years ?? 0) * 12 + (amount.months ?? 0);
    if (!Number.isInteger(months)) {
      throw new RangeError('WarMonthView: incrementDate needs whole months or years.');
    }
    return this.navigate(addMonths(this.month, months));
  }

  /** Applies coalesced toolbar clicks immediately. */
  flush(): void {
    const target = this.pending;
    this.cancelPending();
    if (target) this.navigate(target);
  }

  // ---- views and events --------------------------------------------------------------------

  /** Registers the week view used by `weekNumberAction: 'navigate'`. */
  registerView(name: 'week', handler: WeekViewHandler): () => void {
    this.views.set(name, handler);
    return () => {
      if (this.views.get(name) === handler) this.views.delete(name);
    };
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
    const set = this.listeners[type] as Set<
      (detail: WarMonthViewEventMap[K]) => void
    >;
    for (const listener of [...set]) {
      try {
        listener(detail);
      } catch (error) {
        console.error(error);
      }
    }
  }

  private warn(key: string, message: string): void {
    if (!WarMonthView.development || this.warned.has(key)) return;
    this.warned.add(key);
    console.warn(`WarMonthView: ${message}`);
  }

  // ---- navigation internals ---------------------------------------------------------------

  private allowed(month: Date): boolean {
    const { start, end } = this.resolved.validRange;
    if (start && addMonths(month, 1).getTime() <= start.getTime()) return false;
    if (end && month.getTime() >= end.getTime()) return false;
    return true;
  }

  private clampMonth(month: Date): Date {
    const { start, end } = this.resolved.validRange;
    if (start && addMonths(month, 1).getTime() <= start.getTime()) {
      return startOfMonth(start);
    }
    if (end && month.getTime() >= end.getTime()) {
      return startOfMonth(new Date(end.getTime() - 1));
    }
    return month;
  }

  private navigate(target: Date): boolean {
    this.cancelPending();
    const month = startOfMonth(target);
    if (month.getTime() === this.month.getTime()) return false;
    if (!this.allowed(month)) {
      this.warn('valid-range', 'navigation was blocked by validRange.');
      return false;
    }
    this.month = month;
    if (this.root) {
      this.update();
      this.emit('datesSet', this.datesSetDetail());
    }
    return true;
  }

  private cancelPending(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.pending = undefined;
  }

  private queue(target: Date): void {
    if (!this.allowed(target)) return;
    this.pending = target;
    if (this.timer === undefined) {
      this.timer = setTimeout(() => this.flush(), 0);
    }
  }

  private onToolbarClick(kind: 'prev' | 'next' | 'today'): void {
    const base = this.pending ?? this.month;
    if (kind === 'prev') this.queue(addMonths(base, -1));
    else if (kind === 'next') this.queue(addMonths(base, 1));
    else this.queue(startOfMonth(new Date()));
  }

  private title(): string {
    return new Intl.DateTimeFormat(this.resolved.locale, {
      month: 'long',
      year: 'numeric',
    }).format(this.month);
  }

  private datesSetDetail(): DatesSetDetail {
    const start = monthGridStart(this.month, this.resolved.firstDay);
    const rows = weeksInMonth(this.month, this.resolved.firstDay);
    return {
      start,
      end: addDays(start, rows * 7),
      monthStart: new Date(this.month.getTime()),
      monthEnd: addMonths(this.month, 1),
      title: this.title(),
    };
  }

  // ---- rendering ---------------------------------------------------------------------------

  private toolbarTokens(): ToolbarToken[] {
    const spec = this.resolved.headerToolbar;
    if (spec === false) return [];
    const tokens: ToolbarToken[] = [];
    for (const word of spec.split(/[\s,]+/).filter(Boolean)) {
      const token = TOOLBAR_TOKENS.find((candidate) => candidate === word);
      if (!token) this.warn(`token:${word}`, `unknown headerToolbar token "${word}".`);
      else if (!tokens.includes(token)) tokens.push(token);
    }
    return tokens;
  }

  private buildToolbar(): void {
    const root = this.root;
    if (!root) return;
    this.toolbar?.remove();
    this.toolbar = undefined;
    this.titleEl = undefined;
    this.buttons.prev = undefined;
    this.buttons.next = undefined;
    this.buttons.today = undefined;
    const tokens = this.toolbarTokens();
    if (tokens.length === 0) return;
    const doc = root.ownerDocument;
    const toolbar = doc.createElement('div');
    toolbar.className = 'war-month-view__toolbar';
    toolbar.setAttribute('role', 'toolbar');
    toolbar.setAttribute('aria-label', 'Month navigation');
    toolbar.style.cssText = 'display:flex;align-items:center;gap:0.5rem';
    for (const token of tokens) {
      if (token === 'title') {
        const title = doc.createElement('div');
        title.className = 'war-month-view__title';
        title.setAttribute('aria-live', 'polite');
        title.setAttribute('aria-atomic', 'true');
        this.titleEl = title;
        toolbar.append(title);
      } else {
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = `war-month-view__${token}`;
        button.setAttribute('aria-label', BUTTONS[token].label);
        button.textContent = BUTTONS[token].text;
        button.addEventListener('click', () => this.onToolbarClick(token));
        this.buttons[token] = button;
        toolbar.append(button);
      }
    }
    this.toolbar = toolbar;
    root.prepend(toolbar);
  }

  private update(): void {
    const root = this.root;
    if (!root) return;
    root.setAttribute('dir', this.resolved.direction);
    const title = this.title();
    if (this.titleEl && this.titleEl.textContent !== title) {
      this.titleEl.textContent = title;
    }
    const { prev, next, today } = this.buttons;
    if (prev) prev.disabled = !this.allowed(addMonths(this.month, -1));
    if (next) next.disabled = !this.allowed(addMonths(this.month, 1));
    if (today) {
      const now = new Date();
      today.disabled =
        isSameMonth(this.month, now) || !this.allowed(startOfMonth(now));
    }
    this.renderGrid(title);
  }

  private weekNumberOf(rowStart: Date): number | string {
    const o = this.resolved;
    return weekNumberForRow(rowStart, {
      rule: o.weekNumberRule,
      firstDay: o.firstDay,
      locale: o.locale,
      calculation: o.weekNumberCalculation,
    });
  }

  private renderGrid(title: string): void {
    const root = this.root;
    if (!root) return;
    const doc = root.ownerDocument;
    const o = this.resolved;
    if (o.weekNumbers && o.weekNumberRule === 'custom' && !o.weekNumberCalculation) {
      this.warn(
        'custom-rule',
        'weekNumberRule "custom" needs weekNumberCalculation; using the ISO rule.',
      );
    }
    if (o.weekNumbers && o.weekNumberRule === 'iso' && o.firstDay !== 1) {
      this.warn(
        'iso-first-day',
        'the ISO rule assumes weeks start on Monday (firstDay 1); the row\'s Thursday is used.',
      );
    }

    let scroller = this.scroller;
    if (!scroller) {
      scroller = doc.createElement('div');
      scroller.className = 'war-month-view__body';
      scroller.style.cssText = 'overflow-x:auto';
      root.append(scroller);
      this.scroller = scroller;
    }

    const table = doc.createElement('table');
    table.className = 'war-month-view__grid';
    table.setAttribute('dir', o.direction);
    table.setAttribute('aria-label', title);
    table.style.cssText = `inline-size:100%;table-layout:fixed;border-collapse:collapse;min-inline-size:${
      o.weekNumbers ? `calc(${WEEK_COLUMN} + 7 * ${DAY_MIN})` : `calc(7 * ${DAY_MIN})`
    }`;

    if (o.weekNumbers) {
      const colgroup = doc.createElement('colgroup');
      const weekCol = doc.createElement('col');
      weekCol.style.inlineSize = WEEK_COLUMN;
      colgroup.append(weekCol);
      for (let i = 0; i < 7; i++) colgroup.append(doc.createElement('col'));
      table.append(colgroup);
    }

    const head = doc.createElement('thead');
    const headRow = doc.createElement('tr');
    if (o.weekNumbers) {
      const corner = doc.createElement('th');
      corner.setAttribute('scope', 'col');
      corner.className = 'war-month-view__week-header';
      const hidden = doc.createElement('span');
      hidden.style.cssText = VISUALLY_HIDDEN;
      hidden.textContent = o.weekLabel;
      corner.append(hidden);
      headRow.append(corner);
    }
    const weekday = new Intl.DateTimeFormat(o.locale, { weekday: 'short' });
    for (let i = 0; i < 7; i++) {
      const th = doc.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = weekday.format(new Date(2024, 0, 7 + ((o.firstDay + i) % 7)));
      headRow.append(th);
    }
    head.append(headRow);

    const body = doc.createElement('tbody');
    const gridStart = monthGridStart(this.month, o.firstDay);
    const rows = weeksInMonth(this.month, o.firstDay);
    const todayIso = formatIsoDate(new Date());
    for (let r = 0; r < rows; r++) {
      const rowStart = addDays(gridStart, r * 7);
      const tr = doc.createElement('tr');
      if (o.weekNumbers) tr.append(this.weekCell(doc, rowStart));
      for (let c = 0; c < 7; c++) {
        const day = addDays(rowStart, c);
        const iso = formatIsoDate(day);
        const td = doc.createElement('td');
        td.className = 'war-month-view__day';
        td.dataset.date = iso;
        td.style.minInlineSize = DAY_MIN;
        td.textContent = String(day.getDate());
        if (day.getMonth() !== this.month.getMonth()) {
          td.classList.add('war-month-view__day--outside');
        }
        if (iso === todayIso) td.setAttribute('aria-current', 'date');
        tr.append(td);
      }
      body.append(tr);
    }

    table.append(head, body);
    scroller.replaceChildren(table);
    this.table = table;
    this.applySelection();
  }

  private weekCell(doc: Document, rowStart: Date): HTMLTableCellElement {
    const o = this.resolved;
    const number = this.weekNumberOf(rowStart);
    const label = `${o.weekLabel} ${number}`;
    const end = addDays(rowStart, 7);
    const action = o.weekNumberAction;

    const th = doc.createElement('th');
    th.className = 'war-month-view__week-number';
    th.setAttribute('scope', 'row');
    th.setAttribute('role', 'rowheader');
    th.setAttribute('aria-label', label);

    const custom = o.weekNumberRule === 'custom' && o.weekNumberCalculation;
    let content: string | Node = custom
      ? String(number)
      : `${o.weekNumberFormat}${number}`;
    if (o.weekNumberContent) {
      try {
        const replacement = o.weekNumberContent({
          weekNumber: number,
          label,
          start: new Date(rowStart.getTime()),
          end: new Date(end.getTime()),
          action,
        });
        if (replacement !== undefined) content = replacement ?? '';
      } catch (error) {
        console.error(error);
      }
    }

    if (action === 'none') {
      th.append(content);
    } else {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'war-month-view__week-button';
      button.setAttribute(
        'aria-label',
        `${action === 'select' ? 'Select' : 'Show'} ${label}`,
      );
      button.append(content);
      button.addEventListener('click', () => this.activate(rowStart, end, number));
      th.append(button);
    }
    return th;
  }

  // ---- interactive week numbers (CALE-A02-F09) --------------------------------------------

  private activate(start: Date, end: Date, weekNumber: number | string): void {
    this.emit('weekNumberClick', {
      start: new Date(start.getTime()),
      end: new Date(end.getTime()),
      weekNumber,
    });
    const action = this.resolved.weekNumberAction;
    if (action === 'select') {
      this.selection = { start: new Date(start.getTime()), end: new Date(end.getTime()) };
      this.applySelection();
      this.emit('select', {
        start: new Date(start.getTime()),
        end: new Date(end.getTime()),
      });
    } else if (action === 'navigate') {
      const handler = this.views.get('week');
      if (!handler) {
        this.warn(
          'no-week-view',
          'weekNumberAction "navigate" needs a registered week view (registerView); ignoring the click.',
        );
        return;
      }
      try {
        handler({
          start: new Date(start.getTime()),
          end: new Date(end.getTime()),
          weekNumber,
        });
      } catch (error) {
        console.error(error);
      }
    }
  }

  private applySelection(): void {
    const table = this.table;
    if (!table) return;
    const from = this.selection ? formatIsoDate(this.selection.start) : undefined;
    const to = this.selection ? formatIsoDate(this.selection.end) : undefined;
    for (const cell of table.querySelectorAll<HTMLElement>('td[data-date]')) {
      const iso = cell.dataset.date ?? '';
      const on = from !== undefined && to !== undefined && iso >= from && iso < to;
      cell.toggleAttribute('data-selected', on);
      cell.classList.toggle('war-month-view__day--selected', on);
      cell.style.backgroundColor = on ? 'Highlight' : '';
      cell.style.color = on ? 'HighlightText' : '';
    }
  }
}