/**
 * The rows of a whole scope in the current sort, a few at a time: short runs are sorted and
 * then merged, with a chance to pause in between. The order is the one `sortEntries` gives,
 * ties included.
 */
import { getScopeItems, type Host } from './exportdata-csv.js';
import { dataViewFeatures } from './features.js';
import { createMappedSteps, type WarDataViewSteps } from './exportsteps.js';
import type { WarDataViewItem } from './types.js';

type Entry = [number, WarDataViewItem];
type Sort = (entries: Entry[]) => Entry[];

/** Rows sorted in one go. */
const RUN_ROWS = 1000;
/** Rows merged between two chances to pause. */
const MERGE_ROWS = 500;

/** Two sorted runs as one; of equal rows the one from the first run stays first. */
function* createMergedSteps(
  first: Entry[],
  second: Entry[],
  sort: Sort,
): WarDataViewSteps<Entry[]> {
  const merged: Entry[] = [];
  const pair = new Array<Entry>(2);
  let a = 0;
  let b = 0;
  while (a < first.length && b < second.length) {
    pair[0] = first[a]!;
    pair[1] = second[b]!;
    merged.push(sort(pair)[0] === second[b] ? second[b++]! : first[a++]!);
    if (merged.length % MERGE_ROWS === 0) yield;
  }
  for (; a < first.length; a++) merged.push(first[a]!);
  for (; b < second.length; b++) merged.push(second[b]!);
  return merged;
}

/** The rows of a scope as they are; a long selection is looked up a few keys at a time. */
function* createUnsortedSteps(host: Host, scope: string): WarDataViewSteps<WarDataViewItem[]> {
  if (scope !== 'selection') return getScopeItems(host, scope, true);
  const found = yield* createMappedSteps(host.selectedKeys, (key) => host.getItemByKey(key));
  return found.filter((item): item is WarDataViewItem => item !== undefined);
}

/** A stable merge sort of the rows of a scope by the sort the list has now. */
function* createSortedSteps(host: Host, scope: string): WarDataViewSteps<WarDataViewItem[]> {
  // The sort as it is now, whatever is done to the list while the rows are gathered.
  const frozen = Object.create(host, {
    sortDescriptors: { value: [...host.sortDescriptors] },
  }) as never;
  const sort: Sort = (entries) =>
    (dataViewFeatures.sortEntries?.(frozen, entries) ?? entries) as Entry[];
  const items = yield* createUnsortedSteps(host, scope);
  yield;
  let runs: Entry[][] = [];
  for (let start = 0; start < items.length; start += RUN_ROWS) {
    const run = items
      .slice(start, start + RUN_ROWS)
      .map((item): Entry => [0, item]);
    runs.push(sort(run));
    yield;
  }
  while (runs.length > 1) {
    const next: Entry[][] = [];
    for (let at = 0; at < runs.length; at += 2)
      next.push(
        at + 1 < runs.length
          ? yield* createMergedSteps(runs[at]!, runs[at + 1]!, sort)
          : runs[at]!,
      );
    runs = next;
  }
  return (runs[0] ?? []).map(([, item]) => item);
}

/** `getScopeItems`, in steps when the scope has to be sorted here. */
export function* createScopeSteps(
  host: Host,
  scope: string,
  isAsGiven?: boolean,
): WarDataViewSteps<WarDataViewItem[]> {
  const isSorted =
    scope === 'selection' || (scope === 'all' && Array.isArray(host.data));
  if (!isSorted) {
    const items = getScopeItems(host, scope, isAsGiven);
    // Reading the view filters every row at once: the first slice gets its own turn.
    yield;
    return items;
  }
  if (isAsGiven || !host.sortDescriptors?.length) return yield* createUnsortedSteps(host, scope);
  return yield* createSortedSteps(host, scope);
}
