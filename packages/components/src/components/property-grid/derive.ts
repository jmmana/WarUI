/**
 * The descriptor fields written as functions of the edited object, worked out
 * to their static form. With `dependsOn` only a change of those keys works
 * them out again; without it, any change of the object does.
 */
import { createDiagnostic } from './descriptor-diagnostics.js';
import { getPath, isEqual } from './object-path.js';
import { handleDiagnostic } from './report-diagnostics.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

interface Derived {
  readonly source: WarPropertyDescriptor;
  readonly stamp: readonly unknown[];
  readonly fields: Readonly<Record<string, unknown>>;
}

const caches = new WeakMap<WarPropertyGrid, Map<string, Derived>>();
/** The keys of one turn: all of them, and those whose default moved. */
const queues = new WeakMap<WarPropertyGrid, [Set<string>, Set<string>]>();
const fresh = new WeakMap<WarPropertyGrid, Set<string>>();

/** True once after the descriptor of a path was worked out again. */
export const isRecomputed = (host: WarPropertyGrid, key: string): boolean =>
  fresh.get(host)?.delete(key) ?? false;

/** A default that reads nothing stays a factory, as it always was. */
const isObjectReader = (
  value: unknown,
  { dependsOn }: WarPropertyDescriptor,
): boolean =>
  typeof value === 'function' && (value.length > 0 || Boolean(dependsOn));

/** What a change is noticed by. */
function getStamp(
  object: object,
  { dependsOn }: WarPropertyDescriptor,
): readonly unknown[] {
  if (dependsOn) return dependsOn.map((key) => getPath(object, key.split('.')));
  try {
    return [JSON.stringify(object)];
  } catch {
    return Object.values(object);
  }
}

/** Says, once per turn, which keys were worked out again. */
function emitRecomputed(
  host: WarPropertyGrid,
  key: string,
  isMoved: boolean,
): void {
  let marked = fresh.get(host);
  if (!marked) fresh.set(host, (marked = new Set<string>()));
  marked.add(key);
  let queue = queues.get(host);
  const isQueued = Boolean(queue);
  if (!queue) queues.set(host, (queue = [new Set(), new Set()]));
  const [keys, paths] = queue;
  keys.add(key);
  if (isMoved) paths.add(key);
  if (isQueued) return;
  const emit = (name: string, detail: object) =>
    host.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
  queueMicrotask(() => {
    queues.delete(host);
    emit('war-metadata-recomputed', { keys: [...keys] });
    if (paths.size) emit('war-defaults-change', { paths: [...paths] });
  });
}

/** Makes every computed default be worked out again, and draws again. */
export function applyDerivedRefresh(host: WarPropertyGrid): void {
  for (const [slot, known] of caches.get(host) ?? [])
    caches.get(host)!.set(slot, { ...known, stamp: [{}] });
  host.requestUpdate();
}

/** A function that throws keeps the last good value, and is told once. */
function computeField(
  host: WarPropertyGrid,
  key: string,
  run: () => unknown,
  last: unknown,
): unknown {
  try {
    const result = run();
    // A promise is no value: it counts as a function that failed.
    if (typeof (result as PromiseLike<unknown> | null)?.then !== 'function')
      return result;
    throw new TypeError('a descriptor function returned a promise');
  } catch {
    queueMicrotask(() =>
      handleDiagnostic(
        host,
        createDiagnostic('WPG-D013', {
          path: key,
          source: 'derived',
          detail: key,
          locale: host.locale,
        }),
      ),
    );
    return last;
  }
}

/** `constraints` and `defaultValue` of a descriptor, for this object. */
function computeFields(
  host: WarPropertyGrid,
  key: string,
  object: object,
  descriptor: WarPropertyDescriptor,
  last: Derived['fields'] = {},
): Derived['fields'] {
  const fields: Record<string, unknown> = {};
  for (const name of ['constraints', 'defaultValue'] as const) {
    const given: unknown = descriptor[name];
    const wanted =
      name === 'constraints'
        ? typeof given === 'function'
        : isObjectReader(given, descriptor);
    if (!wanted) continue;
    const run = given as (
      o: object,
      d: WarPropertyDescriptor,
      context: unknown,
    ) => unknown;
    fields[name] = computeField(
      host,
      key,
      () => run(object, descriptor, host.defaultContext),
      last[name],
    );
  }
  return fields;
}

/** The descriptor with its functions of the object worked out. */
export function getDerived(
  host: WarPropertyGrid,
  path: readonly string[],
  object: object | undefined,
  descriptor: WarPropertyDescriptor,
  index = 0,
): WarPropertyDescriptor {
  const { constraints, defaultValue } = descriptor;
  const derived =
    typeof constraints === 'function' ||
    isObjectReader(defaultValue, descriptor);
  if (!derived || !object) return descriptor;
  let cache = caches.get(host);
  if (!cache) caches.set(host, (cache = new Map<string, Derived>()));
  const key = path.join('.');
  // Each selected object keeps its own.
  const slot = `${index} ${key}`;
  const known = cache.get(slot);
  const stamp = [...getStamp(object, descriptor), host.defaultContext];
  const same =
    known &&
    known.source.constraints === constraints &&
    known.source.defaultValue === defaultValue &&
    known.stamp.length === stamp.length &&
    stamp.every((one, i) => Object.is(one, known.stamp[i]));
  if (same) return { ...descriptor, ...known.fields };
  const fields = computeFields(host, key, object, descriptor, known?.fields);
  cache.set(slot, { source: descriptor, stamp, fields });
  if (known && !index) {
    const old = known.fields['defaultValue'];
    emitRecomputed(host, key, !isEqual(old, fields['defaultValue']));
  }
  return { ...descriptor, ...fields };
}
