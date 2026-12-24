/** `addProperty` and `removeProperty`: properties that come and go. */
import { getRegion } from './binding.js';
import { applyAddition, applyDescriptorRemoval } from './descriptor-updates.js';
import { setProperty, type GridContext } from './features/grid.js';
import { getRowId, getState } from './grid-state.js';
import { getHostDescriptors } from './host-descriptors.js';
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
  return !host.readOnly && !isDisabled && !getState(host).frozen;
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
  if (described) void applyAddition(context, key, described);
  updateHighlight(host, key);
  getChanges(context).added.push(key);
  return await setProperty(context, [key], value, true);
}

/** Takes `key` away from every edited object; false when none has it. */
export function applyPropertyRemoval(
  context: GridContext,
  key: string,
): boolean {
  const { host } = context;
  const targets = getState(host).targets.filter((target) =>
    Object.hasOwn(target, key),
  );
  if (!targets.length || !canChange(context)) return false;
  for (const target of targets) Reflect.deleteProperty(target, key);
  if (getHostDescriptors(host).map?.[key])
    void applyDescriptorRemoval(context, key);
  getChanges(context).removed.push(key);
  host.requestUpdate();
  return true;
}
