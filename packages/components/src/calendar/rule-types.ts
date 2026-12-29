/** What the rules of a calendar receive and report (CALE-A15-F02, F04, F22). */
import type { EventApi, EventRange } from './events.js';
import type { EditChange, ExtraOptions } from './extra-options.js';
import type { CalendarResource } from './resources.js';

export interface CalendarAttemptedChange {
  kind: 'create' | 'update' | EditChange['kind'];
  /** `null` for a new event or a copy. */
  id: string | null;
  start: Date;
  end: Date;
  allDay: boolean;
  resourceIds: readonly string[];
}

export interface CalendarRejection {
  /** `overlap`, `capacity`, `invalid-load`, `business-hours`, `min-duration`, `max-duration`, `disabled-date`, `read-only`, `not-allowed` or a constraint id. */
  rule: string;
  message: string;
  params: Readonly<Record<string, string | number>>;
}

export interface CalendarConstraintContext {
  change: Readonly<CalendarAttemptedChange>;
  /** Copies of the events held; writing to them changes nothing. */
  events: readonly Readonly<{ id: string; title: string; start: Date; end: Date; allDay: boolean; resourceIds: readonly string[]; extendedProps: Readonly<Record<string, unknown>> }>[];
  /** The first resource of the change. */
  resource: Readonly<CalendarResource> | null;
}

export interface CalendarConstraint {
  id: string;
  /** `true` or nothing passes; `false` or an object refuses. */
  validate(context: CalendarConstraintContext): boolean | null | void | { message?: string; params?: Record<string, string | number> };
  message?: string;
}

export interface CalendarRejectionDisplay {
  /** What is seen; the message is announced in every mode. */
  mode?: 'toast' | 'tooltip' | 'none';
  /** Milliseconds the message stays. */
  duration?: number;
}

export interface CalendarRefusedChange {
  change: CalendarAttemptedChange | null;
  event: EventApi | null;
  /** The most severe first. */
  reasons: CalendarRejection[];
}

export interface CalendarRuleGuardHost {
  root(): HTMLElement | undefined;
  options(): ExtraOptions & { locale?: string | null };
  resources(): readonly CalendarResource[];
  getEvents(range?: EventRange | null): EventApi[];
  getEvent(id: string): EventApi | null;
  /** The event with the wall-clock dates the grid shows in the calendar's `timeZone`. */
  getShown(event: EventApi): EventApi;
  emit(type: 'eventchangerejected' | 'beforeeventchange', detail: never): boolean;
  pixelsPerMinute(): number;
}
