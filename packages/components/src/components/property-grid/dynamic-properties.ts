/** `addProperty` and `removeProperty`: properties that come and go. */
import { devWarn } from '../../base/dev-warn.js';
import { getRegion, isControlled } from './binding.js';
import { createNextSet, getDescriptorOf } from './descriptor-updates.js';
import { setProperty, type GridContext } from './features/grid.js';
import { getRowId, getState, type Edit } from './grid-state.js';
import { getHostDescriptors } from './host-descriptors.js';
import { getPath } from './object-path.js';
import { applyChanges } from './property-write.js';
import { isReadOnlyPath } from './read-only.js';
import { applyValidity } from './validity.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

interface Changes {
  readonly added: string[];
  readonly removed: string[];
}

const pending = new WeakMap<WarPropertyGrid, Changes>();
const fresh = new WeakMap<WarPropertyGrid, Set<string>>();

/** How long an added row is highlighted. */
const HIGHLIGHT_MS = 2000;

/** True while a row that was just added is highlighted. */
export const isAddedRow = (host: WarPropertyGrid, id: string): boolean =>
  fresh.get(host)?.has(id) ?? false;

/** One event and one announcement for the changes of one turn. */
function getChanges({ host, emit, text }: GridContext): Changes {
  let changes = pending.get(host);
  if (changes) return changes;
  pending.set(host, (changes = { added: [], removed: [] }));
  const { added, removed } = changes;
  queueMicrotask(() => {
    pending.delete(host);
    emit('properties-change', { added, removed });
    const count = { added: added.length, removed: removed.length };
    getRegion(host).announce(text('propertyGridProperties', count));
  });
  return changes;
}

function updateHighlight(host: WarPropertyGrid, key: string): void {
  let ids = fresh.get(host);
  if (!ids) fresh.set(host, (ids = new Set()));
  const id = getRowId([key]);
  ids.add(id);
  setTimeout(() => {
    ids.delete(id);
    host.requestUpdate();
  }, HIGHLIGHT_MS);
}

/** True when the property may be added or taken away. */
function canChange({ host, isDisabled }: GridContext): boolean {
  const state = getState(host);
  const held = Boolean(state.batch || state.transaction);
  if (held)
    devWarn(host.localName, 'Properties are not added inside a transaction.');
  return !host.readOnly && !isDisabled && !state.frozen && !held;
}

/** Undo does not add or remove: the steps of the property are dropped. */
function applyForgotten(host: WarPropertyGrid, key: string): void {
  const state = getState(host);
  const kept = (steps: Edit[][]) =>
    steps.filter((step) => step.every((edit) => edit.path[0] !== key));
  state.past = kept(state.past);
  state.future = kept(state.future);
}

/** True when an edited object has `key`, after its owner had its turn. */
async function hasKey(host: WarPropertyGrid, key: string): Promise<boolean> {
  if (isControlled(host)) await new Promise((done) => setTimeout(done));
  return getState(host).targets.some((target) => Object.hasOwn(target, key));
}

/** Changes the descriptor of `key` without the news of `addDescriptor`. */
function applyKeyDescriptor(
  host: WarPropertyGrid,
  key: string,
  descriptor: WarPropertyDescriptor | undefined,
): void {
  host.descriptors = createNextSet(host.descriptors, key, descriptor);
  getState(host).descriptors = host.descriptors;
}

/**
 * Undoes the descriptor given to a refused `key`. Changes made since to other
 * keys, or to this one, are kept.
 */
function applyRevert(
  host: WarPropertyGrid,
  key: string,
  before: WarPropertyGrid['descriptors'],
  given: WarPropertyGrid['descriptors'],
): void {
  if (host.descriptors === given) {
    host.descriptors = before;
    getState(host).descriptors = before;
  } else if (
    getDescriptorOf(host.descriptors, key) === getDescriptorOf(given, key)
  )
    applyKeyDescriptor(host, key, getDescriptorOf(before, key));
}

/** Writes the new key; the descriptor goes back when the value is refused. */
async function applyNewKey(
  context: GridContext,
  key: string,
  value: unknown,
  described: WarPropertyDescriptor | undefined,
): Promise<boolean> {
  const { host } = context;
  const before = host.descriptors;
  // The rules of the new property check its value.
  if (described) applyKeyDescriptor(host, key, described);
  const given = host.descriptors;
  let isAdded = false;
  try {
    isAdded =
      (await setProperty(context, [key], value, true)) &&
      (await hasKey(host, key));
  } finally {
    if (!isAdded) {
      if (described) applyRevert(host, key, before, given);
      getState(host).drafts.delete(getRowId([key]));
      applyValidity(context, [key], '');
    }
  }
  return isAdded;
}

/** Adds `key` to every edited object; a name that exists is an error. */
export async function createProperty(
  context: GridContext,
  key: string,
  value: unknown,
  descriptor?: WarPropertyDescriptor,
): Promise<boolean> {
  const { host } = context;
  const { targets } = getState(host);
  if (targets.some((target) => Object.hasOwn(target, key)))
    throw new Error(`${host.localName}: "${key}" exists already.`);
  if (!targets.length || !canChange(context)) return false;
  // With a list of descriptors, only the keys it names have a row.
  const described =
    descriptor ?? (getHostDescriptors(host).keys ? {} : undefined);
  if (!(await applyNewKey(context, key, value, described))) return false;
  applyForgotten(host, key);
  updateHighlight(host, key);
  getChanges(context).added.push(key);
  host.requestUpdate();
  return true;
}

/** Why `key` cannot be taken away; empty when it can. */
function getRefusal(
  { host }: GridContext,
  targets: readonly object[],
  key: string,
): string {
  if (host.store) return 'A store cannot remove a property.';
  const fixed = targets.some(
    (target) =>
      Object.getOwnPropertyDescriptor(target, key)?.configurable === false,
  );
  return fixed ? `"${key}" cannot be deleted.` : '';
}

/** Drops what waited or was typed for a property that is gone. */
function applyLeftovers(context: GridContext, key: string): void {
  const state = getState(context.host);
  for (const map of [state.pending, state.drafts])
    for (const id of map.keys())
      if ((JSON.parse(id) as string[])[0] === key) map.delete(id);
  applyValidity(context, [key], '');
}

/**
 * Takes `key` away from every edited object, through the same write as any
 * edit (`war-change`, copies, controlled hosts). False when nothing went.
 */
export async function applyPropertyRemoval(
  context: GridContext,
  key: string,
): Promise<boolean> {
  const { host } = context;
  const { targets } = getState(host);
  const has = targets.map((target) => Object.hasOwn(target, key));
  if (!has.includes(true) || !canChange(context)) return false;
  if (isReadOnlyPath(context, [key])) return false;
  const refusal = getRefusal(context, targets, key);
  if (refusal) {
    devWarn(host.localName, refusal);
    return false;
  }
  const edit: Edit = {
    path: [key],
    before: targets.map((target) => getPath(target, [key])),
    after: targets.map(() => undefined),
    skip: has.map((one) => !one),
    removed: true,
  };
  if (!applyChanges(context, [edit], 'api')) return false;
  if (await hasKey(host, key)) return false;
  if (getHostDescriptors(host).map?.[key])
    applyKeyDescriptor(host, key, undefined);
  applyForgotten(host, key);
  applyLeftovers(context, key);
  getChanges(context).removed.push(key);
  host.requestUpdate();
  return true;
}
