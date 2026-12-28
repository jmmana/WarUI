/** `getChanges` and `getNonDefaultValues`: what to save, in three shapes. */
import { getDefault } from './constraints.js';
import { getNonDefaultKeys, hasDeclaredDefault } from './defaults.js';
import { getState } from './grid-state.js';
import { getCountedDifferences } from './grid-reports.js';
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
  isCopyable,
} from './object-path.js';
import type { WarPropertyChangesOptions } from './reset-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const createCopyOf = (value: unknown) =>
  createSnapshot(value, isCopyable, createNodeCopy);

/** What turns the declared defaults into the values, the least there is. */
function getFromDefaults(host: WarPropertyGrid): Difference[] {
  const target = getState(host).targets[0];
  const done: string[] = [];
  return getNonDefaultKeys(host).flatMap((path) => {
    const id = `${path.join('\n')}\n`;
    // A parent with a default already says what differs below it.
    if (done.some((one) => id.startsWith(one))) return [];
    const descriptor = getPathDescriptor(host, path);
    if (!hasDeclaredDefault(descriptor)) return [];
    done.push(id);
    const value = getPath(target, path);
    return computeDifferences(getDefault(descriptor), value, path);
  });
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
  differences: readonly Difference[],
  removed: 'null' | 'omit',
): Record<string, unknown> {
  const target = getState(host).targets[0];
  const sparse: Record<string, unknown> = {};
  for (const { op, path } of differences) {
    const list = getListPath(target, path);
    if (!list && op === 'remove' && removed === 'omit') continue;
    const keys = list ?? path;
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
  differences: readonly Difference[],
  against: 'original' | 'default',
) {
  const { targets, baselines } = getState(host);
  return differences.map(({ op, path }) => {
    const descriptor = getPathDescriptor(host, path);
    const before =
      against === 'default' && hasDeclaredDefault(descriptor)
        ? getDefault(descriptor)
        : getPath(baselines[0], path);
    return {
      path: formatPath(path, 'dot'),
      op,
      previousValue: createCopyOf(before),
      value: createCopyOf(getPath(targets[0], path)),
    };
  });
}

/** The changes of the (first) edited object. */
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
