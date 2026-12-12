import { calendarDeleteScope, calendarParseRRule, calendarSummarizeRRule, type CalendarSeries } from './rrule.js';
import { calendarApplyScopedEdit, calendarFormToRrule, type CalendarEditScope, type CalendarRecurrenceForm, type CalendarRecurringEditPatch, type CalendarScopedEditResult } from './recurrence-ui.js';

/** Editor behaviour: quick add, recurrence, scopes, fields, controlled state, async validation, layout (CALE-A13). */

export interface CalendarQuickAddOptions {
  placeholder?: string;
  start: Date;
  end: Date;
  onSubmit: (value: { title: string; start: Date; end: Date }) => void;
  onExpand: (value: { title: string; start: Date; end: Date }) => void;
  onCancel: () => void;
}

/** Position of a popover of `size` anchored below a rect, flipped above and clamped to the viewport. */
export function calendarAnchorPosition(
  anchor: { left: number; top: number; right: number; bottom: number },
  size: { width: number; height: number },
  viewport: { width: number; height: number },
): { left: number; top: number; placement: 'below' | 'above' } {
  const below = anchor.bottom + size.height <= viewport.height;
  const placement = below || anchor.top - size.height < 0 ? 'below' : 'above';
  const top = placement === 'below' ? Math.min(anchor.bottom, Math.max(0, viewport.height - size.height)) : anchor.top - size.height;
  const left = Math.max(0, Math.min(anchor.left, viewport.width - size.width));
  return { left, top: Math.max(0, top), placement };
}

/** Quick-add popover: title input focused on open, Enter creates, More options expands, Escape cancels. */
export function buildCalendarQuickAdd(doc: Document, options: CalendarQuickAddOptions): HTMLElement {
  const root = doc.createElement('div');
  root.className = 'war-calendar__quick-add';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Add event');
  const input = doc.createElement('input');
  input.type = 'text';
  input.className = 'war-calendar__quick-add-title';
  input.placeholder = options.placeholder ?? 'Add title';
  input.setAttribute('aria-label', 'Title');
  const more = doc.createElement('button');
  more.type = 'button';
  more.className = 'war-calendar__quick-add-more';
  more.textContent = 'More options';
  const value = () => ({ title: input.value.trim(), start: options.start, end: options.end });
  more.addEventListener('click', () => options.onExpand(value()));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && value().title !== '') {
      e.preventDefault();
      options.onSubmit(value());
    }
  });
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      options.onCancel();
    }
  });
  root.append(input, more);
  queueMicrotask(() => input.focus());
  return root;
}

/** Opens a quick-add popover in `host` that cancels on an outside pointer press; returns its close function. */
export function openCalendarQuickAdd(host: HTMLElement, options: CalendarQuickAddOptions): () => void {
  const doc = host.ownerDocument;
  const done =
    <A extends unknown[]>(fn: (...args: A) => void) =>
    (...args: A): void => {
      close();
      fn(...args);
    };
  const popover = buildCalendarQuickAdd(doc, { ...options, onSubmit: done(options.onSubmit), onExpand: done(options.onExpand), onCancel: done(options.onCancel) });
  const outside = (e: Event): void => {
    if (!popover.contains(e.target as Node)) done(options.onCancel)();
  };
  let closed = false;
  const close = (): void => {
    if (closed) return;
    closed = true;
    doc.removeEventListener('pointerdown', outside, true);
    popover.remove();
  };
  host.append(popover);
  doc.addEventListener('pointerdown', outside, true);
  return close;
}

export interface CalendarRecurrenceEditorState {
  rrule: string;
  summary: string;
}

/** Live RRULE and summary of the recurrence form; `format` replaces the built-in summary. */
export function calendarRecurrenceEditorState(
  form: CalendarRecurrenceForm,
  start: Date,
  options: { locale?: string; format?: ((rrule: string, start: Date) => string) | null } = {},
): CalendarRecurrenceEditorState {
  const rrule = calendarFormToRrule(form, start);
  const parsed = rrule;
  return { rrule: parsed, summary: options.format ? options.format(rrule, start) : summarize(rrule, options.locale ?? 'en', start) };
}

function summarize(rrule: string, locale: string, start: Date): string {
  const rule = parseForSummary(rrule);
  return rule ? calendarSummarizeRRule(rule, locale, start) : '';
}

function parseForSummary(rrule: string): Parameters<typeof calendarSummarizeRRule>[0] | null {
  return calendarParseRRule(rrule).rule;
}

export interface CalendarRecurringUpdate extends CalendarScopedEditResult {
  /** The payload of `onEventUpdated`. */
  payload: { scope: CalendarEditScope; seriesId: string; occurrenceKey: string; diff: CalendarRecurringEditPatch };
}

/** Edit of a recurring event with a scope; `all` keeps existing exceptions and overrides. */
export function calendarRecurringUpdate(series: CalendarSeries, originalStart: Date, scope: CalendarEditScope | null, patch: CalendarRecurringEditPatch): CalendarRecurringUpdate | null {
  const r = calendarApplyScopedEdit(series, originalStart, scope, patch);
  return r ? { ...r, payload: { scope: r.scope, seriesId: series.id, occurrenceKey: r.occurrenceKey, diff: patch } } : null;
}

export interface CalendarRecurringDelete {
  series: CalendarSeries | null;
  payload: { scope: CalendarEditScope; seriesId: string; affected: Date[] };
}

/** Delete scope: this adds an exdate, following ends before the occurrence, all removes the master and overrides. */
export function calendarRecurringDelete(series: CalendarSeries, originalStart: Date, scope: CalendarEditScope, occurrences: readonly Date[] = []): CalendarRecurringDelete {
  const affected = scope === 'this' ? [originalStart] : scope === 'following' ? occurrences.filter((d) => d >= originalStart) : [...occurrences];
  return { series: calendarDeleteScope(series, originalStart, scope), payload: { scope, seriesId: series.id, affected } };
}

export interface CalendarResourceChoice {
  id: string;
  label: string;
  disabled?: boolean;
}

/** Options of the resource field: configured resources only, disabled ones shown but not selectable. */
export function calendarResourceOptions(resources: readonly CalendarResourceChoice[], selected: readonly string[], multiple: boolean): { id: string; label: string; disabled: boolean; selected: boolean }[] {
  const keep = multiple ? selected : selected.slice(0, 1);
  return resources.map((r) => ({ id: r.id, label: r.label, disabled: r.disabled === true, selected: keep.includes(r.id) }));
}

/** Toggles a resource: unknown and disabled ids are ignored; single mode replaces the selection. */
export function calendarToggleResource(resources: readonly CalendarResourceChoice[], selected: readonly string[], id: string, multiple: boolean): string[] {
  const r = resources.find((x) => x.id === id);
  if (!r || r.disabled) return [...selected];
  if (!multiple) return selected.includes(id) ? [] : [id];
  return selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id];
}

export interface CalendarReminder {
  offsetMinutes: number;
  method: 'popup' | 'email' | 'push';
}

export const CALENDAR_REMINDER_PRESETS: readonly number[] = [0, 5, 10, 15, 30, 60, 1440];

/** Adds a reminder unless it duplicates an offset or exceeds `maxReminders`. */
export function calendarAddReminder(
  list: readonly CalendarReminder[],
  reminder: CalendarReminder,
  maxReminders: number,
): { list: CalendarReminder[]; error: 'max' | 'duplicate' | 'invalid' | null } {
  if (!Number.isInteger(reminder.offsetMinutes) || reminder.offsetMinutes < 0) return { list: [...list], error: 'invalid' };
  if (list.length >= maxReminders) return { list: [...list], error: 'max' };
  if (list.some((r) => r.offsetMinutes === reminder.offsetMinutes)) return { list: [...list], error: 'duplicate' };
  return { list: [...list, reminder].sort((a, b) => b.offsetMinutes - a.offsetMinutes), error: null };
}

export type CalendarEventOperation = 'create' | 'update' | 'delete';

export interface CalendarControlledChange<E> {
  type: CalendarEventOperation;
  event: E;
}

/**
 * Controlled mode: the host owns `events`. A change is reported through `onChange`
 * (after `onCreating`/`onUpdating` may veto it) and the internal store is not mutated.
 */
export function calendarControlledChange<E>(
  change: CalendarControlledChange<E>,
  options: {
    controlled: boolean;
    guard?: ((change: CalendarControlledChange<E>) => boolean) | null;
    onChange: (change: CalendarControlledChange<E>) => void;
    mutate: (change: CalendarControlledChange<E>) => void;
  },
): 'applied' | 'requested' | 'vetoed' {
  if (options.guard && !options.guard(change)) return 'vetoed';
  if (options.controlled) {
    options.onChange(change);
    return 'requested';
  }
  options.mutate(change);
  options.onChange(change);
  return 'applied';
}

export type CalendarOverlapPolicy = 'allow' | 'warn' | 'block';

export interface CalendarValidationRule<V> {
  id: string;
  /** Resolves to an error message, or `null` when valid. */
  check: (value: V, signal: { stale: () => boolean }) => Promise<string | null>;
  /** Treat the message as a warning the user can acknowledge. */
  severity?: 'error' | 'warning';
}

export interface CalendarValidationOutcome {
  errors: { rule: string; message: string }[];
  warnings: { rule: string; message: string }[];
  /** Saving is allowed (possibly after acknowledging warnings). */
  canSave: boolean;
  needsAcknowledge: boolean;
}

/** Runs async rules and discards the result when a newer validation started. */
export class CalendarAsyncValidator<V> {
  private ticket = 0;

  constructor(
    private readonly rules: readonly CalendarValidationRule<V>[],
    private readonly overlap: { policy: CalendarOverlapPolicy; hasOverlap: (value: V) => boolean } | null = null,
  ) {}

  /** `null` when a newer call superseded this one. */
  async validate(value: V): Promise<CalendarValidationOutcome | null> {
    const mine = ++this.ticket;
    const stale = (): boolean => mine !== this.ticket;
    const results = await Promise.all(this.rules.map(async (r) => ({ r, message: await r.check(value, { stale }) })));
    if (stale()) return null;
    const errors: CalendarValidationOutcome['errors'] = [];
    const warnings: CalendarValidationOutcome['warnings'] = [];
    for (const { r, message } of results) {
      if (message === null) continue;
      (r.severity === 'warning' ? warnings : errors).push({ rule: r.id, message });
    }
    if (this.overlap && this.overlap.policy !== 'allow' && this.overlap.hasOverlap(value)) {
      (this.overlap.policy === 'block' ? errors : warnings).push({ rule: 'overlap', message: 'This overlaps another event.' });
    }
    return { errors, warnings, canSave: errors.length === 0, needsAcknowledge: warnings.length > 0 };
  }
}

export type CalendarEditorMode = 'dialog' | 'drawer' | 'popover' | 'fullscreen';

/** Presentation of the editor: below the breakpoint it is always full screen; otherwise the chosen mode. */
export function calendarEditorLayout(viewportWidth: number, options: { editorMode: Exclude<CalendarEditorMode, 'fullscreen'>; editorBreakpoint: number; editorWidth: number }): { mode: CalendarEditorMode; width: number | '100%' } {
  if (viewportWidth < options.editorBreakpoint) return { mode: 'fullscreen', width: '100%' };
  return { mode: options.editorMode, width: Math.min(options.editorWidth, viewportWidth) };
}

/** Side of the drawer that does not cover the selected slot when there is room. */
export function calendarDrawerSide(slot: { left: number; right: number }, viewportWidth: number, drawerWidth: number): 'start' | 'end' {
  const roomEnd = viewportWidth - slot.right;
  const roomStart = slot.left;
  if (roomEnd >= drawerWidth) return 'end';
  if (roomStart >= drawerWidth) return 'start';
  return roomEnd >= roomStart ? 'end' : 'start';
}
