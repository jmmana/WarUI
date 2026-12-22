import { AsyncSource } from '@warlockcode/warui-core/listbox/async-source';
import { Matcher } from '@warlockcode/warui-core/listbox/matcher';
import type {
  WarCommandItem,
  WarCommandProvider,
} from './command-palette-types.js';

export type PaletteSearchState = 'loading' | 'ready' | 'error';

const matcher = new Matcher({ ignoreDiacritics: true });

/** The items whose title, description, group or keywords hold the query. */
export function getMatchingItems(
  items: readonly WarCommandItem[],
  query: string,
): readonly WarCommandItem[] {
  const needle = matcher.normalizeQuery(query);
  return items.filter((item) =>
    matcher.matchNormalized(
      needle,
      [item.title, item.description, item.group, item.keywords].join(' '),
    ),
  );
}

/** Puts the items of a group together, keeping the order of first appearance. */
export function getGroups(
  items: readonly WarCommandItem[],
): [string, WarCommandItem[]][] {
  const groups = new Map<string, WarCommandItem[]>();
  for (const item of items) {
    const name = item.group ?? '';
    const members = groups.get(name);
    if (members) members.push(item);
    else groups.set(name, [item]);
  }
  return [...groups];
}

/** An async search: debounced, aborted when replaced, never out of order. */
export function createProviderSource(
  provider: WarCommandProvider,
): AsyncSource<WarCommandItem> {
  return new AsyncSource<WarCommandItem>({
    dataSource: ({ query, signal }) => provider(query, { signal }),
    debounceMs: 150,
  });
}
