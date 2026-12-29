/** The query of a board whose server searches, filters and sorts. */
import type { KanbanQuery } from './data-types.js';
import type { KanbanHost } from './kanban-host.js';

/** The query in use when the app does not hold it. */
export const appliedQueries = new WeakMap<KanbanHost, KanbanQuery>();

/** Returns what the server is asked, or undefined when the board filters what it has. */
export function getServerQuery(host: KanbanHost): KanbanQuery | undefined {
  if (host.queryMode !== 'server') return undefined;
  return host.query ?? appliedQueries.get(host) ?? host.defaultQuery ?? {};
}

/** Tells whether cards are sorted by something other than their own order. */
export function isSortLocked(host: KanbanHost): boolean {
  const field = (getServerQuery(host) ?? host.query)?.sort?.field;
  return field !== undefined && field !== 'rank' && field !== 'order';
}
