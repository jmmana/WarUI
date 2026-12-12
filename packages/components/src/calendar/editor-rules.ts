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
