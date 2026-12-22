import type { SchedulerContext } from './scheduler-context.js';
import { formatLongDay, formatWall } from './scheduler-format.js';

/** A column of the time grid: a day, or a day of one resource. */
export interface SchedulerColumn {
  day: number;
  /** Set in resource columns; `''` holds the events without a resource. */
  resourceId?: string;
  /** Whether an event of this resource belongs here; every one when absent. */
  holds?: (resourceId: string | undefined) => boolean;
  heading: string;
  /** Spoken name. */
  label: string;
}

/** One column per shown day. */
export const getDayColumns = (ctx: SchedulerContext): SchedulerColumn[] =>
  ctx.range.days.map((day) => ({
    day,
    heading: formatWall(ctx.locale, day, { weekday: 'short', day: 'numeric' }),
    label: formatLongDay(ctx.locale, day),
  }));
