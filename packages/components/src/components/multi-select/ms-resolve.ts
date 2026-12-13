/** Resolving selected values that are not in the loaded options (pure). */

export type MultiSelectUnresolvedStrategy = 'keep' | 'flag' | 'drop';

export type MultiSelectUnresolvedReason = 'missing' | 'failed';

export interface MultiSelectResolved {
  value: unknown;
  label: string;
}

export type MultiSelectResolveValues = (
  values: readonly unknown[],
) => Promise<readonly MultiSelectResolved[]>;

export interface MultiSelectResolveOutcome {
  found: readonly MultiSelectResolved[];
  unresolved: ReadonlyMap<unknown, MultiSelectUnresolvedReason>;
}

/** Asks the resolver for labels; absent ids are 'missing', a rejection marks all 'failed'. */
export async function multiSelectResolve(
  values: readonly unknown[],
  resolver: MultiSelectResolveValues,
): Promise<MultiSelectResolveOutcome> {
  const unresolved = new Map<unknown, MultiSelectUnresolvedReason>();
  try {
    const found = await resolver(values);
    const ids = new Set(found.map((f) => f.value));
    for (const v of values) if (!ids.has(v)) unresolved.set(v, 'missing');
    return { found, unresolved };
  } catch {
    for (const v of values) unresolved.set(v, 'failed');
    return { found: [], unresolved };
  }
}

/** Values to remove for a strategy: only a 'drop' strategy removes missing ids (failed ones are kept for retry). */
export function multiSelectUnresolvedDrops(
  unresolved: ReadonlyMap<unknown, MultiSelectUnresolvedReason>,
  strategy: MultiSelectUnresolvedStrategy,
): unknown[] {
  if (strategy !== 'drop') return [];
  return [...unresolved].filter(([, r]) => r === 'missing').map(([v]) => v);
}
