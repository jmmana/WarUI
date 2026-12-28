/** Dirty state, diffs, and telling the host when states flip. */
import {
  getKeyOrder,
  formatDotPaths,
  getNonDefaultKeys,
  getDrawnRows,
  hasAnyDefault,
} from './defaults.js';
import { hasComparers, isDifferent, isSameValue } from './compare.js';
import { closeStaleGroup } from './history.js';
import { emitHistory } from './history-events.js';
import { applyHistoryLimit } from './history-limit.js';
import { closeMerge } from './history-merge.js';
import { getRowId, getState } from './grid-state.js';
import {
  createSnapshot,
  createNodeCopy,
  getPath,
  isCopyable,
  isEqual,
  isObjectLike,
  resolveKey,
} from './object-path.js';
import {
  createDirtyPaths,
  createJsonPatch,
  createMergePatch,
  computeDifferences,
} from './diff.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/**
 * True when an edited object differs from its clean copy, or the history is
 * not where it was at the last save.
 */
export function isDirty(host: WarPropertyGrid): boolean {
  const { targets, baselines, saved, past, marked } = getState(host);
  if (marked.size) return true;
  if (saved && (saved.isLost || saved.step !== past.at(-1))) return true;
  const counted = hasComparers(host);
  return targets.some((target, i) =>
    counted
      ? !isSameValue(host, [], {}, target, baselines[i])
      : !isEqual(target, baselines[i]),
  );
}

/** How many edits wait for `apply()`. */
export const getPendingCount = (host: WarPropertyGrid): number =>
  getState(host).pending.size;

/** What differs in the (first) edited object. */
const computeDirty = (host: WarPropertyGrid) => {
  const { targets, baselines } = getState(host);
  return computeDifferences(baselines[0], targets[0]);
};

/** A key that came or went counts; else its values decide. */
function isCountedPath(
  host: WarPropertyGrid,
  path: readonly string[],
): boolean {
  const { targets, baselines } = getState(host);
  const pair = [baselines[0]!, targets[0]!] as const;
  const [had, has] = pair.map((object) => {
    const parent = getPath(object, path.slice(0, -1));
    return isObjectLike(parent) && Object.hasOwn(parent, path.at(-1)!);
  });
  return had !== has || isDifferent(host, pair, path);
}

/** What differs from the clean copy and counts as a change. */
export function getCountedDifferences(host: WarPropertyGrid) {
  const found = computeDirty(host);
  return hasComparers(host)
    ? found.filter(({ path }) => isCountedPath(host, path))
    : found;
}

/** The keys that differ from the clean copy, and the marked ones, sorted. */
export function getChangedKeys(host: WarPropertyGrid): (string | symbol)[][] {
  const found = createDirtyPaths(getCountedDifferences(host));
  const known = new Set(found.map((path) => path.map(String).join('\n')));
  for (const id of getState(host).marked) {
    const keys = (JSON.parse(id) as string[]).map(resolveKey);
    if (!known.has(keys.map(String).join('\n'))) found.push(keys);
  }
  return found.sort(getKeyOrder);
}

/** The paths and everything above them, each once, sorted. */
function createWithAncestors(paths: readonly (string | symbol)[][]) {
  const found = new Map<string, (string | symbol)[]>();
  for (const path of paths)
    path.forEach((_, end) => {
      const to = path.slice(0, end + 1);
      found.set(to.map(String).join('\n'), to);
    });
  return [...found.values()].sort(getKeyOrder);
}

/** The paths that differ, as lists of keys or, asked, as dot text. */
export function getDirtyPaths(
  host: WarPropertyGrid,
  options?: {
    readonly format?: 'dot';
    readonly includeAncestors?: boolean;
    readonly perObject?: boolean;
  },
) {
  const format = (keys: (string | symbol)[][]) => {
    const all = options?.includeAncestors ? createWithAncestors(keys) : keys;
    return options?.format === 'dot' ? formatDotPaths(all) : all;
  };
  const found = getChangedKeys(host);
  if (!options?.perObject) return format(found);
  const { targets, baselines, marked } = getState(host);
  return targets.map((target, i) =>
    format(
      found.filter(
        (keys) =>
          marked.has(getRowId(keys.map(String))) ||
          isDifferent(host, [baselines[i]!, target], keys.map(String)),
      ),
    ),
  );
}

/** The paths of the rows that are not at their default. */
export function getNonDefaultPaths(
  host: WarPropertyGrid,
  options?: { readonly format?: 'dot' },
) {
  const found = getNonDefaultKeys(host);
  return options?.format === 'dot'
    ? formatDotPaths(found)
    : found.map((path) => path.map(resolveKey));
}

/** The differences in the asked format. */
export function getDiff(
  host: WarPropertyGrid,
  format: 'paths' | 'jsonPatch' | 'mergePatch' = 'paths',
): unknown {
  if (format === 'paths') return getChangedKeys(host);
  if (format === 'jsonPatch') return createJsonPatch(computeDirty(host));
  const { targets, baselines } = getState(host);
  return createMergePatch(baselines[0], targets[0]);
}

/** Takes the objects as they are now as the clean ones. */
export function updateBaseline(host: WarPropertyGrid): void {
  const state = getState(host);
  state.baselines = state.targets.map((target) =>
    createSnapshot(target, isCopyable, createNodeCopy),
  );
  // Comparing values from here on: a save point and the marks end.
  state.saved = undefined;
  state.marked.clear();
  host.requestUpdate();
}

/** From now on `isDirty` also follows the place in the history. */
export function setSavePoint(host: WarPropertyGrid): void {
  // Later edits make steps of their own, not part of the saved one.
  closeMerge(host);
  const state = getState(host);
  state.saved = { step: state.past.at(-1) };
}

const emitEvent = (host: WarPropertyGrid, name: string, detail: object) =>
  host.dispatchEvent(
    new CustomEvent(name, { detail, bubbles: true, composed: true }),
  );

/** Says which dirty paths and which non-default states are new. */
function emitPathReports(host: WarPropertyGrid, dirty: boolean): void {
  const { told } = getState(host);
  if (host.trackDirty !== false && (dirty || told.paths !== '[]')) {
    const paths = formatDotPaths(getChangedKeys(host));
    const text = JSON.stringify(paths);
    if (told.paths !== text) {
      told.paths = text;
      emitEvent(host, 'war-dirty-paths-change', { paths });
    }
  }
  if (!hasAnyDefault(host)) return;
  const found = getNonDefaultKeys(host, getDrawnRows(host));
  const now = new Set(found.map((path) => getRowId(path)));
  const before = told.nonDefault;
  told.nonDefault = now;
  // The first look is where things start, not a change.
  if (!before) return;
  for (const id of new Set([...before, ...now]))
    if (before.has(id) !== now.has(id))
      emitEvent(host, 'war-non-default-change', {
        path: formatDotPaths([JSON.parse(id) as string[]])[0],
        nonDefault: now.has(id),
      });
}

/** Calls the `on…Change` of what flipped since the last render. */
export function emitReports(host: WarPropertyGrid): void {
  closeStaleGroup(host);
  const state = getState(host);
  const { told } = state;
  const pending = state.pending.size > 0;
  if (told.pending !== pending) {
    told.pending = pending;
    host.onPendingChange?.(pending);
  }
  // A runtime limit trims here; other objects or `history: false` empty them.
  const trimmed = applyHistoryLimit(host);
  // Comparing reads every property: a proxy is left alone unless one asks.
  const isAsked = !host.proxyMode || host.onDirtyChange || state.saved;
  const dirty = isAsked ? isDirty(host) : told.dirty;
  if (told.dirty !== dirty) {
    told.dirty = dirty;
    host.onDirtyChange?.(dirty);
    emitEvent(host, 'war-dirty-change', { dirty });
  }
  emitPathReports(host, dirty);
  const counts = `${state.past.length},${state.future.length}`;
  if (trimmed) emitHistory(host, 'evict');
  else if (told.history !== counts) emitHistory(host, 'clear');
}
