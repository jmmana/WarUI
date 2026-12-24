/** What the bus says about the rows: how many, their sums by group, and the active one. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { dataViewFeatures } from './features.js';
import { getPagedEntries } from './paging-state.js';
import type { WarDataViewAggregatesRequest } from './statebus.js';

type Key = string | number;
type Host = any;
type Entry = [Key, any];

export interface WarDataViewRows {
  /** Every row that passes the filters and the search, over all pages. */
  entries: Entry[];
  /** How many there are at the source, and where these start. */
  total: number;
  offset: number;
  /** The source holds more rows than are here. */
  isPartial: boolean;
}

/** The filtered rows, and how much of the source they are. */
export function getBusRows(host: Host): WarDataViewRows {
  const shown = host.visible() as Entry[];
  const entries = (host.paging ? (getPagedEntries(host) as Entry[] | undefined) : undefined) ?? shown;
  const isRemote = host.mode === 'server' || !!host.paging?.load || !!host.paging?.controlled;
  const info = isRemote ? dataViewFeatures.getPageInfo?.(host) : undefined;
  const known = Math.max(info?.total ?? 0, isRemote ? (host.paging?.totalCount ?? 0) : 0);
  const total = Math.max(known, entries.length);
  const offset = info && total > entries.length ? (info.page - 1) * info.pageSize : 0;
  return { entries, total, offset, isPartial: total > entries.length };
}

/** One measure of one group; a group with no numbers has no smallest or largest. */
function computeMeasure(items: any[], field: string, op: string): number | null {
  if (op === 'count') return items.length;
  const values = items.map((item) => Number(item[field])).filter(Number.isFinite);
  const sum = values.reduce((total, value) => total + value, 0);
  if (op === 'sum') return sum;
  if (op === 'avg') return values.length ? sum / values.length : 0;
  if (!values.length) return null;
  const pick = op === 'min' ? Math.min : Math.max;
  return values.reduce((found, value) => pick(found, value));
}

/** The measures of each group; rows without a value make the group `null`. */
export function getBusGroups(entries: Entry[], request: WarDataViewAggregatesRequest): unknown[] {
  const groups = new Map<string | null, any[]>();
  for (const [, item] of entries) {
    const value = item[request.groupBy];
    const group = value === null || value === undefined ? null : String(value);
    const items = groups.get(group);
    if (items) items.push(item);
    else groups.set(group, [item]);
  }
  return [...groups].map(([group, items]) => ({
    group,
    count: items.length,
    ...Object.fromEntries(
      request.measures.map(({ field, op }) => [`${op}:${field}`, computeMeasure(items, field, op)]),
    ),
  }));
}

/** The payload of `view:activeItem`: the item and where it stands among the rows. */
export function getBusActive(host: Host, rows: WarDataViewRows, wanted: Key[], source: string) {
  const at = wanted
    .map((key) => rows.entries.findIndex(([entry]) => entry === key))
    .find((index) => index >= 0);
  const key = at === undefined ? undefined : rows.entries[at]![0];
  const position = at === undefined ? 0 : rows.offset + at + 1;
  return {
    key,
    item: key === undefined ? undefined : host.getItemByKey(key),
    source,
    position,
    total: rows.total,
    hasNext: position < rows.total,
    hasPrevious: position > 1,
    ...(source === 'selection' ? { selectedCount: wanted.length } : {}),
  };
}
