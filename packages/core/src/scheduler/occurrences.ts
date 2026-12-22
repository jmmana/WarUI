import { toOccurrence } from './input.js';
import type { SchedulerOccurrence, WarSchedulerEvent } from './types.js';

/** Turns a repeated event into its occurrences; see `expandRecurrence`. */
export type SchedulerExpander = (
  event: WarSchedulerEvent,
  zone: string,
  fromWall: number,
  toWall: number,
) => SchedulerOccurrence[];

/**
 * The occurrences touching `[fromWall, toWall)`, by start and longest first.
 * Without `expand`, a repeated event shows its first occurrence only.
 */
export function listOccurrences(
  events: readonly WarSchedulerEvent[],
  zone: string,
  fromWall: number,
  toWall: number,
  expand?: SchedulerExpander,
): SchedulerOccurrence[] {
  const list: SchedulerOccurrence[] = [];
  for (const event of events) {
    if (event.recurrence && expand) {
      list.push(...expand(event, zone, fromWall, toWall));
      continue;
    }
    const one = toOccurrence(event, zone);
    if (!one) continue;
    const end = Math.max(one.endWall, one.startWall + 1);
    if (one.startWall < toWall && end > fromWall) list.push(one);
  }
  return list.sort(
    (a, b) => a.startWall - b.startWall || b.endWall - a.endWall,
  );
}
