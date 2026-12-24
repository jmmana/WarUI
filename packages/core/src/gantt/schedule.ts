import type { WorkCalendar } from './calendar.js';
import type { GanttGraph, GanttLink } from './graph.js';
import { spanAt, workingDays } from './span.js';
import type { GanttModel, GanttNode } from './tree.js';
import type { GanttSpan } from './types.js';

/** The earliest working ordinal at which a successor of this link may start. */
export function linkBound(
  calendar: WorkCalendar,
  link: GanttLink,
  from: GanttSpan,
  duration: number,
): number {
  const startsFrom = link.type === 'SS' || link.type === 'SF';
  const day = startsFrom ? from.start : from.end;
  // Elapsed lag is counted on the calendar, before the working days.
  const anchor = link.elapsed
    ? calendar.ordinal(day + link.lag)
    : calendar.ordinal(day) + link.lag;
  const ends = link.type === 'FF' || link.type === 'SF';
  return anchor - (ends ? duration : 0);
}

/** The span of a parent from the current spans of its children. */
function hull(node: GanttNode, spans: Map<string, GanttSpan>): GanttSpan {
  let start = Infinity;
  let end = -Infinity;
  for (const child of node.children) {
    if (!child.dated) continue;
    const span = spans.get(child.id) ?? child;
    start = Math.min(start, span.start);
    end = Math.max(end, span.end);
  }
  return start === Infinity ? node : { start, end };
}

/**
 * Pushes the successors of the changed tasks later until every link holds,
 * keeping each duration in working days. Tasks are never pulled earlier.
 * Returns only the tasks that moved; `edited` gives the new spans of the changed ones.
 */
export function scheduleSuccessors(
  calendar: WorkCalendar,
  model: GanttModel,
  graph: GanttGraph,
  edited: ReadonlyMap<string, GanttSpan>,
): Map<string, GanttSpan> {
  const spans = new Map<string, GanttSpan>(edited);
  const moved = new Map<string, GanttSpan>();
  const touched = new Set<string>(edited.keys());
  const push = new Map<string, number>();
  for (const id of edited.keys())
    for (let p = model.byId.get(id)?.parent; p; p = p.parent) touched.add(p.id);
  for (const { node, out } of graph.order) {
    const span = spans.get(node.id) ?? node;
    if (out) {
      if (node.children.length && touched.has(node.id))
        spans.set(node.id, hull(node, spans));
      continue;
    }
    // Days this task and its ancestors must move by, in working days.
    let days = node.parent ? (push.get(node.parent.id) ?? 0) : 0;
    const start = calendar.ordinal(span.start);
    const duration = workingDays(calendar, span);
    for (const link of graph.incoming.get(node.id) ?? []) {
      if (!node.dated || !link.from.dated || !touched.has(link.from.id))
        continue;
      const from = spans.get(link.from.id) ?? link.from;
      days = Math.max(days, linkBound(calendar, link, from, duration) - start);
    }
    if (days <= 0) continue;
    touched.add(node.id);
    for (let p = node.parent; p; p = p.parent) touched.add(p.id);
    if (node.children.length) push.set(node.id, days);
    else if (node.dated && !node.task.readonly) {
      const next = spanAt(calendar, start + days, duration);
      spans.set(node.id, next);
      moved.set(node.id, next);
    }
  }
  return moved;
}
