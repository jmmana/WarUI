/** What the rules of a calendar receive and report (CALE-A15-F02, F04, F22). */
import type { EventApi, EventRange, RecurrenceRule } from './events.js';
import type { EditChange, ExtraOptions } from './extra-options.js';
import type { CalendarResource } from './resources.js';

export interface CalendarTimeLimits {
  /** Minutes; they override `eventMinDuration` and `eventMaxDuration`. */
  minDuration?: number;
  maxDuration?: number;
  /** Minutes ahead a booking must, and may at most, start. */
  minNotice?: number;
  maxHorizon?: number;
}

/** What a resource adds to the time rules of the calendar. */
export interface CalendarResourceRules {
  /** Minutes kept free around its events. */
  bufferBefore?: number;
  bufferAfter?: number;
  /** When it can be booked; an empty list means never. An interval may cross midnight. */
  availability?: readonly { daysOfWeek: readonly number[]; startTime: string; endTime: string }[];
  rules?: CalendarTimeLimits;
}

export interface CalendarBlackoutRule {
  start: Date | string;
  end: Date | string;
  label?: string;
  /** Without it the blackout covers every resource. */
  resourceIds?: readonly string[];
  recurrence?: RecurrenceRule;
}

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

export interface CalendarSlotQuery {
  /** Minutes the slot must last. */
  duration: number;
  /** Minutes between possible starts, counted from midnight; the duration when missing. */
  step?: number;
  /** Every resource when missing. */
  resourceIds?: readonly string[];
  range: { start: Date; end: Date };
  /** Asks where this event could move, with its `eventAllow` answers awaited. */
  eventId?: string;
  /** Most slots returned; 100 when missing. Ask again from the last end for more. */
  limit?: number;
}

export interface CalendarSlot {
  start: Date;
  end: Date;
  resourceId: string | null;
}

export interface CalendarSuggestions {
  enabled?: boolean;
  /** 1 to 5; 3 when missing. */
  count?: number;
  /** `same-resource` (default), `any-resource`, or `nearest-time`: any resource, one suggestion per time. */
  strategy?: 'same-resource' | 'any-resource' | 'nearest-time';
}

export interface CalendarFreeBusy {
  enabled?: boolean;
  /** `busy-only` never puts a title in the page. */
  privacy?: 'full' | 'busy-only';
}

export interface CalendarFreeBusyBlock {
  resourceId: string;
  start: Date | string;
  end: Date | string;
  state: 'busy' | 'tentative' | 'free' | 'unavailable';
}

/** Give `dependencies` a new array to change it: the circles are worked out once per array. */
export interface CalendarDependency {
  /** Id of the predecessor and of the successor. */
  from: string;
  to: string;
  /** Finish-to-start (`FS`, the default), start-to-start, finish-to-finish or start-to-finish. */
  type?: 'FS' | 'SS' | 'FF' | 'SF';
  /** Minutes between the two; negative for a lead. */
  lag?: number;
}

export interface CalendarLinkViolation {
  reason: 'broken' | 'cycle' | 'missing';
  dependencies: CalendarDependency[];
  /** The refused change; `null` for a problem found in the data. */
  change: CalendarAttemptedChange | null;
}

export interface CalendarDragFeedback {
  /** Shades the slots where the drop would be refused. */
  shadeInvalid?: boolean;
  /** Changes the pointer and shows the reason beside it. */
  cursor?: boolean;
}

export interface CalendarDragValidity {
  event: EventApi;
  start: Date;
  end: Date;
  /** `checking` while an asynchronous `eventAllow` has not answered. */
  validity: 'valid' | 'invalid' | 'checking';
  reasons: CalendarRejection[];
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
  options(): ExtraOptions & { locale?: string | null; timeZone?: string };
  resources(): readonly CalendarResource[];
  getEvents(range?: EventRange | null): EventApi[];
  getEvent(id: string): EventApi | null;
  /** The event with the wall-clock dates the grid shows in the calendar's `timeZone`. */
  getShown(event: EventApi): EventApi;
  emit(type: 'eventchangerejected' | 'beforeeventchange' | 'conflictsdetected' | 'capacityexceeded' | 'dependencyViolation' | 'dragValidity' | 'suggestionAccepted', detail: never): boolean;
  pixelsPerMinute(): number;
  updateEvent(id: string, patch: { start: Date; end: Date; resourceIds: string[] }): EventApi | null;
}
