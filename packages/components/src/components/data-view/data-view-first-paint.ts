/** The first paint while the saved layout or the breakpoint code is on its way. */
import { featureModule, loadFeature } from '../../base/features.js';
import type { DataViewHost } from './data-view-host.js';

/**
 * Holds the first paint until the code that decides the layout is here, so it
 * does not jump. A failed load releases it with the current layout. What the
 * user changes meanwhile is kept over the saved value.
 */
export async function handleFirstPaint(host: DataViewHost): Promise<void> {
  host.persistBefore = [host.layout, host.density, host.gridColumns];
  await Promise.all([
    host.persistLayout ? loadFeature(host, 'persistedLayout') : undefined,
    host.breakpoints ? loadFeature(host, 'breakpoints') : undefined,
  ]);
}

/** Hosts whose grouping code could not download: they keep plain rows. */
const ungroupable = new WeakSet<DataViewHost>();

/** True while a list with `groupBy` set still lacks the code that draws the groups. */
export function isGroupingPending(host: DataViewHost): boolean {
  return (
    !!host.groupBy &&
    !host.grouped &&
    !ungroupable.has(host) &&
    !featureModule(host, 'localGroups')
  );
}

/**
 * Holds a draw until the grouping code arrives, so no row is drawn and then
 * pushed down by a header: a first draw waits, a list on screen keeps its rows.
 */
export async function handleGroupingLoad(host: DataViewHost): Promise<void> {
  if (!(await loadFeature(host, 'localGroups'))) ungroupable.add(host);
}
