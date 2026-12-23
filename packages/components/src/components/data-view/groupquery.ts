/** Group listing and expansion of the data view; travels with the local grouping code. */
import type { DataViewHost } from './data-view-host.js';
import type { WarDataViewGroupContext } from './types.js';
import type { WarDataViewGroupInfo } from './grouping.js';
import { dataViewFeatures as F } from './features.js';

/** The local groups of the visible items, ready to draw. */
export function getLocalGroups(host: DataViewHost): WarDataViewGroupContext[] {
  const tree = computeGroupTree(host);
  return tree
    ? (F.flattenGroups?.(
        tree,
        (k) => host.toggleLocalGroup(k),
        (g) => !!F.isGroupCollapsed?.(host, g),
        host.groupOptions,
      ) ?? [])
    : [];
}
/** The tree of the visible items by groupBy; null when the list is not grouped here. */
export function computeGroupTree(
  host: DataViewHost,
): ReturnType<NonNullable<typeof F.groupTreeFor>> | null {
  if (!host.groupBy || host.grouped || !F.groupTreeFor) return null;
  return F.groupTreeFor(host, host.visible(), {
    ...host.groupOptions,
    groupBy: host.groupBy,
    groupHeaderLabel: host.groupHeaderLabel,
    groupKeyEquals: host.groupKeyEquals,
    maxGroupDepth: host.maxGroupDepth,
  });
}
/** Every group key and count in rendered order. */
export function getGroups(host: DataViewHost): WarDataViewGroupInfo[] {
  const tree = computeGroupTree(host);
  return tree ? (F.listGroups?.(tree) ?? []) : [];
}
/** Emits groups-change, and aggregates-change, when the groups differ from the ones seen. */
export function emitGroups(host: DataViewHost): void {
  const groups = host.getGroups();
  const signature = F.groupsSignature?.(groups) ?? '';
  if (signature === host.groupsSeen) return;
  host.groupsSeen = signature;
  host.emit('groups-change', { groups });
  if (groups.some((g) => g.aggregates))
    host.emit('aggregates-change', {
      aggregates: Object.fromEntries(
        groups.map((g) => [g.key, g.aggregates ?? {}]),
      ),
    });
}
/** Opens, closes or toggles the named groups, or all of one level. */
export function setGroups(
  host: DataViewHost,
  keyPaths: string[][] | undefined,
  mode: boolean | 'toggle',
  source: 'user' | 'api',
  level?: number,
): void {
  const wanted = keyPaths?.map((p) => F.groupKeyOf?.(p));
  F.setGroupsExpanded?.(
    host,
    host
      .getGroups()
      .filter((g) =>
        wanted ? wanted.includes(g.key) : level == null || g.level === level,
      ),
    mode,
    source,
  );
}
/** Toggles the group with this key, as a user action. */
export function toggleLocalGroup(host: DataViewHost, key: string): void {
  const group = host.getGroups().find((g) => g.key === key);
  if (group) setGroups(host, [group.keyPath], 'toggle', 'user');
}
