/** Who may change a link, and which links are possible. */
import { getCyclePath } from './gantt-link-cycle.js';
import { formatLink } from './gantt-link-format.js';
import { getData } from './gantt-state.js';
import type { WarGanttDependency } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** A permission callback's answer; one that throws refuses. */
function isAllowed(ask: () => boolean): boolean {
  try {
    return ask();
  } catch (error) {
    reportError(error);
    return false;
  }
}

/** True when a new link may join the two tasks. */
export function isLinkAllowed(
  host: WarGanttChart,
  { from, to }: WarGanttDependency,
): boolean {
  const { byId } = getData(host).model;
  const [first, last] = [byId.get(String(from)), byId.get(String(to))];
  if (!first || !last || host.readOnlyLinks) return false;
  return isAllowed(
    () =>
      (host.canLinkFrom?.(first.task) ?? true) &&
      (host.canLinkTo?.(last.task) ?? true),
  );
}

/** True when the link may be changed, or removed with `isRemoval`. */
export function isLinkOpen(
  host: WarGanttChart,
  link: WarGanttDependency,
  isRemoval = false,
): boolean {
  if (host.readOnlyLinks) return false;
  const ask = isRemoval ? host.isLinkDeletable : host.isLinkEditable;
  return isAllowed(() => ask?.(formatLink(link)) ?? true);
}

/** True when one of the two tasks is under the other in the outline. */
function isInside(host: WarGanttChart, from: string, to: string): boolean {
  const { byId } = getData(host).model;
  const isUnder = (id: string, other: string) => {
    for (let node = byId.get(id)?.parent; node; node = node.parent)
      if (node.id === other) return true;
    return false;
  };
  return isUnder(from, to) || isUnder(to, from);
}

export interface LinkRefusal {
  /** The loop the link would close, as task ids. */
  cycle?: string[];
}

/**
 * Why a link cannot join the others: a repeat, a parent and its child, or a
 * loop; `undefined` when it can.
 */
export function getLinkRefusal(
  host: WarGanttChart,
  link: WarGanttDependency,
  others: readonly WarGanttDependency[],
): LinkRefusal | undefined {
  const [from, to] = [String(link.from), String(link.to)];
  const isRepeat = others.some(
    (item) => String(item.from) === from && String(item.to) === to,
  );
  if (isRepeat) return {};
  if (from !== to && isInside(host, from, to)) return {};
  const cycle = host.cycleDetection
    ? getCyclePath(getData(host).model, others, from, to)
    : undefined;
  if (cycle) return { cycle };
  return from === to ? {} : undefined;
}
