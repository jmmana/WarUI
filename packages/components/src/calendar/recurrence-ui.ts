import {
  calendarEditAll,
  calendarConvertWall,
  calendarExpandRRule,
  calendarFormatRRule,
  calendarParseRRule,
  calendarOccurrenceKey,
  calendarSplitSeries,
  type CalendarSeries,
} from './rrule.js';

/** Recurring-event edit scopes, drop rules, editor model and server intents (CALE-A10-F11..F27). DOM-free. */

export type CalendarEditScope = 'this' | 'following' | 'all';

export const CALENDAR_EDIT_SCOPES: readonly CalendarEditScope[] = ['this', 'following', 'all'];

export interface CalendarRecurringEditPatch {
  title?: string;
  start?: Date;
  duration?: number;
  rrule?: string;
}

export interface CalendarBeforeRecurringEdit {
  seriesId: string;
  occurrenceKey: string;
  patch: CalendarRecurringEditPatch;
  /** The scopes the prompt would offer. */
  scopes: readonly CalendarEditScope[];
  /** A listener sets this to skip the prompt. */
  scope?: CalendarEditScope;
  cancel: boolean;
}

/** Scopes a prompt may list: `allowed` filtered to the known ones; none for a non-recurring event. */
export function calendarEditScopes(allowed: readonly CalendarEditScope[] | null | undefined, recurring: boolean): CalendarEditScope[] {
  if (!recurring) return [];
  const list = (allowed ?? CALENDAR_EDIT_SCOPES).filter((s, i, a) => CALENDAR_EDIT_SCOPES.includes(s) && a.indexOf(s) === i);
  return list.length ? list : ['this'];
}

export interface CalendarScopedEditResult {
  /** Series to store: the edited one, plus the new one for `following`. */
  series: CalendarSeries[];
  scope: CalendarEditScope;
  occurrenceKey: string;
  /** What changed, for the `recurringEdit` event and server intents. */
  diff: CalendarRecurringEditPatch;
}

/**
 * Applies an edit to a recurring series with the chosen scope. `null` means the prompt was
 * cancelled (or the scope is not allowed) and nothing changes.
 */
export function calendarApplyScopedEdit(
  series: CalendarSeries,
  originalStart: Date,
  scope: CalendarEditScope | null,
  patch: CalendarRecurringEditPatch,
  allowed?: readonly CalendarEditScope[] | null,
): CalendarScopedEditResult | null {
  if (scope === null || !calendarEditScopes(allowed, true).includes(scope)) return null;
  const key = calendarOccurrenceKey(series.id, originalStart);
  const result = (list: CalendarSeries[]): CalendarScopedEditResult => ({ series: list, scope, occurrenceKey: key, diff: patch });
  if (scope === 'this') {
    const overrides = { ...(series.overrides ?? {}) };
    const o: NonNullable<CalendarSeries['overrides']>[number] = { ...(overrides[originalStart.getTime()] ?? {}) };
    if (patch.title !== undefined) o.title = patch.title;
    if (patch.start !== undefined) o.start = patch.start;
    if (patch.duration !== undefined) o.duration = patch.duration;
    overrides[originalStart.getTime()] = o;
    return result([{ ...series, overrides }]);
  }
  if (scope === 'all') {
    const all: Partial<Pick<CalendarSeries, 'title' | 'duration' | 'rrule'>> = {};
    if (patch.title !== undefined) all.title = patch.title;
    if (patch.duration !== undefined) all.duration = patch.duration;
    if (patch.rrule !== undefined) all.rrule = patch.rrule;
    const edited = calendarEditAll(series, all);
    if (patch.start !== undefined) {
      const shift = patch.start.getTime() - originalStart.getTime();
      return result([{ ...edited, start: new Date(series.start.getTime() + shift) }]);
    }
    return result([edited]);
  }
  const { original, following } = calendarSplitSeries(series, originalStart, {
    ...(patch.title !== undefined ? { title: patch.title } : {}),
    ...(patch.duration !== undefined ? { duration: patch.duration } : {}),
    ...(patch.rrule !== undefined ? { rrule: patch.rrule } : {}),
    ...(patch.start !== undefined ? { start: patch.start } : {}),
  });
  return result([original, following]);
}

const SCOPE_LABEL: Readonly<Record<CalendarEditScope, string>> = {
  this: 'This event',
  following: 'This and following events',
  all: 'All events',
};

/** The edit-scope dialog: one button per allowed scope plus Cancel (Escape cancels too). */
export function buildCalendarScopePrompt(
  doc: Document,
  scopes: readonly CalendarEditScope[],
  handlers: { onChoose: (scope: CalendarEditScope) => void; onCancel: () => void },
  labels: Partial<Record<CalendarEditScope | 'cancel' | 'title', string>> = {},
): HTMLElement {
  const root = doc.createElement('div');
  root.className = 'war-calendar__scope-prompt';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', labels.title ?? 'Edit recurring event');
  for (const scope of scopes) {
    const b = doc.createElement('button');
    b.type = 'button';
    b.dataset.scope = scope;
    b.textContent = labels[scope] ?? SCOPE_LABEL[scope];
    b.addEventListener('click', () => handlers.onChoose(scope));
    root.append(b);
  }
  const cancel = doc.createElement('button');
  cancel.type = 'button';
  cancel.dataset.action = 'cancel';
  cancel.textContent = labels.cancel ?? 'Cancel';
  cancel.addEventListener('click', handlers.onCancel);
  root.append(cancel);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      handlers.onCancel();
    }
  });
  return root;
}

/**
 * Runs the `beforeRecurringEdit` flow: a listener may cancel or preset the scope; otherwise the
 * caller shows the prompt. Returns `'prompt'` when the user must choose.
 */
export function calendarResolveEditScope(
  before: CalendarBeforeRecurringEdit,
  allowed?: readonly CalendarEditScope[] | null,
): CalendarEditScope | 'cancel' | 'prompt' {
  if (before.cancel) return 'cancel';
  const scopes = calendarEditScopes(allowed, true);
  if (before.scope) return scopes.includes(before.scope) ? before.scope : 'cancel';
  return scopes.length === 1 ? (scopes[0] as CalendarEditScope) : 'prompt';
}

export interface CalendarDropScopes {
  scopes: CalendarEditScope[];
  /** Why `all` is unavailable. */
  reason?: string;
  /** The rule with weekdays or month days moved by the drop, when `all` is allowed. */
  shiftedRrule?: string;
}

/**
 * Scopes offered when an occurrence is dropped `deltaDays` away. `all` needs the rule to move with
 * it: BYDAY weekdays rotate, BYMONTHDAY numbers shift, nth-weekday and yearly rules cannot.
 */
export function calendarDropScopes(
  series: CalendarSeries,
  deltaDays: number,
  options: { allowed?: readonly CalendarEditScope[] | null; recurring?: boolean } = {},
): CalendarDropScopes {
  if (options.recurring === false) return { scopes: [], reason: 'Recurring events cannot be dragged.' };
  const base = calendarEditScopes(options.allowed, true);
  const { rule } = calendarParseRRule(series.rrule);
  const without = (reason: string): CalendarDropScopes => ({ scopes: base.filter((s) => s !== 'all'), reason });
  if (!rule) return without('The rule cannot be read.');
  if (deltaDays === 0 || (!rule.byDay && !rule.byMonthDay && !rule.byMonth && !rule.byYearDay && !rule.byWeekNo)) {
    return { scopes: base, shiftedRrule: series.rrule };
  }
  if (rule.byDay?.some((b) => b.nth !== undefined) || rule.byYearDay || rule.byWeekNo || rule.byMonth || rule.bySetPos) {
    return without('The rule depends on a position that a drop cannot shift.');
  }
  const shifted = { ...rule };
  if (rule.byDay) shifted.byDay = rule.byDay.map((b) => ({ day: (((b.day + deltaDays) % 7) + 7) % 7 }));
  if (rule.byMonthDay) {
    const days = rule.byMonthDay.map((d) => d + deltaDays);
    if (days.some((d) => d < 1 || d > 28)) return without('The shifted day does not exist in every month.');
    shifted.byMonthDay = days;
  }
  return { scopes: base, shiftedRrule: calendarFormatRRule(shifted) };
}

export interface CalendarRecurrenceForm {
  freq: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  interval: number;
  /** Weekly: weekdays, 0 = Sunday. */
  weekdays: number[];
  /** Monthly: the day of the month, or the nth weekday of the month (`nth`, -1 is last). */
  monthlyMode: 'day' | 'nth';
  nth: number;
  nthDay: number;
  endMode: 'never' | 'count' | 'until';
  count: number;
  until: Date | null;
  wkst: number;
}

export function calendarDefaultRecurrenceForm(start: Date): CalendarRecurrenceForm {
  return { freq: 'WEEKLY', interval: 1, weekdays: [start.getDay()], monthlyMode: 'day', nth: 1, nthDay: start.getDay(), endMode: 'never', count: 10, until: null, wkst: 1 };
}

/** Field errors of a form; an empty list means `calendarFormToRrule` yields a valid rule. */
export function calendarValidateRecurrenceForm(form: CalendarRecurrenceForm): { field: string; message: string }[] {
  const errors: { field: string; message: string }[] = [];
  if (!Number.isInteger(form.interval) || form.interval < 1) errors.push({ field: 'interval', message: 'The interval must be 1 or more.' });
  if (form.freq === 'WEEKLY' && form.weekdays.length === 0) errors.push({ field: 'weekdays', message: 'Pick at least one weekday.' });
  if (form.endMode === 'count' && (!Number.isInteger(form.count) || form.count < 1)) errors.push({ field: 'count', message: 'The count must be 1 or more.' });
  if (form.endMode === 'until' && !form.until) errors.push({ field: 'until', message: 'Pick an end date.' });
  if (form.freq === 'MONTHLY' && form.monthlyMode === 'nth' && (form.nth === 0 || form.nth < -1 || form.nth > 5)) errors.push({ field: 'nth', message: 'Pick first to fifth or last.' });
  return errors;
}

/** The RRULE of a valid form (`start` supplies the month day, month and weekday defaults). */
export function calendarFormToRrule(form: CalendarRecurrenceForm, start: Date): string {
  const rule: Parameters<typeof calendarFormatRRule>[0] = { freq: form.freq, interval: Math.max(1, Math.trunc(form.interval) || 1), wkst: form.wkst, skip: 'omit' };
  if (form.freq === 'WEEKLY') rule.byDay = [...new Set(form.weekdays)].sort((a, b) => a - b).map((day) => ({ day }));
  if (form.freq === 'MONTHLY') {
    if (form.monthlyMode === 'nth') rule.byDay = [{ day: form.nthDay, nth: form.nth }];
    else rule.byMonthDay = [start.getDate()];
  }
  if (form.endMode === 'count') rule.count = Math.max(1, Math.trunc(form.count) || 1);
  if (form.endMode === 'until' && form.until) rule.until = form.until;
  return calendarFormatRRule(rule);
}

export interface CalendarRecurrenceFormParse {
  form: CalendarRecurrenceForm | null;
  /** The form cannot represent the rule; edit the raw text instead. */
  raw: boolean;
  notice?: string;
  errors: { message: string }[];
}

/** Loads an RRULE into the form; unsupported parts select raw mode with a notice. */
export function calendarRruleToForm(text: string, start: Date): CalendarRecurrenceFormParse {
  const parsed = calendarParseRRule(text);
  const rule = parsed.rule;
  if (!rule) return { form: null, raw: true, notice: 'The rule could not be parsed.', errors: parsed.errors };
  const form = calendarDefaultRecurrenceForm(start);
  const supported = (['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'] as const).includes(rule.freq as 'DAILY');
  const unsupported =
    !supported ||
    rule.byYearDay !== undefined ||
    rule.byWeekNo !== undefined ||
    rule.bySetPos !== undefined ||
    rule.byMonth !== undefined ||
    (rule.freq === 'DAILY' && (rule.byDay !== undefined || rule.byMonthDay !== undefined)) ||
    (rule.freq === 'WEEKLY' && (rule.byMonthDay !== undefined || rule.byDay?.some((b) => b.nth !== undefined) === true)) ||
    (rule.freq === 'MONTHLY' && (rule.byDay?.length ?? 0) + (rule.byMonthDay?.length ?? 0) > 1) ||
    (rule.freq === 'MONTHLY' && rule.byMonthDay !== undefined && rule.byMonthDay[0] !== start.getDate()) ||
    (rule.freq === 'YEARLY' && (rule.byDay !== undefined || rule.byMonthDay !== undefined));
  if (unsupported) return { form: null, raw: true, notice: 'This rule has parts the form cannot show; edit it as text.', errors: [] };
  form.freq = rule.freq as CalendarRecurrenceForm['freq'];
  form.interval = rule.interval;
  form.wkst = rule.wkst;
  form.weekdays = rule.freq === 'WEEKLY' ? (rule.byDay ?? [{ day: start.getDay() }]).map((b) => b.day) : [];
  if (rule.freq === 'MONTHLY' && rule.byDay?.[0]) {
    form.monthlyMode = 'nth';
    form.nthDay = rule.byDay[0].day;
    form.nth = rule.byDay[0].nth ?? 1;
  }
  if (rule.count !== undefined) {
    form.endMode = 'count';
    form.count = rule.count;
  } else if (rule.until) {
    form.endMode = 'until';
    form.until = rule.until;
  }
  return { form, raw: false, errors: [] };
}

/** The next `count` occurrences from `start` for the preview list. */
export function calendarRecurrencePreview(rrule: string, start: Date, count: number): Date[] {
  const { rule } = calendarParseRRule(rrule);
  if (!rule) return [];
  return calendarExpandRRule(rule, start, { from: start, to: new Date(start.getFullYear() + 200, 0, 1), limit: Math.max(0, count) });
}

const p2 = (n: number): string => String(n).padStart(2, '0');
const isoDay = (d: Date): string => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const parseIsoDay = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d);
};

/**
 * All-day series expand by date only: no time-zone conversion, and EXDATE values are dates.
 * Returns `YYYY-MM-DD` strings for the window `[from, to)`.
 */
export function calendarAllDayOccurrences(rrule: string, startDay: string, from: string, to: string, exdates: readonly string[] = [], limit = 1000): string[] {
  const { rule } = calendarParseRRule(rrule);
  if (!rule) return [];
  const skip = new Set(exdates);
  return calendarExpandRRule(rule, parseIsoDay(startDay), { from: parseIsoDay(from), to: parseIsoDay(to), limit })
    .map(isoDay)
    .filter((d) => !skip.has(d) && d < to);
}

export interface CalendarFloatingOccurrence {
  start: Date;
  /** Floating and all-day occurrences keep their wall time in every display zone. */
  isFloating: true;
}

/** Floating occurrences: the wall-clock fields are returned unchanged whatever the display zone. */
export function calendarFloatingOccurrences(series: CalendarSeries, from: Date, to: Date): CalendarFloatingOccurrence[] {
  const { rule } = calendarParseRRule(series.rrule);
  if (!rule) return [];
  return calendarExpandRRule(rule, series.start, { from, to, limit: 1000, exdates: series.exdates ?? [] }).map((start) => ({ start, isFloating: true as const }));
}

const wall = (d: Date): string => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}T${p2(d.getHours())}${p2(d.getMinutes())}${p2(d.getSeconds())}`;
const dateOnly = (d: Date): string => `${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}`;

/** iCalendar for a floating or all-day series: no TZID and no Z suffix; all-day uses VALUE=DATE. */
export function calendarFloatingToIcs(series: CalendarSeries, allDay = false): string {
  const fmt = allDay ? dateOnly : wall;
  const prop = (name: string, value: Date): string => (allDay ? `${name};VALUE=DATE:${fmt(value)}` : `${name}:${fmt(value)}`);
  const lines = ['BEGIN:VEVENT', `UID:${series.id}`, prop('DTSTART', series.start), prop('DTEND', new Date(series.start.getTime() + (allDay ? Math.max(series.duration, 86_400_000) : series.duration))), `SUMMARY:${series.title ?? ''}`, `RRULE:${series.rrule}`];
  for (const d of series.exdates ?? []) lines.push(prop('EXDATE', d));
  lines.push('END:VEVENT');
  return lines.join('\r\n');
}

export interface CalendarUntilResult {
  rrule: string;
  /** `E_UNTIL_FORM` when strict mode refuses the rule. */
  error?: 'E_UNTIL_FORM';
  warning?: string;
}

/**
 * RFC 5545: UNTIL must be UTC (ends in Z) when DTSTART has a TZID, and local for floating series.
 * Strict mode refuses a mismatch; lenient mode converts it and warns.
 */
export function calendarNormalizeUntil(rrule: string, options: { timeZone: string | null; mode: 'strict' | 'lenient' }): CalendarUntilResult {
  const m = /(^|;)UNTIL=(\d{8})(?:T(\d{6}))?(Z?)(?=;|$)/.exec(rrule);
  if (!m) return { rrule };
  const [, lead, date, time, z] = m as unknown as [string, string, string, string | undefined, string];
  const hasTz = options.timeZone !== null;
  const isUtc = z === 'Z';
  if (hasTz === isUtc || (!hasTz && !time && !isUtc)) return { rrule };
  const text = `${date}T${time ?? '000000'}`;
  const local = new Date(Number(text.slice(0, 4)), Number(text.slice(4, 6)) - 1, Number(text.slice(6, 8)), Number(text.slice(9, 11)), Number(text.slice(11, 13)), Number(text.slice(13, 15)));
  if (options.mode === 'strict') return { rrule, error: 'E_UNTIL_FORM' };
  const replace = (value: string): string => rrule.replace(m[0], `${lead}UNTIL=${value}`);
  if (hasTz) {
    const utc = calendarConvertWall(local, options.timeZone as string, 'UTC');
    const out = `${utc.getFullYear()}${p2(utc.getMonth() + 1)}${p2(utc.getDate())}T${p2(utc.getHours())}${p2(utc.getMinutes())}${p2(utc.getSeconds())}Z`;
    return { rrule: replace(out), warning: 'UNTIL was local; converted to UTC as RFC 5545 requires with a TZID.' };
  }
  return { rrule: replace(`${date}T${time ?? '000000'}`), warning: 'UNTIL was UTC on a floating series; made local.' };
}

export interface CalendarServerOccurrence {
  id: string;
  seriesId: string;
  start: Date;
  end: Date;
  title: string;
  /** The recurrence rule text, kept as metadata for the edit UX only. */
  rrule?: string;
}

export interface CalendarServerEditIntent {
  type: 'recurringEdit';
  scope: CalendarEditScope;
  seriesId: string;
  occurrenceKey: string;
  diff: CalendarRecurringEditPatch;
}

/** The intent sent to the backend: the scope, the occurrence key and the diff. */
export function calendarServerEditIntent(
  occurrence: Pick<CalendarServerOccurrence, 'seriesId' | 'start'>,
  scope: CalendarEditScope,
  diff: CalendarRecurringEditPatch,
): CalendarServerEditIntent {
  return { type: 'recurringEdit', scope, seriesId: occurrence.seriesId, occurrenceKey: calendarOccurrenceKey(occurrence.seriesId, occurrence.start), diff };
}

/**
 * Server-side expansion: occurrences come from `fetchRange` and the client never expands RRULEs for
 * display. `loading` is true while a range is being fetched; a stale response is dropped.
 */
export class CalendarServerExpansion {
  loading = false;
  occurrences: readonly CalendarServerOccurrence[] = [];
  private ticket = 0;

  constructor(
    private readonly fetchRange: (range: { from: Date; to: Date }) => Promise<readonly CalendarServerOccurrence[]>,
    private readonly onChange: () => void = () => undefined,
  ) {}

  async load(from: Date, to: Date): Promise<void> {
    const mine = ++this.ticket;
    this.loading = true;
    this.onChange();
    try {
      const rows = await this.fetchRange({ from, to });
      if (mine !== this.ticket) return;
      this.occurrences = rows;
    } finally {
      if (mine === this.ticket) {
        this.loading = false;
        this.onChange();
      }
    }
  }
}
