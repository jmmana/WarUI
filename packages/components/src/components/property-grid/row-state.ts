/** Whether a row is away from its default and differs from the original. */
import { isCovered, isSameValue } from './compare.js';
import { getDefault } from './constraints.js';
import { hasDeclaredDefault, isMarked, isNonDefaultValue } from './defaults.js';
import { isBlockedKey } from './object-path.js';
import { getOriginal } from './row-facts.js';
import { getEffectiveValue, getPresence, isUnset } from './unset.js';
import type { RowOptions } from './property-row.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';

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

/** How many of several objects count as modified; nothing for one. */
function getModifiedOn(
  options: RowOptions,
  path: readonly string[],
  descriptor: WarPropertyDescriptor,
  [values, compared]: readonly (readonly unknown[])[],
): number | undefined {
  const { targets } = options.state;
  if (targets.length < 2) return undefined;
  const isDeclared = hasDeclaredDefault(descriptor);
  return targets.filter((target, index) => {
    // An object without the key has nothing modified.
    if (isUnset(target, path)) return false;
    return isDeclared
      ? isChanged(options, path, descriptor, [compared![index]])
      : isEdited(options, path, descriptor, values![index], index);
  }).length;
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
  const modifiedOn = getModifiedOn(options, path, descriptor, [
    values,
    compared,
  ]);
  return {
    changed,
    ...(modifiedOn !== undefined && { modifiedOn }),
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
