import type { WorkCalendar } from './calendar.js';
import type { GanttGraph, GanttLink } from './graph.js';
import { workingDays } from './span.js';
import type { GanttModel, GanttNode } from './tree.js';

export interface GanttCriticalPath {
  /** Total slack of each dated task in working days. */
  slack: Map<string, number>;
  /** Ids of the tasks without slack. */
  critical: Set<string>;
}

interface Times {
  start: number;
  finish: number;
}

/** Early start and finish ordinals; the dates of a task are its earliest possible ones. */
function forward(calendar: WorkCalendar, graph: GanttGraph) {
  const early = new Map<string, Times>();
  const floor = new Map<string, number>();
  for (const { node, out } of graph.order) {
    if (!node.dated) continue;
    const duration = workingDays(calendar, node);
    if (out) {
      if (node.children.length) early.set(node.id, hullOf(node, early));
      continue;
    }
    let bound = node.parent
      ? (floor.get(node.parent.id) ?? -Infinity)
      : -Infinity;
    for (const link of graph.incoming.get(node.id) ?? []) {
      const from = early.get(link.from.id);
      if (from)
        bound = Math.max(bound, earlyBound(calendar, link, from, duration));
    }
    if (node.children.length) floor.set(node.id, bound);
    else {
      const start = Math.max(calendar.ordinal(node.start), bound);
      early.set(node.id, { start, finish: start + duration });
    }
  }
  return early;
}

/** The start a link allows, from the early times of its predecessor. */
function earlyBound(
  calendar: WorkCalendar,
  link: GanttLink,
  from: Times,
  duration: number,
): number {
  const isStart = link.type[0] === 'S';
  let anchor = (isStart ? from.start : from.finish) + link.lag;
  if (link.elapsed) {
    const day = isStart
      ? calendar.dayAt(from.start)
      : calendar.dayAt(from.finish - 1) + 1;
    anchor = calendar.ordinal(day + link.lag);
  }
  return anchor - (link.type[1] === 'F' ? duration : 0);
}

/** The latest that a successor lets the linked end of its predecessor be. */
function lateBound(calendar: WorkCalendar, link: GanttLink, to: Times): number {
  const isStart = link.type[1] === 'S';
  const anchor = isStart ? to.start : to.finish;
  if (!link.elapsed) return anchor - link.lag;
  const last = isStart
    ? calendar.dayAt(anchor)
    : calendar.dayAt(anchor - 1) + 1;
  // A start must fall on a working day no later than the day the lag leaves.
  return link.type[0] === 'S'
    ? calendar.ordinal(last - link.lag + 1) - 1
    : calendar.ordinal(last - link.lag);
}

/** First start and last finish of the children of a parent. */
function hullOf(node: GanttNode, times: Map<string, Times>): Times {
  let start = Infinity;
  let finish = -Infinity;
  for (const child of node.children) {
    const own = times.get(child.id);
    if (!own) continue;
    start = Math.min(start, own.start);
    finish = Math.max(finish, own.finish);
  }
  return { start, finish };
}

/** The latest finish that the successors of a task allow. */
function lateLimit(
  calendar: WorkCalendar,
  graph: GanttGraph,
  node: GanttNode,
  late: Map<string, Times>,
  duration: number,
): number {
  let limit = Infinity;
  for (const link of graph.outgoing.get(node.id) ?? []) {
    const to = late.get(link.to.id);
    if (!to) continue;
    const value =
      lateBound(calendar, link, to) + (link.type[0] === 'S' ? duration : 0);
    limit = Math.min(limit, value);
  }
  return limit;
}

/** Critical path method over working days: forward pass, backward pass, slack. */
export function computeCriticalPath(
  calendar: WorkCalendar,
  model: GanttModel,
  graph: GanttGraph,
): GanttCriticalPath {
  const early = forward(calendar, graph);
  let projectEnd = -Infinity;
  for (const times of early.values())
    projectEnd = Math.max(projectEnd, times.finish);
  const late = new Map<string, Times>();
  const ceiling = new Map<string, number>();
  for (let i = graph.order.length - 1; i >= 0; i--) {
    const { node, out } = graph.order[i]!;
    const own = early.get(node.id);
    if (!own) continue;
    const duration = own.finish - own.start;
    if (out) {
      const above = node.parent
        ? (ceiling.get(node.parent.id) ?? projectEnd)
        : projectEnd;
      const finish = Math.min(
        above,
        lateLimit(calendar, graph, node, late, duration),
      );
      if (node.children.length) ceiling.set(node.id, finish);
      else late.set(node.id, { start: finish - duration, finish });
    } else if (node.children.length) late.set(node.id, hullOf(node, late));
  }
  const slack = new Map<string, number>();
  const critical = new Set<string>();
  for (const node of model.nodes) {
    const a = early.get(node.id);
    const b = late.get(node.id);
    if (!a || !b) continue;
    const value = b.start - a.start;
    slack.set(node.id, value);
    if (value <= 0) critical.add(node.id);
  }
  return { slack, critical };
}
