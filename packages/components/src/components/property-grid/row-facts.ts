/** What `createPropertyRow` reads about one property. */
import { formatFailures, getObjectErrors } from './multi-validation.js';
import type { EffectiveDescriptor } from './constraints.js';
import { isBlockedKey, isEqual, getPath, resolveKey } from './object-path.js';
import { resolveAccessor } from './property-infer.js';
import type {
  WarPropertyBindingMode,
  WarPropertyDescriptor,
} from './property-grid-types.js';
import { getRowId, type GridState } from './grid-state.js';
import { getValueMessage } from './property-validation.js';
import { getListMessage } from './list-rules.js';
import { isHeld } from './refresh.js';
import { getDefault } from './constraints.js';
import { getEffectiveValue, getPresence, isUnset } from './unset.js';
import { isCovered, isSameValue } from './compare.js';
import { hasDeclaredDefault, isMarked, isNonDefaultValue } from './defaults.js';
import type { Parent, RowOptions } from './property-row.js';

/** A descriptor flag, fixed or worked out from the object. */
export const getFlag = (
  test:
    | ((object: object, descriptor: WarPropertyDescriptor) => boolean)
    | undefined,
  object: object,
  fallback: boolean,
  descriptor: WarPropertyDescriptor,
): boolean => {
  if (!test) return fallback;
  try {
    return Boolean(test(object, descriptor));
  } catch {
    return fallback;
  }
};

/** True when no object accepts a write to the key. */
export function isLocked(
  descriptor: WarPropertyDescriptor,
  parent: Parent,
  key: string,
): boolean {
  const { readOnly, readOnlyWhen } = descriptor;
  return (
    parent.readOnly ||
    isBlockedKey(key) ||
    parent.values.some((object) => {
      if (object instanceof Set) return false;
      if (object instanceof Map) return typeof resolveKey(key) === 'object';
      const accessor = resolveAccessor(object, key);
      return (
        (accessor !== undefined && !accessor.set) ||
        (readOnlyWhen !== undefined &&
          getFlag(readOnlyWhen, object, true, descriptor)) ||
        (typeof readOnly === 'function'
          ? getFlag(readOnly, object, true, descriptor)
          : Boolean(readOnly))
      );
    })
  );
}

const firsts = new WeakMap<
  GridState['baselines'][number],
  Map<string, unknown>
>();

/**
 * The value as given: from the copy of the object, or, when a copy cannot be
 * read (private fields), the first value seen.
 */
export function getOriginal(
  state: GridState,
  index: number,
  path: readonly string[],
  current: unknown,
): unknown {
  const baseline = state.baselines[index]!;
  try {
    path.reduce<unknown>(
      (node, key) => (node as Record<PropertyKey, unknown>)[resolveKey(key)],
      baseline,
    );
    return getPath(baseline, path);
  } catch {
    let seen = firsts.get(baseline);
    if (!seen) firsts.set(baseline, (seen = new Map<string, unknown>()));
    const id = getRowId(path);
    if (!seen.has(id)) seen.set(id, current);
    return seen.get(id);
  }
}

/**
 * True when the value differs from its default, or from the one given. With
 * `showModifiedIndicator`, only a property with a default can differ.
 */
export function isChanged(
  options: RowOptions,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
  values: readonly unknown[],
): boolean {
  if (isBlockedKey(path.at(-1)!)) return false;
  const isDeclared = hasDeclaredDefault(descriptor);
  const given = getDefault(descriptor);
  if (!isDeclared && options.host.showModifiedIndicator) return false;
  return values.some((value, index) => {
    const base = isDeclared
      ? given
      : getOriginal(options.state, index, path, value);
    if (isDeclared && descriptor.isDefault)
      return !descriptor.isDefault(value, base);
    const { host } = options;
    return !isSameValue(host, path, descriptor, value, base, isDeclared);
  });
}

/** True when the value counts as different from its original. */
function isEdited(
  options: RowOptions,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
  value: unknown,
  index: number,
): boolean {
  const { host, state } = options;
  const original = getOriginal(state, index, path, value);
  const pair = [state.baselines[index]!, state.targets[index]!] as const;
  return (
    !isSameValue(host, path, descriptor, value, original) &&
    !isCovered(host, pair, path)
  );
}

/** Whether the row changed, is away from its default and differs from the original. */
export function getRowMarks(
  options: RowOptions,
  path: readonly string[],
  id: string,
  descriptor: WarPropertyDescriptor,
  values: readonly unknown[],
) {
  const isDeclared = hasDeclaredDefault(descriptor);
  const compared = values.map((value, index) => {
    const at = [options.state.targets[index], path] as const;
    return getEffectiveValue(options.host, descriptor, at, value);
  });
  const changed = isChanged(
    options,
    path,
    descriptor,
    isDeclared ? compared : values,
  );
  // `isChanged` has worked one of the two answers out, except for these rows.
  const isKnown = !isBlockedKey(path.at(-1)!);
  // Without a default it compared with the original, unless the indicator is on.
  const isOriginalCompared =
    isKnown && !isDeclared && !options.host.showModifiedIndicator;
  return {
    changed,
    ...(isDeclared && getPresence(options.host, options.state.targets, path)),
    nonDefault: isKnown
      ? isDeclared && changed
      : values.some((value) => isNonDefaultValue(descriptor, value)),
    dirty:
      isMarked(options.host, id) ||
      (isOriginalCompared
        ? changed
        : values.some((value, index) =>
            isEdited(options, path, descriptor, value, index),
          )),
  };
}

/** The message of the first object whose value breaks a constraint. */
export function getBrokenMessage(
  options: RowOptions,
  parent: Parent,
  descriptor: EffectiveDescriptor,
  values: readonly unknown[],
  label: string,
  path: readonly string[],
): string {
  if (values.length > 1) {
    // Differing values show nothing until one is written.
    const context = { host: options.host, text: options.text };
    if (values.some((other) => !isEqual(other, values[0])))
      return formatFailures(context, path, []);
    return formatFailures(
      context,
      path,
      getObjectErrors(context, path, values),
    );
  }
  let broken = '';
  values.some((other, i) => {
    const object = parent.values[i]!;
    broken =
      getValueMessage(other, descriptor, object, options.text, label) ||
      getListMessage(other, descriptor, options.text);
    return broken;
  });
  return broken;
}

/** True when reading the property throws, as a broken getter does. */
export function isUnreadable(object: object, key: string): boolean {
  try {
    void (object as Record<PropertyKey, unknown>)[resolveKey(key)];
    return false;
  } catch {
    return true;
  }
}

/** The values a row shows; `oneWayToSource` keeps what it first read. */
export function getShownValues(
  options: RowOptions,
  parent: Parent,
  key: string,
  id: string,
  mode: WarPropertyBindingMode,
): readonly unknown[] {
  // A prototype name is read as an own property, never through the prototype.
  const read = () =>
    parent.values.map((object) =>
      isBlockedKey(key)
        ? (Object.getOwnPropertyDescriptor(object, key)?.value as unknown)
        : getPath(object, [key]),
    );
  if (mode !== 'oneWayToSource' && !isHeld(options.host)) return read();
  const { sent } = options.state;
  // Kept values are not read from the object again.
  if (sent.has(id)) return parent.values.map(() => sent.get(id));
  const values = read();
  const [first] = values;
  if (typeof first !== 'object' || first === null) sent.set(id, first);
  return values;
}

/** True when one of the parent objects computes the key. */
export const hasGetter = (parent: Parent, key: string): boolean =>
  parent.values.some(
    (object) => resolveAccessor(object, key)?.get !== undefined,
  );

/** Why a value of this kind cannot be shown, or nothing. */
export function getTypeMessage(
  options: RowOptions,
  value: unknown,
  circular: boolean,
): string {
  if (circular && options.host.cycles === 'error')
    return options.text('propertyGridCircular');
  return value instanceof WeakMap ? options.text('propertyGridWeakMap') : '';
}

/** What a row reads: its values, with the edit that waits for `apply()`. */
export function getRowValues(
  options: RowOptions,
  parent: Parent,
  key: string,
  descriptor: WarPropertyDescriptor,
) {
  const path = [...parent.path, key];
  const id = getRowId(path);
  const own = descriptor.bindingMode ?? parent.mode;
  const mode = own ?? options.host.bindingMode;
  const isFailed =
    !options.state.sent.has(id) &&
    parent.values.some((object) => isUnreadable(object, key));
  const stored = getShownValues(options, parent, key, id, mode);
  const waiting =
    options.state.sending.get(id) ?? options.state.pending.get(id);
  const values = waiting ? stored.map(() => waiting.value) : stored;
  const load = options.state.loads.get(id);
  const read = load?.status === 'done' ? load.value : values[0];
  // An unset key shows the default it stands for.
  const isAbsent =
    read === undefined &&
    options.state.targets.every((target) => isUnset(target, path));
  const value =
    isAbsent && mode !== 'oneWayToSource'
      ? getEffectiveValue(
          options.host,
          descriptor,
          [options.state.targets[0], path],
          read,
        )
      : read;
  const isWaiting = Boolean(waiting);
  return { path, id, own, mode, values, value, isFailed, isWaiting };
}
