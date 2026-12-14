export interface RemoteGroupingServerCaps {
  readonly serverAggregates?: boolean;
  readonly serverSortByAggregate?: boolean;
  readonly serverExport?: boolean;
  /** The server refreshes group counts after deltas. */
  readonly liveCounts?: boolean;
}

export interface RemoteGroupingLimit {
  readonly code:
    | 'aggregates'
    | 'stale-counts'
    | 'aggregate-sort'
    | 'group-selection'
    | 'collapsed-export';
  readonly message: string;
  /** True when the grid cannot work around it and the server must help. */
  readonly needsServer: boolean;
}

export function describeRemoteGroupingLimits(
  caps: RemoteGroupingServerCaps = {},
): RemoteGroupingLimit[] {
  const out: RemoteGroupingLimit[] = [
    {
      code: 'group-selection',
      message:
        'Selecting a group cannot list unloaded children, so the selection is kept as a group descriptor.',
      needsServer: false,
    },
  ];
  if (!caps.serverAggregates)
    out.push({
      code: 'aggregates',
      message:
        'Aggregates are computed by the server. Without it group rows show no totals.',
      needsServer: true,
    });
  if (!caps.liveCounts)
    out.push({
      code: 'stale-counts',
      message:
        'Group counts can be stale after deltas until the next group refresh.',
      needsServer: false,
    });
  if (!caps.serverSortByAggregate)
    out.push({
      code: 'aggregate-sort',
      message: 'Sorting groups by an aggregate needs server support.',
      needsServer: true,
    });
  if (!caps.serverExport)
    out.push({
      code: 'collapsed-export',
      message:
        'Exporting collapsed groups needs a server export, because their rows are not loaded.',
      needsServer: true,
    });
  return out;
}

export interface RemoteGroupSelection {
  readonly mode: 'ids' | 'group-descriptor';
  readonly groupKeys: readonly string[];
  readonly ids: readonly string[];
  /** Rows the server holds that the grid cannot list. */
  readonly unloaded: number;
}

/** A fully loaded group lists its ids. Otherwise the selection is the descriptor with the loaded ids. */
export function planRemoteGroupSelection(
  groupKeys: readonly string[],
  count: number,
  loadedIds: readonly string[],
): RemoteGroupSelection {
  const unloaded = Math.max(0, count - loadedIds.length);
  return unloaded === 0
    ? { mode: 'ids', groupKeys, ids: loadedIds, unloaded: 0 }
    : { mode: 'group-descriptor', groupKeys, ids: loadedIds, unloaded };
}
