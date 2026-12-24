/** How one link is told apart, and how it is handed to the application. */
import { devWarn } from '../../base/dev-warn.js';
import type { WarGanttDependency, WarGanttLink } from './gantt-types.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** A task id with the separator written so that it cannot be mistaken. */
const formatPart = (id: string): string =>
  id.replaceAll('%', '%25').replaceAll('-', '%2D');

/** `from-to`: one name for each pair of tasks. */
const formatPair = ({ from, to }: WarGanttDependency): string =>
  `${formatPart(String(from))}-${formatPart(String(to))}`;

/** What `linkIdField` holds, when it is something that can name a link. */
function getOwnId(
  host: WarGanttChart,
  link: WarGanttDependency,
): string | undefined {
  const own = (link as unknown as Record<string, unknown>)[host.linkIdField];
  return typeof own === 'string' || typeof own === 'number'
    ? String(own)
    : undefined;
}

interface Claims {
  field: string;
  /** How many links answer to each name. */
  count: Map<string, number>;
}

const claims = new WeakMap<readonly WarGanttDependency[], Claims>();
const warned = new WeakMap<WarGanttChart, Set<string>>();

/** Counts the names of the links, once for each list of them. */
function getClaims(host: WarGanttChart): Claims['count'] {
  const known = claims.get(host.dependencies);
  if (known?.field === host.linkIdField) return known.count;
  const count = new Map<string, number>();
  for (const link of host.dependencies) {
    const names = new Set([getOwnId(host, link), formatPair(link)]);
    for (const name of names)
      if (name !== undefined) count.set(name, (count.get(name) ?? 0) + 1);
  }
  claims.set(host.dependencies, { field: host.linkIdField, count });
  return count;
}

/** Says once that a name is shared, so it names neither link. */
function handleSharedId(host: WarGanttChart, id: string): void {
  const seen = warned.get(host) ?? new Set<string>();
  warned.set(host, seen);
  if (seen.has(id)) return;
  seen.add(id);
  devWarn(
    'war-gantt-chart',
    `two links are named "${id}": each is known as "from-to" instead.`,
  );
}

/**
 * The id a dependency gives in `linkIdField`. Without one, or when another link
 * answers to it too, `from-to`, with a `-` inside a task id written `%2D`.
 */
export function getLinkId(
  host: WarGanttChart,
  link: WarGanttDependency,
): string {
  const own = getOwnId(host, link);
  if (own === undefined) return formatPair(link);
  if ((getClaims(host).get(own) ?? 0) < 2) return own;
  handleSharedId(host, own);
  return formatPair(link);
}

/** A dependency with `source` and `target` too, as callbacks receive it. */
export const formatLink = (link: WarGanttDependency): WarGanttLink => ({
  ...link,
  source: link.from,
  target: link.to,
});
