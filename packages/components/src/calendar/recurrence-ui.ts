import {
  calendarEditAll,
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
