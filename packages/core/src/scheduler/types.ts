/** A date or date-time: an instant (Date, epoch ms, ISO with `Z` or offset), a wall-clock ISO string, or `YYYY-MM-DD`. */
export type WarSchedulerDate = Date | number | string;

/** A repeat rule of one event. */
export interface WarSchedulerRecurrence {
  frequency: 'daily' | 'weekly' | 'monthly';
  /** Every how many days, weeks or months; 1 by default. */
  interval?: number;
  /** Total number of occurrences, excluded ones included. */
  count?: number;
  /** Last date on which an occurrence may start, as `YYYY-MM-DD`. */
  until?: string;
  /** Weekly only: the days it happens, 0 = Sunday. The start day by default. */
  weekDays?: readonly number[];
  /** Start dates (`YYYY-MM-DD`, in the event's zone) that are skipped. */
  exceptions?: readonly string[];
}

/** One appointment, as the application gives it. */
export interface WarSchedulerEvent {
  id: string;
  title: string;
  start: WarSchedulerDate;
  /** Timed: the end instant. All day: the last day, included. */
  end?: WarSchedulerDate;
  allDay?: boolean;
  /** IANA zone of wall-clock `start`/`end`, and of the repeat rule. */
  timeZone?: string;
  resourceId?: string;
  /** Id of a category, which gives the colour. */
  category?: string;
  /** Any CSS colour; wins over the category's. */
  color?: string;
  /** `false` keeps the user from moving or resizing it. */
  editable?: boolean;
  recurrence?: WarSchedulerRecurrence;
}

/** A person, room or thing that events are booked on. */
export interface WarSchedulerResource {
  id: string;
  title: string;
  color?: string;
}

/** A named colour for events. */
export interface WarSchedulerCategory {
  id: string;
  label: string;
  color: string;
}

/** Working hours, shaded in the day and week views. */
export interface WarSchedulerBusinessHours {
  /** Working days, 0 = Sunday. Monday to Friday by default. */
  days?: readonly number[];
  /** `HH:mm`. */
  start: string;
  /** `HH:mm`. */
  end: string;
}

/** A time nobody can book. */
export interface WarSchedulerBlockedTime {
  start: WarSchedulerDate;
  end: WarSchedulerDate;
  /** Only this resource; every resource when absent. */
  resourceId?: string;
  title?: string;
}

export type WarSchedulerView =
  'day' | 'week' | 'work-week' | 'month' | 'agenda';

/** One appearance of an event, with its instants and its wall-clock times in the shown zone. */
export interface SchedulerOccurrence {
  event: WarSchedulerEvent;
  /** Unique among occurrences: the id, or `id@date` for a repeated one. */
  key: string;
  /** Start date of a repeated occurrence in the event's zone. */
  occurrence?: string;
  allDay: boolean;
  startMs: number;
  endMs: number;
  /** Wall-clock milliseconds in the shown zone; all day: midnight of the first day. */
  startWall: number;
  /** Exclusive; all day: midnight after the last day. */
  endWall: number;
}
