/** Resources as columns of the day view (loaded when there are resources). */
import type { SchedulerColumn } from '../scheduler-columns.js';
import type { SchedulerContext } from '../scheduler-context.js';
import { formatLongDay } from '../scheduler-format.js';
import type { WarScheduler } from '../war-scheduler.js';

/** One column per resource, and one for the events without a known one. */
export function getResourceColumns(
  host: WarScheduler,
  ctx: SchedulerContext,
): SchedulerColumn[] {
  const day = ctx.range.days[0]!;
  const column = (
    resourceId: string,
    title: string,
    holds: SchedulerColumn['holds'],
  ) => ({
    day,
    resourceId,
    holds,
    heading: title,
    label: `${title}, ${formatLongDay(ctx.locale, day)}`,
  });
  const columns = host.resources.map((r) =>
    column(r.id, r.title, (id) => id === r.id),
  );
  const known = new Set(host.resources.map((r) => r.id));
  const loose = (id: string | undefined) => !known.has(id ?? '');
  if (ctx.items.some((i) => loose(i.event.resourceId)))
    columns.push(column('', ctx.text('schedulerUnassigned'), loose));
  return columns;
}
