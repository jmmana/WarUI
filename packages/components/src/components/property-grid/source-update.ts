/** `updateSource`: new data from the source, and what it clashes with. */
import { devWarn } from '../../base/dev-warn.js';
import { sourceRenders } from './source-hook.js';
import { renderSourceConflict } from './source-render.js';
import { getAlertRegion } from './async-write.js';
import { updateRebased } from './external.js';
import { applyConflictPolicy } from './history-conflict.js';
import { getRowId, getState, type Edit } from './grid-state.js';
import { isNewKey } from './key-removal.js';
import {
  createNodeCopy,
  createSnapshot,
  getPath,
  isBlockedKey,
  isCopyable,
  isEqual,
  parsePath,
} from './object-path.js';
import { getWrites } from './patch.js';
import { applyChanges, createWritten } from './property-write.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyPath } from './property-grid-types.js';
import type {
  WarPropertySourceConflict,
  WarPropertyUpdateOptions,
} from './source-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The source's side of a property: its value, or that it has no key. */
interface Remote {
  readonly keys: readonly string[];
  readonly value: unknown;
  readonly removed: boolean;
}

interface Clash extends Remote {
  readonly original: unknown;
}

const createCopy = <T>(value: T): T =>
  createSnapshot(value, isCopyable, createNodeCopy);

const open = new WeakMap<WarPropertyGrid, Map<string, Clash>>();

/**
 * The open conflicts. One lasts as long as the mark that keeps its row
 * dirty: accepting, reverting or binding other data ends it.
 */
function getClashes(host: WarPropertyGrid): Map<string, Clash> {
  let found = open.get(host);
  if (!found) open.set(host, (found = new Map<string, Clash>()));
  const { marked } = getState(host);
  for (const [name, clash] of found)
    if (!marked.has(getRowId(clash.keys))) found.delete(name);
  return found;
}

/** The value here: the edit waiting for `apply()`, else the stored one. */
function getLocal(host: WarPropertyGrid, keys: readonly string[]): unknown {
  const { pending, targets } = getState(host);
  const waiting = pending.get(getRowId(keys));
  return waiting ? waiting.value : getPath(targets[0], keys);
}

/** True when the key is there in the object. */
const hasKey = (target: object, keys: readonly string[]): boolean =>
  !isNewKey(target, keys);

/** The edit that puts the source's side of a property in place. */
function createEdit(target: object, { keys, value, removed }: Remote): Edit {
  const before = [getPath(target, keys)];
  if (removed) return { path: keys, before, after: [undefined], removed };
  const added = isNewKey(target, keys);
  return {
    path: keys,
    before,
    after: [createCopy(value)],
    ...(added && { added: [true] }),
  };
}

/** The source's values become the clean ones at these paths. */
function applyBaseline(
  host: WarPropertyGrid,
  accepted: readonly Remote[],
): void {
  if (!accepted.length) return;
  const state = getState(host);
  state.baselines = state.baselines.map((baseline) => {
    const edits = accepted.map((one) => createEdit(baseline, one));
    return createWritten(baseline, edits, 0, false, false);
  });
  state.saved = undefined;
  updateRebased(host);
}

/** Writes what the source says; the undo steps see it as `refresh` would. */
function applyRemote(context: GridContext, edits: readonly Edit[]): void {
  applyChanges(context, edits, 'external', undefined, 'tell');
  applyConflictPolicy(
    context.host,
    edits.map((edit) => edit.path),
  );
}

/** Forgets one conflict, and the mark that kept the row dirty. */
function handleClosed(host: WarPropertyGrid, name: string): void {
  const clashes = getClashes(host);
  const clash = clashes.get(name);
  if (!clash) return;
  getState(host).marked.delete(getRowId(clash.keys));
  clashes.delete(name);
}

/** What the source changed, sorted into silent writes and conflicts. */
function getPlan(host: WarPropertyGrid, data: object, isKeeping: boolean) {
  const [baseline] = getState(host).baselines;
  const [target] = getState(host).targets;
  const accepted: Remote[] = [];
  const silent: Remote[] = [];
  const clashes: Clash[] = [];
  for (const { path: keys, removed } of getWrites(baseline!, data)) {
    if (keys.some(isBlockedKey)) continue;
    const value = removed ? undefined : getPath(data, keys);
    const remote = { keys, value, removed };
    const local = getLocal(host, keys);
    const original = getPath(baseline, keys);
    const isSame = isEqual(local, value) && removed !== hasKey(target!, keys);
    if (!isSame && isEqual(local, original)) silent.push(remote);
    if (isSame || isKeeping || isEqual(local, original)) accepted.push(remote);
    else clashes.push({ ...remote, original: createCopy(original) });
  }
  return { accepted, silent, clashes };
}

/** Keeps the new conflicts, marks their rows and says them at once. */
function emitClashes(context: GridContext, found: readonly Clash[]): void {
  const { host } = context;
  const clashes = getClashes(host);
  for (const clash of found) {
    const name = clash.keys.join('.');
    getState(host).marked.add(getRowId(clash.keys));
    clashes.set(name, clash);
    context.emit('conflict', {
      path: name,
      original: createCopy(clash.original),
      local: createCopy(getLocal(host, clash.keys)),
      remote: createCopy(clash.value),
    });
  }
  if (!found.length) return;
  const count = clashes.size;
  getAlertRegion(host).announce(
    context.text('propertyGridSourceConflicts', { count }),
  );
}

/** Takes the new data without losing what was edited here. */
export function applySource(
  context: GridContext,
  data: object,
  { policy = 'rebaseClean' }: WarPropertyUpdateOptions = {},
): boolean {
  const { host } = context;
  const state = getState(host);
  if (typeof data !== 'object' || data === null) return false;
  if (state.targets.length !== 1) {
    devWarn(host.localName, 'updateSource: it takes one bound object.');
    return false;
  }
  if (policy === 'replaceAll') {
    host.value = data;
    return true;
  }
  const plan = getPlan(host, data, policy === 'keepLocal');
  sourceRenders.set(host, renderSourceConflict);
  // What the source no longer changes is no conflict any more.
  for (const name of [...getClashes(host).keys()]) handleClosed(host, name);
  const [target] = state.targets;
  const edits = plan.silent.map((one) => createEdit(target!, one));
  for (const { path } of edits) state.drafts.delete(getRowId(path));
  if (edits.length) applyRemote(context, edits);
  applyBaseline(host, plan.accepted);
  emitClashes(context, plan.clashes);
  host.requestUpdate();
  return true;
}

/** One open conflict; one the value here has caught up with resolves. */
export function getClash(
  host: WarPropertyGrid,
  name: string,
): WarPropertySourceConflict | undefined {
  const clash = getClashes(host).get(name);
  if (!clash) return undefined;
  const { keys, value, removed, original } = clash;
  const local = getLocal(host, keys);
  const [target] = getState(host).targets;
  if (isEqual(local, value) && removed !== hasKey(target!, keys)) {
    handleClosed(host, name);
    applyBaseline(host, [clash]);
    return undefined;
  }
  const copies = { local: createCopy(local), remote: createCopy(value) };
  return { path: name, original: createCopy(original), ...copies };
}

/** The conflicts nobody has resolved yet. */
export const getConflicts = (
  host: WarPropertyGrid,
): readonly WarPropertySourceConflict[] =>
  [...getClashes(host).keys()].flatMap((name) => getClash(host, name) ?? []);

/** Keeps the value here or takes the source's; false without a conflict. */
export function applySourceResolution(
  context: GridContext,
  path: string | WarPropertyPath,
  side: 'local' | 'remote',
): boolean {
  const { host } = context;
  const keys = parsePath(path, host.pathSyntax);
  const name = keys?.join('.') ?? '';
  const clash = getClashes(host).get(name);
  if (!clash) return false;
  const state = getState(host);
  handleClosed(host, name);
  if (side === 'remote') {
    const id = getRowId(clash.keys);
    state.pending.delete(id);
    state.drafts.delete(id);
    const edit = createEdit(state.targets[0]!, clash);
    applyRemote(context, [edit]);
  }
  applyBaseline(host, [clash]);
  host.requestUpdate();
  return true;
}
