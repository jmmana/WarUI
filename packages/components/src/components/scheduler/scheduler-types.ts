import type { WarSchedulerEvent } from '@warlockcode/warui-core/scheduler/types';

export type {
  WarSchedulerBlockedTime,
  WarSchedulerBusinessHours,
  WarSchedulerCategory,
  WarSchedulerDate,
  WarSchedulerEvent,
  WarSchedulerRecurrence,
  WarSchedulerResource,
  WarSchedulerView,
} from '@warlockcode/warui-core/scheduler/types';

/** The range a provider is asked for: instants as ISO UTC strings, `end` excluded. */
export interface WarSchedulerRangeRequest {
  start: string;
  end: string;
  signal: AbortSignal;
}

export type WarSchedulerProvider = (
  request: WarSchedulerRangeRequest,
) => Promise<readonly WarSchedulerEvent[]> | readonly WarSchedulerEvent[];

/** Times are ISO UTC strings; all day: `YYYY-MM-DD`, the last day included. */
export interface WarSchedulerSlotDetail {
  start: string;
  end: string;
  allDay: boolean;
  resourceId?: string;
}

export interface WarSchedulerEventDetail extends WarSchedulerSlotDetail {
  event: WarSchedulerEvent;
  /** Start date of the chosen occurrence of a repeated event. */
  occurrence?: string;
}

export interface WarSchedulerChangeDetail extends WarSchedulerEventDetail {
  kind: 'move' | 'resize';
  /** The event to save. For one occurrence of a series it is a new, single event. */
  changed: WarSchedulerEvent;
  /** The series with that occurrence excluded, to save too. */
  series?: WarSchedulerEvent;
}

export interface WarSchedulerRangeDetail {
  view: string;
  start: string;
  end: string;
}
