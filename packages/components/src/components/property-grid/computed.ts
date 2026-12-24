/** Rows computed from other properties, recomputed only when a dependency changes. */
import { devWarn } from '../../base/dev-warn.js';
import { getRegion } from './binding.js';
import { formatScalar, formatName } from './property-infer.js';
import { getState } from './grid-state.js';
import type { WarPropertyComputed } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export interface ComputedResult {
  readonly value: unknown;
  readonly error: '' | 'circular' | 'failed';
}

/** Says that a computed row reads itself. */
class CircularError extends Error {}

/** A view of the object where computed keys can be read by one another. */
function createView(
  host: WarPropertyGrid,
  target: object,
  reading: Set<string>,
): object {
  return new Proxy(target, {
    get(object, key) {
      const other =
        typeof key === 'string' && !(key in object)
          ? host.computed?.find((entry) => entry.key === key)
          : undefined;
      if (!other) return Reflect.get(object, key) as unknown;
      const result = computeEntry(host, other, object, reading);
      if (result.error) throw new CircularError(other.key);
      return result.value;
    },
  });
}

function computeEntry(
  host: WarPropertyGrid,
  entry: WarPropertyComputed,
  target: object,
  reading: Set<string>,
): ComputedResult {
  const state = getState(host);
  const known = state.computed.get(entry.key);
  if (known) return known;
  if (reading.has(entry.key)) {
    devWarn(host.localName, `computed "${entry.key}" depends on itself.`);
    return { value: undefined, error: 'circular' };
  }
  reading.add(entry.key);
  let result: ComputedResult;
  try {
    const value = entry.get(createView(host, target, reading) as never);
    result = { value, error: '' };
  } catch (error) {
    result = {
      value: undefined,
      error: error instanceof CircularError ? 'circular' : 'failed',
    };
  }
  reading.delete(entry.key);
  state.computed.set(entry.key, result);
  return result;
}

/** The value of one computed property, from the cache when nothing it reads changed. */
export const getComputed = (
  host: WarPropertyGrid,
  entry: WarPropertyComputed,
  target: object,
): ComputedResult => computeEntry(host, entry, target, new Set());

/** A dependency matches a change at it, above it or below it. */
const isAffected = (dep: string, changed: readonly string[]) => {
  const keys = dep.split('.');
  return keys.every((key, i) => i >= changed.length || changed[i] === key);
};

/** Forgets the computed values that read one of the changed paths. */
export function updateInvalidated(
  host: WarPropertyGrid,
  paths: readonly (readonly string[])[],
): void {
  const state = getState(host);
  const stale = new Set<string>();
  const changed = [...paths];
  for (let found = true; found;) {
    found = false;
    for (const { key, deps } of host.computed ?? []) {
      if (stale.has(key)) continue;
      if (deps && !deps.some((d) => changed.some((p) => isAffected(d, p))))
        continue;
      stale.add(key);
      changed.push([key]);
      found = true;
    }
  }
  for (const key of stale) state.computed.delete(key);
  state.recomputed = stale;
  if (host.announceComputed) emitAnnouncement(host, stale);
}

function emitAnnouncement(
  host: WarPropertyGrid,
  keys: ReadonlySet<string>,
): void {
  const [target] = getState(host).targets;
  const parts = (host.computed ?? [])
    .filter((entry) => keys.has(entry.key))
    .map((entry) => {
      const { value } = getComputed(host, entry, target!);
      return `${entry.label ?? formatName(entry.key)}: ${formatScalar(value)}`;
    });
  if (parts.length) getRegion(host).announce(parts.join(', '));
}
