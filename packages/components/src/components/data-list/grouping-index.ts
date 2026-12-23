import type { WarDataListGroup } from './grouping-types.js';
import { flatGroups, makeCollator } from './grouping-build.js';

/** Ids of every group that should start collapsed according to a rule. */
export function initialCollapsed(
  groups: readonly WarDataListGroup[],
  rule:
    | 'none'
    | 'all'
    | 'except-first'
    | ((group: WarDataListGroup) => boolean)
    | undefined,
): Set<string> {
  const result = new Set<string>();
  const all = flatGroups(groups);
  if (!rule || rule === 'none') return result;
  if (rule === 'all') all.forEach((g) => result.add(g.id));
  else if (rule === 'except-first')
    all.forEach((g, i) => {
      if (g !== all[0]) result.add(g.id);
      void i;
    });
  else
    for (const group of all) {
      try {
        if (rule(group)) result.add(group.id);
      } catch {
        /* a throwing rule leaves the group expanded */
      }
    }
  return result;
}


/** Drops ids that no longer exist so state does not leak across data refreshes. */
export function pruneIds(
  ids: ReadonlySet<string>,
  groups: readonly WarDataListGroup[],
): Set<string> {
  const known = new Set(flatGroups(groups).map((g) => g.id));
  return new Set([...ids].filter((id) => known.has(id)));
}


// ---------------------------------------------------------------- index bar

/** First letter for the index bar: diacritics stripped, uppercase, '#' for non-letters. */
export function indexLetter(label: string, locale?: string): string {
  const trimmed = label.trim();
  if (!trimmed) return '#';
  const first = [...trimmed.normalize('NFD')][0]!;
  const upper = first.toLocaleUpperCase(locale);
  return /\p{L}/u.test(upper) ? upper : '#';
}


export interface WarDataListIndexEntry {
  letter: string;
  groupId?: string;
  disabled: boolean;
}


/** Index entries for the alphabet; letters without a group are disabled. */
export function buildIndex(
  groups: readonly WarDataListGroup[],
  options: { alphabet?: string[]; locale?: string; showEmpty?: boolean } = {},
): WarDataListIndexEntry[] {
  const first = new Map<string, string>();
  for (const group of groups) {
    const letter = indexLetter(group.label, options.locale);
    if (!first.has(letter)) first.set(letter, group.id);
  }
  const letters = options.alphabet?.length
    ? options.alphabet
    : [...first.keys()].sort(makeCollator(options.locale).compare);
  const entries = letters.map((letter) => ({
    letter,
    groupId: first.get(letter),
    disabled: !first.has(letter),
  }));
  return options.showEmpty === false
    ? entries.filter((entry) => !entry.disabled)
    : entries;
}


export const LATIN_ALPHABET = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', '#'];
