import type {
  GanttDependency,
  GanttTask,
} from '@warlockcode/warui-core/gantt/types';
import type { WarGanttDates } from './gantt-types.js';

/** A named step of the zoom ladder: the units of its two header rows. */
export type WarGanttZoomLevel =
  | 'year/quarter'
  | 'year/month'
  | 'month/week'
  | 'week/day'
  | 'day/6h'
  | 'day/hour';

/** Detail of `war-zoom-change`. */
export interface WarGanttZoomDetail {
  from: WarGanttZoomLevel;
  to: WarGanttZoomLevel;
  /** The date in the middle of the timeline. */
  centerDate: Date;
}

/** First and last day of the timeline (`YYYY-MM-DD`). */
export interface WarGanttTimelineRange {
  start: string | Date;
  end: string | Date;
}

/** Where a baseline is drawn against its task bar. */
export type WarGanttBaselinePosition = 'below' | 'behind' | 'above';

/** How a baseline looks. */
export type WarGanttBaselineStyle = 'line' | 'bar' | 'outline';

/** Critical path analysis and how critical bars look. */
export interface WarGanttCriticalPathOptions {
  enabled?: boolean;
  /** An extra class and part of every critical bar. */
  cssClass?: string;
  /** Default `fill`. */
  highlight?: 'fill' | 'outline' | 'both';
}

/** A task with what the critical path analysis found. */
export interface WarGanttCriticalTask extends GanttTask {
  isCritical: boolean;
  /** Working days it can slip; `undefined` without dates or analysis. */
  totalSlack: number | undefined;
}

/** Detail of `war-critical-path-change`. */
export interface WarGanttCriticalDetail {
  /** Ids of the critical tasks; empty when the analysis is off. */
  ids: string[];
  tasks: WarGanttCriticalTask[];
}

/** What a scheduling engine receives. */
export interface WarGanttScheduleInput {
  tasks: readonly GanttTask[];
  dependencies: readonly GanttDependency[];
  nonWorkingDays: readonly number[];
  holidays: readonly string[];
}

/** Returns the new dates of the tasks it moves. */
export type WarGanttEngine = (
  input: WarGanttScheduleInput,
) => readonly WarGanttDates[] | Promise<readonly WarGanttDates[]>;

/** Automatic scheduling. */
export interface WarGanttSchedulingOptions {
  enabled?: boolean;
  /** Replaces the built-in finish, start and lag rules. */
  engine?: WarGanttEngine;
}

/** One task the engine moved; the old or new date is empty when there was none. */
export interface WarGanttScheduleChange {
  id: string;
  old: { start: string; end: string };
  new: { start: string; end: string };
}

/** Detail of `war-schedule-complete`. */
export interface WarGanttScheduleDetail {
  changes: WarGanttScheduleChange[];
  /** The task list with the new dates. */
  tasks: GanttTask[];
}

/** Which edits the pointer and the keyboard allow. */
export interface WarGanttEditingOptions {
  /** `false` keeps bars where they are. Default `true`. */
  move?: boolean;
}

/** Detail of `war-task-drag-start`, `war-task-drag` and `war-task-drag-end`. */
export interface WarGanttDragDetail extends WarGanttDates {
  task: GanttTask;
  /** `true` in `war-task-drag-end` when the drag was given up. */
  cancelled?: boolean;
}

/** What is kept out of the page until it scrolls into view. */
export interface WarGanttVirtualizationOptions {
  rows?: {
    /** Default `true`. */
    enabled?: boolean;
    /** Extra rows kept above and below. Default 6. */
    overscan?: number;
  };
}

/** Indexes of the first and last rows on screen. */
export interface WarGanttVisibleRange {
  startIndex: number;
  endIndex: number;
}

/** Writing direction of the chart; `auto` follows the page. */
export type WarGanttDirection = 'auto' | 'ltr' | 'rtl';
