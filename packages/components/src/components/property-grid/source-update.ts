/** `updateSource`: new data from the source, and what it clashes with. */
import { devWarn } from '../../base/dev-warn.js';
import { sourceHooks } from './source-hook.js';
import type { Clash } from './mark-set.js';
import { renderSourceConflict } from './source-render.js';
import { getAlertRegion } from './async-write.js';
import { updateRebased } from './external.js';
import { applyReplacement } from './guard.js';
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

const createCopy = <T>(value: T): T =>
  createSnapshot(value, isCopyable, createNodeCopy);

/** The open conflicts by row id. */
const getClashes = (host: WarPropertyGrid): Map<string, Clash> =>
  getState(host).marked.clashes;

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
function handleClosed(host: WarPropertyGrid, id: string): void {
  if (getClashes(host).delete(id)) getState(host).marked.delete(id);
}

/** Puts the source's side in place: written, and taken as the clean one. */
function applyTheirs(context: GridContext, clash: Clash): void {
  const { host } = context;
  const state = getState(host);
  const id = getRowId(clash.keys);
  handleClosed(host, id);
  state.pending.delete(id);
  state.drafts.delete(id);
  applyRemote(context, [createEdit(state.targets[0]!, clash)]);
  applyBaseline(host, [clash]);
}

/** True when the value here and the source's are the same. */
function isMet(host: WarPropertyGrid, clash: Clash): boolean {
  const [target] = getState(host).targets;
  const local = getLocal(host, clash.keys);
  return (
    isEqual(local, clash.value) && clash.removed !== hasKey(target!, clash.keys)
  );
}

/** True when the edit is gone: the original is back and nobody chose it. */
function isDropped(host: WarPropertyGrid, clash: Clash): boolean {
  const state = getState(host);
  const [baseline] = state.baselines;
  const [target] = state.targets;
  const isOriginal =
    isEqual(getLocal(host, clash.keys), getPath(baseline, clash.keys)) &&
    hasKey(target!, clash.keys) === hasKey(baseline!, clash.keys);
  // A value of its own again: a reset no longer speaks for this row.
  if (!isOriginal) clash.isHeld = false;
  return isOriginal && !clash.isHeld;
}

/**
 * Before a draw: a conflict whose two values met ends, one whose edit was
 * dropped takes the source's value, and the others keep their row dirty.
 */
function updateClashes(context: GridContext): void {
  const { host } = context;
  const state = getState(host);
  if (state.batch) return;
  for (const [id, clash] of getClashes(host)) {
    if (isMet(host, clash)) {
      handleClosed(host, id);
      applyBaseline(host, [clash]);
    } else if (isDropped(host, clash)) applyTheirs(context, clash);
    else state.marked.add(id);
  }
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
    const isHeld = getClashes(host).get(getRowId(keys))?.isHeld ?? false;
    const isClean = !isHeld && isEqual(local, original);
    if (!isSame && isClean) silent.push(remote);
    if (isSame || isKeeping || isClean) accepted.push(remote);
    else clashes.push({ ...remote, original: createCopy(original), isHeld });
  }
  return { accepted, silent, clashes };
}

/** Keeps the new conflicts, marks their rows and says them at once. */
function emitClashes(context: GridContext, found: readonly Clash[]): void {
  const { host } = context;
  const clashes = getClashes(host);
  for (const clash of found) {
    const id = getRowId(clash.keys);
    getState(host).marked.add(id);
    clashes.set(id, clash);
    context.emit('conflict', {
      path: clash.keys.join('.'),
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
): boolean | Promise<boolean> {
  const { host } = context;
  const state = getState(host);
  if (typeof data !== 'object' || data === null) return false;
  if (state.targets.length !== 1) {
    devWarn(host.localName, 'updateSource: it takes one bound object.');
    return false;
  }
  if (policy === 'replaceAll') return applyReplacement(context, data);
  const plan = getPlan(host, data, policy === 'keepLocal');
  sourceHooks.set(host, {
    render: renderSourceConflict,
    update: () => updateClashes(context),
  });
  // What the source no longer changes is no conflict any more.
  for (const id of [...getClashes(host).keys()]) handleClosed(host, id);
  const [target] = state.targets;
  const edits = plan.silent.map((one) => createEdit(target!, one));
  for (const { path } of edits) state.drafts.delete(getRowId(path));
  if (edits.length) applyRemote(context, edits);
  applyBaseline(host, plan.accepted);
  emitClashes(context, plan.clashes);
  host.requestUpdate();
  return true;
}

/** A conflict as the app sees it, with copies of its values. */
function createReport(
  host: WarPropertyGrid,
  { keys, value, original }: Clash,
): WarPropertySourceConflict {
  const local = createCopy(getLocal(host, keys));
  const copies = { original: createCopy(original), local };
  return { path: keys.join('.'), ...copies, remote: createCopy(value) };
}

/** The open conflict of one row; reading it changes nothing. */
export function getClash(
  host: WarPropertyGrid,
  keys: readonly string[],
): WarPropertySourceConflict | undefined {
  const clash = getClashes(host).get(getRowId(keys));
  return clash && createReport(host, clash);
}

/** The conflicts nobody has resolved yet. */
export function getConflicts(
  host: WarPropertyGrid,
): readonly WarPropertySourceConflict[] {
  sourceHooks.get(host)?.update();
  return [...getClashes(host).values()].map((one) => createReport(host, one));
}

/** The conflict a path names: by its keys, else by the text it was told as. */
function getNamedClash(
  host: WarPropertyGrid,
  path: string | WarPropertyPath,
): Clash | undefined {
  const keys = parsePath(path, host.pathSyntax);
  const found = keys && getClashes(host).get(getRowId(keys));
  if (found || typeof path !== 'string') return found;
  return [...getClashes(host).values()].find(
    (one) => one.keys.join('.') === path,
  );
}

/** Keeps the value here or takes the source's; false without a conflict. */
export function applySourceResolution(
  context: GridContext,
  path: string | WarPropertyPath,
  side: 'local' | 'remote',
): boolean {
  const { host } = context;
  updateClashes(context);
  const clash = getNamedClash(host, path);
  if (!clash) return false;
  if (side === 'remote') applyTheirs(context, clash);
  else {
    handleClosed(host, getRowId(clash.keys));
    applyBaseline(host, [clash]);
  }
  host.requestUpdate();
  return true;
}
