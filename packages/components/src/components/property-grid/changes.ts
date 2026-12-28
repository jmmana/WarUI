/** `getChanges` and `getNonDefaultValues`: what to save, in three shapes. */
import { getDefault } from './constraints.js';
import { getNonDefaultKeys, hasDeclaredDefault } from './defaults.js';
import { getState } from './grid-state.js';
import {
  getCountedDifferences,
  getJoinedDifferences,
  type ObjectDifference,
} from './object-differences.js';
import { getPathDescriptor } from './host-descriptors.js';
import {
  computeDifferences,
  createJsonPatch,
  type Difference,
} from './diff.js';
import {
  createNodeCopy,
  createSnapshot,
  formatPath,
  getPath,
  isBlockedKey,
  isCopyable,
} from './object-path.js';
import { isUnset } from './unset.js';
import type { WarPropertyChangesOptions } from './reset-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const createCopyOf = (value: unknown) =>
  createSnapshot(value, isCopyable, createNodeCopy);

/** What turns the declared defaults into the values of one object. */
function getObjectFromDefaults(
  host: WarPropertyGrid,
  index: number,
  paths: readonly (readonly string[])[],
): Difference[] {
  const { targets } = getState(host);
  const target = targets[index]!;
  const done: string[] = [];
  return paths.flatMap((path) => {
    const id = `${path.join('\n')}\n`;
    // A parent with a default already says what differs below it.
    if (done.some((one) => id.startsWith(one))) return [];
    const descriptor = getPathDescriptor(host, path);
    if (!hasDeclaredDefault(descriptor)) return [];
    // Of several objects, one without the key has nothing to say.
    if (targets.length > 1 && isUnset(target, path)) return [];
    done.push(id);
    const value = getPath(target, path);
    return computeDifferences(getDefault(descriptor), value, path);
  });
}

/** What turns the declared defaults into the values, the least there is. */
function getFromDefaults(host: WarPropertyGrid): ObjectDifference[] {
  const paths = getNonDefaultKeys(host);
  return getJoinedDifferences(host, (i) =>
    getObjectFromDefaults(host, i, paths),
  );
}

/** True when a list is on the way to the path: it is then given whole. */
function getListPath(
  root: unknown,
  path: readonly string[],
): readonly string[] | undefined {
  const at = path.findIndex(
    (_, end) => end > 0 && Array.isArray(getPath(root, path.slice(0, end))),
  );
  return at < 0 ? undefined : path.slice(0, at);
}

/** The differences as a sparse object; a key that went away is `removed`. */
function createSparse(
  host: WarPropertyGrid,
  differences: readonly ObjectDifference[],
  removed: 'null' | 'omit',
): Record<string, unknown> {
  const { targets } = getState(host);
  const sparse: Record<string, unknown> = {};
  for (const { op, path, object } of differences) {
    const target = targets[object];
    const list = getListPath(target, path);
    if (!list && op === 'remove' && removed === 'omit') continue;
    const keys = list ?? path;
    // A key such as `__proto__` in the data must not reach a prototype.
    if (keys.some(isBlockedKey)) continue;
    let node = sparse;
    for (const key of keys.slice(0, -1))
      node = (node[key] ??= {}) as Record<string, unknown>;
    const value = !list && op === 'remove' ? null : getPath(target, keys);
    node[keys.at(-1)!] = createCopyOf(value);
  }
  return sparse;
}

/** One entry per difference, with the value before and the one now. */
function createList(
  host: WarPropertyGrid,
  differences: readonly ObjectDifference[],
  against: 'original' | 'default',
) {
  const { targets, baselines } = getState(host);
  return differences.map(({ op, path, object }) => {
    const descriptor = getPathDescriptor(host, path);
    const before =
      against === 'default' && hasDeclaredDefault(descriptor)
        ? getDefault(descriptor)
        : getPath(baselines[object], path);
    return {
      path: formatPath(path, 'dot'),
      op,
      previousValue: createCopyOf(before),
      value: createCopyOf(getPath(targets[object], path)),
    };
  });
}

/** The changes; of several objects, at each path the first that differs. */
export function getChanges(
  host: WarPropertyGrid,
  options: WarPropertyChangesOptions = {},
): unknown {
  const { format = 'object', against = 'original' } = options;
  if (!getState(host).context) return format === 'object' ? {} : [];
  const found =
    against === 'default' ? getFromDefaults(host) : getCountedDifferences(host);
  if (format === 'jsonPatch') return createJsonPatch(found);
  if (format === 'list') return createList(host, found, against);
  return createSparse(host, found, 'null');
}

/** Only what is away from its declared default, as a sparse object. */
export function getNonDefaultValues(
  host: WarPropertyGrid,
): Record<string, unknown> {
  if (!getState(host).context) return {};
  return createSparse(host, getFromDefaults(host), 'omit');
}
