/** Headless calendar, grid, field and time-panel primitives (no markup, no DOM). */

const DAY = 86_400_000;
const toWall = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);
const toIso = (wall: number): string =>
  new Date(wall).toISOString().slice(0, 10);
const addDays = (iso: string, n: number): string =>
  toIso(toWall(iso) + n * DAY);
const monthOf = (iso: string): string => iso.slice(0, 7);
const addMonths = (month: string, n: number): string => {
  const [y, m] = month.split('-').map(Number) as [number, number];
  const idx = y * 12 + (m - 1) + n;
  return `${Math.floor(idx / 12)}-${String((idx % 12) + 1).padStart(2, '0')}`;
};

const shiftMonth = (iso: string, n: number): string => {
  const month = addMonths(monthOf(iso), n);
  const [y, m] = month.split('-').map(Number) as [number, number];
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${month}-${String(Math.min(Number(iso.slice(8)), last)).padStart(2, '0')}`;
};

export interface CalendarOptions {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  minDate?: string;
  maxDate?: string;
  isDateDisabled?: (iso: string) => boolean;
  weekStart?: 0 | 1 | 6;
  today?: string;
  view?: 'month' | 'week';
}
export interface CalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
  selected: boolean;
  disabled: boolean;
  today: boolean;
}

/** useCalendar: state (weeks, visible month, value) and actions, no markup. */
export function createCalendar(options: CalendarOptions = {}) {
  let internal = options.defaultValue ?? null;
  const today = options.today ?? toIso(Date.now());
  const weekStart = options.weekStart ?? 1;
  let focus = options.value ?? internal ?? today;
  const current = (): string | null =>
    options.value !== undefined ? options.value : internal;
  const disabled = (iso: string): boolean =>
    (options.minDate !== undefined && iso < options.minDate) ||
    (options.maxDate !== undefined && iso > options.maxDate) ||
    !!options.isDateDisabled?.(iso);
  const cell = (iso: string): CalendarCell => ({
    iso,
    day: Number(iso.slice(8)),
    inMonth: monthOf(iso) === monthOf(focus),
    selected: iso === current(),
    disabled: disabled(iso),
    today: iso === today,
  });
  const weeks = (): CalendarCell[][] => {
    if (options.view === 'week') {
      const dow = new Date(toWall(focus)).getUTCDay();
      const start = addDays(focus, -((dow - weekStart + 7) % 7));
      return [Array.from({ length: 7 }, (_, i) => cell(addDays(start, i)))];
    }
    const first = `${monthOf(focus)}-01`;
    const dow = new Date(toWall(first)).getUTCDay();
    const start = addDays(first, -((dow - weekStart + 7) % 7));
    const rows: CalendarCell[][] = [];
    for (let w = 0; w < 6; w++) {
      const row = Array.from({ length: 7 }, (_, i) =>
        cell(addDays(start, w * 7 + i)),
      );
      if (w > 0 && !row[0]!.inMonth) break;
      rows.push(row);
    }
    return rows;
  };
  const moveFocus = (iso: string) => {
    focus = iso;
  };
  return {
    get state() {
      return {
        weeks: weeks(),
        visibleMonth: monthOf(focus),
        focused: focus,
        value: current(),
      };
    },
    actions: {
      select(iso: string): boolean {
        if (disabled(iso)) return false;
        if (options.value === undefined) internal = iso;
        focus = iso;
        options.onValueChange?.(iso);
        return true;
      },
      next: () => moveFocus(shiftMonth(focus, 1)),
      prev: () => moveFocus(shiftMonth(focus, -1)),
      nextWeek: () => moveFocus(addDays(focus, 7)),
      prevWeek: () => moveFocus(addDays(focus, -7)),
      focus: moveFocus,
    },
  };
}

export type Calendar = ReturnType<typeof createCalendar>;

/** useCalendarGrid: prop getters applying roving focus, keyboard map and ARIA. */
export function createCalendarGrid(calendar: Calendar, label: string) {
  const keys: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
  };
  return {
    getGridProps: () => ({
      role: 'grid',
      'aria-labelledby': 'heading',
      'aria-label': label,
    }),
    getRowProps: () => ({ role: 'row' }),
    getHeadingProps: () => ({ id: 'heading', 'aria-live': 'polite' as const }),
    getPrevButtonProps: () => ({
      type: 'button',
      'aria-label': 'Previous month',
      onClick: calendar.actions.prev,
    }),
    getNextButtonProps: () => ({
      type: 'button',
      'aria-label': 'Next month',
      onClick: calendar.actions.next,
    }),
    getCellProps: (c: CalendarCell) => ({
      role: 'gridcell',
      'data-day': c.iso,
      'aria-selected': c.selected,
      'aria-disabled': c.disabled || undefined,
      tabIndex: c.iso === calendar.state.focused ? 0 : -1,
    }),
    onKeyDown(key: string): boolean {
      const f = calendar.state.focused;
      if (key in keys) calendar.actions.focus(addDays(f, keys[key]!));
      else if (key === 'PageDown') calendar.actions.next();
      else if (key === 'PageUp') calendar.actions.prev();
      else if (key === 'Enter' || key === ' ') calendar.actions.select(f);
      else return false;
      return true;
    },
  };
}

export type SegmentKind =
  'day' | 'month' | 'year' | 'hour' | 'minute' | 'second' | 'dayPeriod';
export interface Segment {
  kind: SegmentKind;
  value: number | null;
  min: number;
  max: number;
}
const RANGES: Record<SegmentKind, [number, number]> = {
  day: [1, 31],
  month: [1, 12],
  year: [1, 9999],
  hour: [0, 23],
  minute: [0, 59],
  second: [0, 59],
  dayPeriod: [0, 1],
};

/** Segment order that follows the locale (month-first for en-US, year-first for ISO-like locales). */
export function dateSegmentOrder(locale: string): SegmentKind[] {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .formatToParts(new Date(Date.UTC(2024, 10, 22)))
    .map((p) => p.type)
    .filter(
      (t): t is 'day' | 'month' | 'year' =>
        t === 'day' || t === 'month' || t === 'year',
    );
}

/** useDateField / useTimeField: segment state, typing, stepping and validity. */
export function createSegmentField(
  kinds: SegmentKind[],
  initial: Partial<Record<SegmentKind, number>> = {},
) {
  const segments: Segment[] = kinds.map((kind) => ({
    kind,
    value: initial[kind] ?? null,
    min: RANGES[kind][0],
    max: RANGES[kind][1],
  }));
  const find = (kind: SegmentKind) => segments.find((s) => s.kind === kind)!;
  return {
    segments,
    setSegment(kind: SegmentKind, value: number | null): boolean {
      const s = find(kind);
      if (value !== null && (value < s.min || value > s.max)) return false;
      s.value = value;
      return true;
    },
    step(kind: SegmentKind, delta: number): void {
      const s = find(kind);
      const span = s.max - s.min + 1;
      const from = s.value ?? (delta > 0 ? s.min - 1 : s.max + 1);
      s.value = ((((from - s.min + delta) % span) + span) % span) + s.min;
    },
    get complete(): boolean {
      return segments.every((s) => s.value !== null);
    },
    get validationState(): 'incomplete' | 'invalid' | 'valid' {
      if (!this.complete) return 'incomplete';
      const y = find('year').value,
        m = find('month').value,
        d = find('day').value;
      if (
        y !== null &&
        m !== null &&
        d !== null &&
        d > new Date(Date.UTC(y, m, 0)).getUTCDate()
      )
        return 'invalid';
      return 'valid';
    },
    getSegmentProps: (kind: SegmentKind) => {
      const s = find(kind);
      return {
        role: 'spinbutton',
        'aria-valuemin': s.min,
        'aria-valuemax': s.max,
        'aria-valuenow': s.value ?? undefined,
        tabIndex: 0,
      };
    },
    getFieldProps: () => ({ role: 'group' }),
  };
}

export interface TimePanelOptions {
  hourCycle?: 12 | 24;
  minuteStep?: number;
  secondStep?: number;
  showSeconds?: boolean;
  minTime?: string;
  maxTime?: string;
}
/** useTimePanel: column option lists, disabled states and listbox prop getters. */
export function createTimePanel(options: TimePanelOptions = {}) {
  const cycle = options.hourCycle ?? 24;
  const range = (n: number, step: number) =>
    Array.from({ length: Math.ceil(n / step) }, (_, i) => i * step);
  const columns: Array<{
    kind: 'hour' | 'minute' | 'second' | 'dayPeriod';
    options: Array<number | string>;
  }> = [
    {
      kind: 'hour',
      options:
        cycle === 12
          ? Array.from({ length: 12 }, (_, i) => (i === 0 ? 12 : i))
          : range(24, 1),
    },
    { kind: 'minute', options: range(60, options.minuteStep ?? 1) },
  ];
  if (options.showSeconds)
    columns.push({
      kind: 'second',
      options: range(60, options.secondStep ?? 1),
    });
  if (cycle === 12) columns.push({ kind: 'dayPeriod', options: ['AM', 'PM'] });
  const isTimeDisabled = (time: string): boolean =>
    (options.minTime !== undefined && time < options.minTime) ||
    (options.maxTime !== undefined && time > options.maxTime);
  return {
    columns,
    isTimeDisabled,
    getColumnProps: (kind: string) => ({ role: 'listbox', 'aria-label': kind }),
    getOptionProps: (
      kind: string,
      value: number | string,
      selected: boolean,
    ) => ({
      role: 'option',
      'aria-selected': selected,
      'data-kind': kind,
      'data-value': String(value),
    }),
  };
}

/** Native form integration: hidden-input entries for single, range and required parts. */
export function formEntries(
  name: string,
  value: string | { start: string | null; end: string | null } | null,
  options: { required?: boolean; rangeNames?: [string, string] } = {},
): { entries: Array<[string, string]>; valid: boolean } {
  const entries: Array<[string, string]> = [];
  if (value && typeof value === 'object') {
    const [a, b] = options.rangeNames ?? [`${name}-start`, `${name}-end`];
    if (value.start) entries.push([a, value.start]);
    if (value.end) entries.push([b, value.end]);
  } else if (value) entries.push([name, value]);
  const valid = !options.required || entries.length > 0;
  return { entries, valid };
}

/** Root context shared by any sub-part in the subtree (header, grid, time panel, presets, custom). */
export function createCalendarContext(calendar: Calendar) {
  const parts = new Map<string, unknown>();
  return {
    calendar,
    register(name: string, part: unknown): void {
      parts.set(name, part);
    },
    has: (name: string) => parts.has(name),
    get names(): string[] {
      return [...parts.keys()];
    },
  };
}

export interface CompositionPart {
  kind: 'heading' | 'grid' | 'cell' | 'prev' | 'next' | 'label';
  spreadProps?: boolean;
  tabStops?: number;
  interactiveChildren?: boolean;
  text?: string;
}
export type DevWarning = { code: string; message: string };

/** Dev-mode guards: missing heading/label, unspread prop getters, several tab stops, nested interactive cells. */
export function checkComposition(parts: CompositionPart[]): DevWarning[] {
  const out: DevWarning[] = [];
  if (!parts.some((p) => p.kind === 'heading'))
    out.push({
      code: 'missing-heading',
      message: 'Add a heading so the grid has an accessible name.',
    });
  if (!parts.some((p) => p.kind === 'label' || (p.kind === 'grid' && p.text)))
    out.push({ code: 'missing-label', message: 'Give the grid a label.' });
  for (const p of parts)
    if (p.spreadProps === false)
      out.push({
        code: 'unspread-props',
        message: `Spread the prop getter on the ${p.kind}.`,
      });
  if (parts.reduce((n, p) => n + (p.tabStops ?? 0), 0) > 1)
    out.push({
      code: 'multiple-tab-stops',
      message: 'Only one cell may have tabindex 0.',
    });
  if (parts.some((p) => p.kind === 'cell' && p.interactiveChildren))
    out.push({
      code: 'nested-interactive',
      message: 'Cells must not contain interactive content.',
    });
  return out;
}

/** Popover composition: field plus calendar sync, focus return and dialog semantics. */
export function createPopoverComposition(initial: string | null = null) {
  let open = false;
  let value = initial;
  const events: string[] = [];
  return {
    open: () => {
      open = true;
      events.push('focus calendar');
    },
    dismiss: () => {
      open = false;
      events.push('focus field');
    },
    select(iso: string) {
      value = iso;
      open = false;
      events.push('focus field');
    },
    get state() {
      return {
        open,
        value,
        events: [...events],
        dialog: { role: 'dialog', 'aria-modal': false },
      };
    },
  };
}
