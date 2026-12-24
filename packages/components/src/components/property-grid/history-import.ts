/** Exported steps read back. They are data from outside: all is checked. */
import { getState, type Edit, type ListChange } from './grid-state.js';
import { getHostDescriptors } from './host-descriptors.js';
import { formatStep, setLabel, setStepTime } from './history-labels.js';
import { getHistoryOptions } from './history-options.js';
import { setStepOwner } from './history-owners.js';
import { isSecret } from './history-value.js';
import { createPublicPath, getPath, parsePath } from './object-path.js';
import type { WarPropertyKey } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Data = Record<string, unknown>;

const KINDS = ['add', 'remove', 'move'];

/** Stops the import, saying what is wrong. */
function handleCheck(isRight: unknown, what: string): asserts isRight {
  if (!isRight) throw new Error(`war-property-grid: history ${what}.`);
}

const isData = (value: unknown): value is Data =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCount = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 0;

const isKey = (key: unknown): boolean =>
  ['string', 'number', 'symbol'].includes(typeof key) ||
  (isData(key) && 'mapKey' in key);

/** True when the object has a place for every key of the path. */
function isPlace(
  host: WarPropertyGrid,
  target: object,
  path: readonly string[],
): boolean {
  const { map } = getHostDescriptors(host);
  let node: unknown = target;
  for (const [i, key] of path.entries()) {
    // Items come and go with the steps: the list is what has to be there.
    if (Array.isArray(node) || node instanceof Set || node instanceof Map) {
      if (getPath(node, [key]) === undefined) return true;
    } else if (typeof node !== 'object' || node === null) return false;
    else if (!(key in node) && !map?.[path.slice(0, i + 1).join('.')])
      return false;
    node = getPath(node, [key]);
  }
  return true;
}

/** The path as the grid holds it; refuses `__proto__` and the like. */
function createPath(host: WarPropertyGrid, given: unknown): string[] {
  handleCheck(
    Array.isArray(given) && given.every(isKey),
    'has a path of no keys',
  );
  const path = parsePath(given as WarPropertyKey[], host.pathSyntax);
  handleCheck(path, `refuses the path "${given.map(String).join('.')}"`);
  const { targets } = getState(host);
  handleCheck(
    targets.length && targets.every((one) => isPlace(host, one, path)),
    `names "${path.join('.')}", which these objects do not have`,
  );
  return path;
}

/** The values of one side, one per object, back from storage. */
function createValues(
  host: WarPropertyGrid,
  path: readonly string[],
  change: Data,
  side: 'old' | 'new',
): unknown[] {
  const count = getState(host).targets.length;
  const given = count > 1 ? change[`${side}Values`] : [change[`${side}Value`]];
  handleCheck(
    Array.isArray(given) && given.length === count,
    `of "${path.join('.')}" is of another number of objects`,
  );
  return given.map((value) => createValue(host, path, value));
}

function createValue(
  host: WarPropertyGrid,
  path: readonly string[],
  value: unknown,
): unknown {
  const { deserializeValue } = getHistoryOptions(host);
  if (value === undefined || !deserializeValue) return value;
  const [target] = getState(host).targets;
  return deserializeValue(value, createPublicPath(target, path));
}

function createList(
  host: WarPropertyGrid,
  path: readonly string[],
  list: unknown,
): ListChange {
  handleCheck(
    isData(list) &&
      KINDS.includes(list['kind'] as string) &&
      isCount(list['index']) &&
      isCount(list['length']) &&
      (list['from'] === undefined || isCount(list['from'])),
    `has a list change of "${path.join('.')}" that says too little`,
  );
  const { kind, index, from, length, item } = list as unknown as ListChange;
  return {
    kind,
    index,
    length,
    ...(from !== undefined && { from }),
    item: createValue(host, path, item),
  };
}

function createEdit(host: WarPropertyGrid, change: unknown): Edit {
  handleCheck(isData(change), 'has a change that is none');
  const path = createPath(host, change['path']);
  const { list, skip } = change;
  // A list operation alone says what it did; its values are the list's.
  const isAlone =
    list !== undefined &&
    !('oldValue' in change) &&
    !('newValue' in change) &&
    !('oldValues' in change);
  handleCheck(skip === undefined || Array.isArray(skip), 'has a bad skip');
  return {
    path,
    before: isAlone ? [] : createValues(host, path, change, 'old'),
    after: isAlone ? [] : createValues(host, path, change, 'new'),
    ...(skip !== undefined && { skip: (skip as unknown[]).map(Boolean) }),
    ...(list !== undefined && { list: createList(host, path, list) }),
    ...(isSecret(host, path) && { secret: true }),
  };
}

/** The steps of exported data and how many are applied; throws on any flaw. */
export function createSteps(
  host: WarPropertyGrid,
  data: unknown,
): { steps: Edit[][]; index: number } {
  handleCheck(isData(data), 'is not an export');
  const { version, index, entries } = data;
  handleCheck(version === 1, `of version ${String(version)} cannot be read`);
  handleCheck(
    Array.isArray(entries) && isCount(index) && index <= entries.length,
    'has no entries to match its index',
  );
  const read = entries.map((entry: unknown) => {
    handleCheck(
      isData(entry) &&
        typeof entry['label'] === 'string' &&
        Number.isFinite(entry['timestamp']) &&
        Array.isArray(entry['changes']) &&
        entry['changes'].length,
      'has an entry that says too little',
    );
    const step = (entry['changes'] as unknown[]).map((change) =>
      createEdit(host, change),
    );
    return { step, entry };
  });
  // Nothing was kept until here: a flaw above leaves the grid as it was.
  return {
    index,
    steps: read.map(({ step, entry }) => {
      const label = entry['label'] as string;
      // Only a name of its own is kept: the rest is read from the properties.
      if (label !== formatStep(host, step)) setLabel(step, label);
      setStepTime(step, entry['timestamp'] as number);
      setStepOwner(host, step);
      return step;
    }),
  };
}
