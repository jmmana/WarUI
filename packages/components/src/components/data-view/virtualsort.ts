/**
 * A large list sorted here is sorted in turns, so the page keeps drawing and taking input
 * (DATA-A06-F20). The order on screen stays until the new one is ready, and a newer sort,
 * a filter or new data gives up the run.
 */
import type { DataViewHost } from './data-view-host.js';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewItem, WarDataViewKey } from './types.js';

/** Above this many rows one sort call would hold the page too long. */
const LARGE_ROWS = 50_000;

type Entry = [WarDataViewKey, WarDataViewItem];
interface Run {
  mark: unknown[];
  shown: Entry[];
}

const runs = new WeakMap<object, Run>();
const revisions = new WeakMap<object, number>();
/** Thrown into a run that a newer state has replaced. */
const GIVEN_UP = new Error('a newer state replaced this sort');

/** Notes that items changed where they are, so a kept order is sorted again. */
function setItemsChanged(host: object): void {
  revisions.set(host, (revisions.get(host) ?? 0) + 1);
}

/** Whether nothing but the sort decides which rows show and in which order. */
function isPlainLargeSort(host: DataViewHost): boolean {
  return (
    host.keyed.size >= LARGE_ROWS &&
    host.sortDescriptors.length > 0 &&
    host.mode !== 'server' &&
    !host.remoteOperations.sort &&
    Array.isArray(host.data) &&
    !host.treeData &&
    !host.groupDescriptors.length &&
    !host.facets.length &&
    !host.filter &&
    !host.filterExpression &&
    !host.searchText &&
    !host.compare
  );
}

/** The order shown before, with the items as they are now; without one, the data order. */
function getHeldOrder(host: DataViewHost, before: Run | undefined, isSameData: boolean): Entry[] {
  if (!before) return [...host.keyed];
  if (isSameData) return before.shown;
  const held: Entry[] = [];
  const left = new Map(host.keyed);
  for (const [key] of before.shown) {
    const item = left.get(key);
    if (item === undefined) continue;
    held.push([key, item]);
    left.delete(key);
  }
  for (const entry of left) held.push(entry);
  return held;
}

/** The rows of the list by the sort it has now, gathered and sorted a turn at a time. */
async function getSortedEntries(host: DataViewHost, check: () => void): Promise<Entry[]> {
  const [{ createScopeSteps }, { handleSlicedSteps, createMappedSteps }] = await Promise.all([
    import('./exportsort.js'),
    import('./exportsteps.js'),
  ]);
  const keys = new Map<WarDataViewItem, WarDataViewKey>();
  const entries = host.keyed.entries();
  const steps = (function* () {
    let count = 0;
    for (const [key, item] of entries) {
      keys.set(item, key);
      if (++count % 1000 === 0) yield;
    }
    const sorted = yield* createScopeSteps(host, 'all');
    const kept = yield* createMappedSteps(sorted, (item) => [keys.get(item), item] as const);
    return kept.filter((entry): entry is Entry => entry[0] !== undefined);
  })();
  return handleSlicedSteps(steps, check);
}

/** Sorts in turns and redraws with the new order, unless the run is replaced on the way. */
async function handleSortTurns(host: DataViewHost, run: Run): Promise<void> {
  const check = (): void => {
    if (runs.get(host) !== run || !host.isConnected) throw GIVEN_UP;
  };
  host.setAttribute('aria-busy', 'true');
  try {
    run.shown = await getSortedEntries(host, check);
    host.removeAttribute('aria-busy');
    host.requestUpdate();
  } catch (error) {
    if (!runs.has(host)) host.removeAttribute('aria-busy');
    if (error !== GIVEN_UP) throw error;
  }
}

/** The rows of a large sorted list, or nothing when the list is not one. */
export function getLargeSorted(host: DataViewHost): Entry[] | undefined {
  if (!isPlainLargeSort(host)) {
    runs.delete(host);
    return undefined;
  }
  const mark = [
    host.rows,
    revisions.get(host),
    JSON.stringify(host.sortDescriptors),
    host.sortOptions,
    host.collation,
  ];
  let run = runs.get(host);
  if (!run || run.mark.some((part, at) => part !== mark[at])) {
    const isSameData = run?.mark[0] === mark[0] && run?.mark[1] === mark[1];
    run = { mark, shown: getHeldOrder(host, run, isSameData) };
    runs.set(host, run);
    void handleSortTurns(host, run);
  }
  // Rows still being created are placed by the ordinary way.
  if ((dataViewFeatures.applyDrafts?.(host, [], run.shown) ?? run.shown) !== run.shown) return undefined;
  return host.paging ? (dataViewFeatures.pageSlice?.(host as never, run.shown) ?? run.shown) : run.shown;
}

registerDataViewFeatures({ getLargeSorted, setItemsChanged });
