/**
 * A large list kept ready (DATA-A06-F20): its rows are gathered once, not on every drawing,
 * and a sort made here runs in turns, so the page keeps drawing and taking input. The order
 * on screen stays until the new one is ready; a newer sort, a filter or new data gives up
 * the run.
 */
import type { DataViewHost } from './data-view-host.js';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import type { WarDataViewItem, WarDataViewKey } from './types.js';

/** From this many rows on, a copy for every drawing or one sort call holds the page. */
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
function isPlainLargeList(host: DataViewHost): boolean {
  return (
    host.keyed.size >= LARGE_ROWS &&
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
  // A list taken out of the page still finishes: nothing would start the run again.
  const check = (): void => {
    if (runs.get(host) !== run) throw GIVEN_UP;
  };
  host.setAttribute('aria-busy', 'true');
  try {
    run.shown = await getSortedEntries(host, check);
    host.removeAttribute('aria-busy');
    host.requestUpdate();
  } catch (error) {
    // A failed run is kept, so drawing does not try it again; a new sort or new data does.
    const current = runs.get(host);
    if (!current || current === run) host.removeAttribute('aria-busy');
    if (error !== GIVEN_UP) console.error('WarDataView sort failed', error);
  }
}

/** What the kept rows depend on. */
function getMark(host: DataViewHost): unknown[] {
  return [
    host.rows,
    revisions.get(host),
    host.keyed.size,
    host.keyField,
    host.fieldMap,
    JSON.stringify(host.sortDescriptors),
    host.sortOptions,
    host.collation,
  ];
}

/** The rows kept for the list as it is now; a change of them starts the sort over. */
function getCurrentRun(host: DataViewHost): Run {
  const mark = getMark(host);
  let run = runs.get(host);
  if (run && !run.mark.some((part, at) => part !== mark[at])) return run;
  const isSorted = host.sortDescriptors.length > 0;
  // The first five parts say which rows there are; the others how they are ordered.
  const isSameRows = !!run && run.mark.slice(0, 5).every((part, at) => part === mark[at]);
  // Only a sort of ours marked the list busy: a load does too, and that mark is not ours.
  const wasSorting = !!run && run.mark[5] !== '[]';
  run = { mark, shown: isSorted ? getHeldOrder(host, run, isSameRows) : [...host.keyed] };
  runs.set(host, run);
  if (isSorted) void handleSortTurns(host, run);
  else if (wasSorting) host.removeAttribute('aria-busy');
  return run;
}

/** The rows of a large plain list, or nothing when the list is not one. */
export function getLargeList(host: DataViewHost): Entry[] | undefined {
  if (!isPlainLargeList(host)) {
    runs.delete(host);
    return undefined;
  }
  const { shown } = getCurrentRun(host);
  // Rows still being created are placed by the ordinary way.
  if ((dataViewFeatures.applyDrafts?.(host, [], shown) ?? shown) !== shown) return undefined;
  host.scores.clear();
  return host.paging ? (dataViewFeatures.pageSlice?.(host as never, shown) ?? shown) : shown;
}

registerDataViewFeatures({ getLargeList, setItemsChanged });
