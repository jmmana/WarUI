/**
 * `history.perObject` and `history.resetOn`: which steps go with which
 * object. An object is known by the last copy the grid wrote of it.
 */
import { closeMerge } from './history-merge.js';
import { getHistoryOptions } from './history-options.js';
import { getState, type Edit, type GridState } from './grid-state.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The objects a step was taken on; `targets` follows their copies. */
export interface Owner {
  targets: readonly object[];
}

interface Kept {
  past?: Edit[][];
  future?: Edit[][];
  owner?: Owner;
}

/** One level per selected object, so that a selection has one place. */
interface Node extends Kept {
  next?: WeakMap<object, Node>;
}

const trees = new WeakMap<WarPropertyGrid, Node>();
const current = new WeakMap<WarPropertyGrid, Owner>();
const owners = new WeakMap<readonly Edit[], Owner>();

function getNode(host: WarPropertyGrid, targets: readonly object[]): Node {
  let node = trees.get(host);
  if (!node) trees.set(host, (node = {}));
  for (const target of targets) {
    node.next ??= new WeakMap();
    let found = node.next.get(target);
    if (!found) node.next.set(target, (found = {}));
    node = found;
  }
  return node;
}

/** Keeps the steps of the objects left and takes up those of the new ones. */
function applyPerObject(
  host: WarPropertyGrid,
  state: GridState,
  targets: readonly object[],
): void {
  if (state.targets.length) {
    const left = getNode(host, state.targets);
    left.past = state.past;
    left.future = state.future;
  }
  const found = targets.length ? getNode(host, targets) : {};
  const steps = [state.past, state.future, found.past, found.future];
  // Other steps are news even when there are as many.
  if (steps.some((list) => list?.length)) state.told.history = '';
  state.past = found.past ?? [];
  state.future = found.future ?? [];
  found.past = found.future = undefined;
}

/** One list of steps for all objects: each step remembers its own. */
function applyOwners(
  host: WarPropertyGrid,
  state: GridState,
  targets: readonly object[],
): void {
  const owner = current.get(host) ?? { targets: state.targets };
  owner.targets = state.targets;
  for (const step of [...state.past, ...state.future])
    if (!owners.has(step)) owners.set(step, owner);
  getNode(host, state.targets).owner = owner;
  const found = getNode(host, targets).owner ?? { targets };
  found.targets = targets;
  current.set(host, found);
}

/**
 * The bound objects are others. `isCopy` says they are the same document
 * again, as a controlled host hands it back.
 */
export function applySelection(
  host: WarPropertyGrid,
  state: GridState,
  targets: readonly object[],
  isCopy: boolean,
): void {
  const { perObject, resetOn, keepOnReplace, adapter } =
    getHistoryOptions(host);
  // Commands outlive the selection: each knows the objects it was made on.
  if (adapter) {
    if (!isCopy) applyOwners(host, state, targets);
    return;
  }
  if (perObject) {
    // The same document again: what the grid proposed, or a store's snapshot.
    const isSame =
      Boolean(host.store) ||
      host.bindingMode === 'oneWayToSource' ||
      targets.every((target, i) => target === state.proposed[i]);
    if (isCopy && isSame) return;
    closeMerge(host);
    applyPerObject(host, state, targets);
    state.transaction = undefined;
    return;
  }
  if (isCopy) return;
  closeMerge(host);
  state.transaction = undefined;
  if (resetOn === 'never') applyOwners(host, state, targets);
  else if (!keepOnReplace) {
    state.past = [];
    state.future = [];
  }
}

/** The owner of a step that is not on the screen; undefined when it is. */
export function getAwayOwner(
  host: WarPropertyGrid,
  step: readonly Edit[],
): Owner | undefined {
  const owner = owners.get(step);
  return owner && owner !== current.get(host) ? owner : undefined;
}

/** The objects of an owner were written: they are these now. */
export function updateOwner(
  host: WarPropertyGrid,
  owner: Owner,
  targets: readonly object[],
): void {
  owner.targets = targets;
  getNode(host, targets).owner = owner;
}

/** Drops the steps kept for other objects. */
export function applyStackRemoval(host: WarPropertyGrid): void {
  trees.delete(host);
  current.delete(host);
}

/** Remembers that `step` was taken on the objects shown now. */
export function setStepOwner(
  host: WarPropertyGrid,
  step: readonly Edit[],
): void {
  const { targets } = getState(host);
  const owner = current.get(host) ?? { targets };
  owner.targets = targets;
  current.set(host, owner);
  getNode(host, targets).owner = owner;
  owners.set(step, owner);
}
