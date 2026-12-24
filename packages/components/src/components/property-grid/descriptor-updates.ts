/**
 * Changes of descriptors at run time. Each one gives the grid a new set;
 * between `beginUpdate` and `endUpdate` they make a single one.
 */
import { devWarn } from '../../base/dev-warn.js';
import { getRegion } from './binding.js';
import { createDiagnostic } from './descriptor-diagnostics.js';
import { formatFields, getMerged } from './merge-descriptors.js';
import { handleDiagnostic } from './report-diagnostics.js';
import { emitResolvedDescriptors } from './resolved.js';
import { getState } from './grid-state.js';
import type {
  WarPropertyDescriptor,
  WarPropertyDescriptorEntry,
} from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { GridContext } from './features/grid.js';

type Set = WarPropertyGrid['descriptors'];

interface Batch {
  depth: number;
  next: Set;
  changed: boolean;
}

const batches = new WeakMap<WarPropertyGrid, Batch>();

const getCurrent = (host: WarPropertyGrid): Set => {
  const batch = batches.get(host);
  return batch ? batch.next : host.descriptors;
};

const getKeys = (set: Set): string[] =>
  Array.isArray(set)
    ? (set as readonly WarPropertyDescriptorEntry[]).map((one) => one.key)
    : Object.keys(set ?? {});

/** The row that has the focus, and where it is among the rows. */
function getFocused(host: WarPropertyGrid) {
  const root = host.renderRoot as ShadowRoot;
  const row = root.activeElement?.closest<HTMLElement>('[data-row]');
  const rows = [...root.querySelectorAll<HTMLElement>('[data-row]')];
  return row ? { id: row.dataset['row']!, at: rows.indexOf(row) } : undefined;
}

/** A removed row hands the focus to the one that took its place. */
function applyFocus(
  host: WarPropertyGrid,
  focused: ReturnType<typeof getFocused>,
): void {
  if (!focused) return;
  const root = host.renderRoot as ShadowRoot;
  const rows = [...root.querySelectorAll<HTMLElement>('[data-row]')];
  if (rows.some((row) => row.dataset['row'] === focused.id)) return;
  const next = rows[Math.min(focused.at, rows.length - 1)];
  if (!next) return;
  getState(host).active = next.dataset['row']!;
  next.focus();
  host.requestUpdate();
}

/** Says which properties came and went. */
function emitChanges(context: GridContext, before: Set, after: Set): void {
  const [old, now] = [getKeys(before), getKeys(after)];
  const say = (message: string, keys: string[]) =>
    keys.length ? context.text(message, { name: keys.join(', ') }) : '';
  const text = [
    say(
      'propertyGridAdded',
      now.filter((key) => !old.includes(key)),
    ),
    say(
      'propertyGridRemoved',
      old.filter((key) => !now.includes(key)),
    ),
  ]
    .join(' ')
    .trim();
  if (text) getRegion(context.host).announce(text);
}

/** Gives the grid the new set: one pass and one event. */
async function applySet(context: GridContext, next: Set): Promise<void> {
  const { host } = context;
  const state = getState(host);
  const focused = getFocused(host);
  emitChanges(context, host.descriptors, next);
  host.descriptors = next;
  // Text refused or being typed stays: the new rules apply on commit.
  state.descriptors = next;
  state.reported = undefined;
  await host.updateComplete;
  applyFocus(host, focused);
  emitResolvedDescriptors(context);
}

function applyNext(context: GridContext, next: Set): Promise<void> {
  const batch = batches.get(context.host);
  if (!batch) return applySet(context, next);
  batch.next = next;
  batch.changed = true;
  return Promise.resolve();
}

function handleUnknown(context: GridContext, key: string): Promise<void> {
  handleDiagnostic(
    context.host,
    createDiagnostic('WPG-D006', {
      path: key,
      source: 'runtime',
      detail: key,
      locale: context.locale,
    }),
  );
  return Promise.resolve();
}

/** `setDescriptors`: another set as a whole. */
export function setDescriptors(context: GridContext, next: Set): Promise<void> {
  return applyNext(context, next);
}

/** A set with one key changed, added or, without a descriptor, taken out. */
export function createNextSet(
  set: Set,
  key: string,
  descriptor: WarPropertyDescriptor | undefined,
): Set {
  if (Array.isArray(set)) {
    const list = set as readonly WarPropertyDescriptorEntry[];
    if (!descriptor) return list.filter((one) => one.key !== key);
    const entry = { ...descriptor, key };
    return list.some((one) => one.key === key)
      ? list.map((one) => (one.key === key ? entry : one))
      : [...list, entry];
  }
  const map: Record<string, WarPropertyDescriptor> = { ...(set as object) };
  if (descriptor) map[key] = descriptor;
  else delete map[key];
  return map;
}

/** The descriptor a set holds for `key`, as it was given. */
export const getDescriptorOf = (
  set: Set,
  key: string,
): WarPropertyDescriptor | undefined => {
  if (Array.isArray(set))
    return (set as readonly WarPropertyDescriptorEntry[]).find(
      (one) => one.key === key,
    );
  const map = (set ?? {}) as Record<string, WarPropertyDescriptor>;
  return Object.hasOwn(map, key) ? map[key] : undefined;
};

/** `patchDescriptor`: field by field; `null` clears one. */
export function applyPatch(
  context: GridContext,
  key: string,
  partial: object,
): Promise<void> {
  const set = getCurrent(context.host);
  const found = getDescriptorOf(set, key);
  const [target] = getState(context.host).targets;
  if (!found && !(target && Object.hasOwn(target, key)))
    return handleUnknown(context, key);
  const merged = getMerged(
    formatFields({ ...found }),
    formatFields({ ...partial }),
  );
  return applyNext(context, createNextSet(set, key, merged));
}

/** `addDescriptor`: a key that is already there is told and replaced. */
export function applyAddition(
  context: GridContext,
  key: string,
  descriptor: WarPropertyDescriptor,
): Promise<void> {
  const set = getCurrent(context.host);
  if (getDescriptorOf(set, key))
    handleDiagnostic(
      context.host,
      createDiagnostic('WPG-D004', {
        path: key,
        source: 'runtime',
        detail: key,
        locale: context.locale,
      }),
    );
  return applyNext(context, createNextSet(set, key, descriptor));
}

/** `removeDescriptor`. */
export function applyDescriptorRemoval(
  context: GridContext,
  key: string,
): Promise<void> {
  const set = getCurrent(context.host);
  if (!getDescriptorOf(set, key)) return handleUnknown(context, key);
  return applyNext(context, createNextSet(set, key, undefined));
}

/** Holds the changes until the matching `endUpdate`. */
export function openUpdate(context: GridContext): void {
  const { host } = context;
  const batch = batches.get(host);
  if (batch) batch.depth++;
  else batches.set(host, { depth: 1, next: host.descriptors, changed: false });
}

/** Applies what was held; without a `beginUpdate` it only warns. */
export function closeUpdate(context: GridContext): Promise<void> {
  const batch = batches.get(context.host);
  if (!batch) {
    devWarn(context.host.localName, 'endUpdate without beginUpdate.');
    return Promise.resolve();
  }
  if (--batch.depth) return Promise.resolve();
  batches.delete(context.host);
  return batch.changed ? applySet(context, batch.next) : Promise.resolve();
}
