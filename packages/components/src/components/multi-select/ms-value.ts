/** Value-contract helpers for WarMultiSelect: equality, locks, veto, reorder, serialize. */

export type MultiSelectEquals = (a: unknown, b: unknown) => boolean;

/** True when value is already in list under the given equality (default Object.is). */
export function multiSelectIncludes(
  list: readonly unknown[],
  value: unknown,
  isEqual: MultiSelectEquals = Object.is,
): boolean {
  return list.some((v) => isEqual(v, value));
}

/** Removes duplicates by the equality, keeping first occurrences. Returns the same array when unchanged. */
export function multiSelectDedupe<T>(
  list: readonly T[],
  isEqual: MultiSelectEquals = Object.is,
): readonly T[] {
  const out: T[] = [];
  for (const v of list) if (!multiSelectIncludes(out, v, isEqual)) out.push(v);
  return out.length === list.length ? list : out;
}

/** Adds a value without mutating; returns the same reference when already present. */
export function multiSelectAdd<T>(
  list: readonly T[],
  value: T,
  isEqual: MultiSelectEquals = Object.is,
): readonly T[] {
  return multiSelectIncludes(list, value, isEqual) ? list : [...list, value];
}

/** Removes a value without mutating; same reference when absent or locked. */
export function multiSelectRemove<T>(
  list: readonly T[],
  value: T,
  opts: { isEqual?: MultiSelectEquals; isLocked?: (v: T) => boolean } = {},
): readonly T[] {
  const eq = opts.isEqual ?? Object.is;
  if (opts.isLocked?.(value)) return list;
  const next = list.filter((v) => !eq(v, value));
  return next.length === list.length ? list : next;
}

/** Clears everything except locked values; same reference when nothing changes. */
export function multiSelectClear<T>(
  list: readonly T[],
  isLocked?: (v: T) => boolean,
): readonly T[] {
  const kept = isLocked ? list.filter((v) => isLocked(v)) : [];
  return kept.length === list.length ? list : kept;
}

export interface MultiSelectBeforeChangeDetails<T> {
  previous: readonly T[];
  reason: string;
}

/** Runs onBeforeChange: false cancels (returns previous), an array substitutes, else next is used. */
export function multiSelectApplyBeforeChange<T>(
  previous: readonly T[],
  next: readonly T[],
  reason: string,
  onBeforeChange?: (
    next: readonly T[],
    details: MultiSelectBeforeChangeDetails<T>,
  ) => boolean | readonly T[] | void,
): readonly T[] {
  if (!onBeforeChange) return next;
  const r = onBeforeChange(next, { previous, reason });
  if (r === false) return previous;
  return Array.isArray(r) ? (r as readonly T[]) : next;
}

/** Moves the item at `from` to `to` (clamped); same reference when nothing moves. */
export function multiSelectMove<T>(
  list: readonly T[],
  from: number,
  to: number,
): readonly T[] {
  if (from < 0 || from >= list.length) return list;
  const t = Math.max(0, Math.min(list.length - 1, to));
  if (t === from) return list;
  const out = [...list];
  const [item] = out.splice(from, 1);
  out.splice(t, 0, item as T);
  return out;
}

/** Serializes with a pair of functions and verifies the round trip is lossless. */
export function multiSelectRoundTrip<T>(
  value: readonly T[],
  serialize: (v: readonly T[]) => string,
  parse: (s: string) => readonly T[],
  isEqual: MultiSelectEquals = Object.is,
): { text: string; lossless: boolean; value: readonly T[] } {
  const text = serialize(value);
  const back = parse(text);
  const lossless =
    back.length === value.length && back.every((v, i) => isEqual(v, value[i]));
  return { text, lossless, value: back };
}

/** Resolves labels for key-only values; the value itself is never altered. */
export async function multiSelectResolveLabels<T>(
  keys: readonly T[],
  resolve: (keys: readonly T[]) => Promise<ReadonlyMap<T, string>>,
): Promise<{ keys: readonly T[]; labels: ReadonlyMap<T, string> }> {
  return { keys, labels: await resolve(keys) };
}

/** Detects a controlled/uncontrolled flip; returns a dev warning message or null. */
export function multiSelectModeSwitch(
  wasControlled: boolean,
  value: unknown,
): { controlled: boolean; warning: string | null } {
  const controlled = value !== undefined;
  return {
    controlled,
    warning:
      controlled === wasControlled
        ? null
        : `WarMultiSelect switched from ${wasControlled ? 'controlled' : 'uncontrolled'} to ${controlled ? 'controlled' : 'uncontrolled'}; the last defined value is kept.`,
  };
}
