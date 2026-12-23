import type { SchedulerOccurrence } from '@warlockcode/warui-core/scheduler/types';
import type { LiveRegionController } from '../../controllers/live-region.js';
import type { RovingTabindexController } from '../../controllers/roving-tabindex.js';
import type { SchedulerContext } from './scheduler-context.js';
import type { SchedulerData } from './scheduler-data.js';
import type { WarScheduler } from './war-scheduler.js';

/** The focused cell of a grid. `row` -1 is the all-day strip. */
export interface SchedulerCursor {
  col: number;
  row: number;
}

/** A chosen span, in wall-clock time of the shown zone. */
export interface SchedulerSpan {
  startWall: number;
  endWall: number;
  allDay: boolean;
  resourceId?: string;
}

/** An event being dragged: what it would become. */
export interface SchedulerDraft {
  key: string;
  item: SchedulerOccurrence;
  resourceId?: string;
}

/** What one scheduler remembers between renders, outside its public API. */
export interface SchedulerState {
  data: SchedulerData;
  live: LiveRegionController;
  roving: RovingTabindexController;
  context?: SchedulerContext;
  cursor: SchedulerCursor;
  /** The focused day of the month view, as midnight wall time. */
  day?: number;
  /** Row where a keyboard range selection began. */
  anchor?: number;
  selection?: SchedulerSpan;
  draft?: SchedulerDraft;
  hasFailed: boolean;
  isDetailsOpen: boolean;
  /** What the view was last scrolled for. */
  scrolled: string;
  rangeKey: string;
  /** Selector of the element to focus after the next render. */
  focusNext?: string;
}

const states = new WeakMap<WarScheduler, SchedulerState>();

/** Keeps the state of one scheduler. */
export const setSchedulerState = (
  host: WarScheduler,
  state: SchedulerState,
): void => void states.set(host, state);

/** The state of one scheduler. */
export const getState = (host: WarScheduler): SchedulerState =>
  states.get(host)!;
