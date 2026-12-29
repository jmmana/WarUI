/** The events of `WarCalendar` and what each one carries. */
import type { CalendarCapacityExceeded, CalendarDetectedConflict } from './conflict-layer.js';
import type { EditorEventMap } from './editor.js';
import type { EventApi, EventRange } from './events.js';
import type { InteractionEventMap } from './interactions.js';
import type { OptionChange, RegionName, ResolvedWarCalendarOptions } from './options.js';
import type { CalendarAttemptedChange, CalendarDragValidity, CalendarLinkViolation, CalendarRefusedChange, CalendarSlot } from './rule-guard.js';

export interface WarCalendarEventMap extends InteractionEventMap, EditorEventMap {
  /** A rule refused a change; needs one of the rule options, as `rejectionFeedback`. */
  eventchangerejected: CalendarRefusedChange;
  /** Return `false` from a handler to refuse a move or resize; emitted with the rule options. */
  beforeeventchange: { change: CalendarAttemptedChange; event: EventApi | null };
  /** A change broke a link of `dependencies`, or the links have a circle or a missing event. */
  dependencyViolation: CalendarLinkViolation;
  /** The target of a drag or of a keyboard move changed; needs `dragFeedback`. */
  dragValidity: CalendarDragValidity;
  /** A suggested time was taken up. */
  suggestionAccepted: { event: EventApi; suggestion: CalendarSlot };
  /** The set of clashing events changed. */
  conflictsdetected: { conflicts: CalendarDetectedConflict[] };
  /** A resource holds more than its `capacity`. */
  capacityexceeded: CalendarCapacityExceeded;
  regionvisibilitychange: { region: RegionName; visible: boolean };
  error: { region?: RegionName; event?: string; error: unknown };
  resize: {
    width: number;
    height: number;
    previousWidth: number;
    previousHeight: number;
    breakpoint: string | null;
  };
  contentheight: { height: number };
  breakpointchange: { from: string | null; to: string };
  optionsresolved: { breakpoint: string | null; options: ResolvedWarCalendarOptions };
  scroll: { top: number; left: number; range: { start: string; end: string } | null };
  /** Loading started (`true`) or every source finished (`false`). */
  loading: { loading: boolean };
  sourcefailure: { sourceId: string; error: unknown; attempt: number; willRetry: boolean };
  eventsfetched: { sourceId: string; range: EventRange; count: number; cached: boolean };
  eventclick: { event: EventApi; element: HTMLElement };
  eventschange: { count: number };
  pickerchange: { mode: string; value: string[]; range: { start: string; end: string } | null; committed: boolean };
  resourceselect: { resourceId: string; start: Date; end: Date };
  agendaretry: Record<string, never>;
  beforenavigate: { source: string; from: Date; to: Date };
  /** The visible date was requested to change; in controlled mode the host applies it. */
  datechange: { date: Date; from: Date };
  /** A view change was requested; with `controlledView` the host applies it. */
  viewrequest: { view: string; from: string };
  /** After a date change, once its transition (if any) has finished. */
  navigated: { from: Date; to: Date };
  themechange: { requested: string; resolved: string };
  densitychange: { density: string };
  transitionstart: { type: 'view' | 'navigation' };
  transitionend: { type: 'view' | 'navigation' };
  viewchange: { view: 'month' | 'week' | 'day'; date: Date };
  /** Fires once per change of the visible range; `end` is exclusive. */
  datesset: { start: Date; end: Date; month: Date };
  dateclick: {
    date: Date;
    iso: string;
    adjacent: boolean;
    originalEvent: MouseEvent | KeyboardEvent;
  };
  datefocus: { date: Date; iso: string };
  weeknumberclick: { start: Date; end: Date; week: number; originalEvent: Event };
  beforemount: Record<string, never>;
  mount: Record<string, never>;
  /** Return `false` from a handler to cancel the update. */
  beforeupdate: { changes: Record<string, OptionChange> };
  update: { changes: Record<string, OptionChange> };
  beforedestroy: Record<string, never>;
  destroy: Record<string, never>;
  layoutdeferred: Record<string, never>;
  firstpaint: { breakpoint: string | null; width: number; height: number };
  beforeprint: Record<string, never>;
  afterprint: Record<string, never>;
}
