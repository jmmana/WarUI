import { readText, toEntries, type WarListBoxEntry, type WarListBoxInput, type WarListBoxItem } from './list-box-model.js';
import type { ListBoxHost } from './list-box-host.js';

/** Computes source for WarListBox. */
export function source(host: ListBoxHost): readonly WarListBoxInput[] {
  return host.remote ?? host.items;
}

/** Computes entries for WarListBox. */
export function entries(host: ListBoxHost): WarListBoxEntry[] {
  const items = host.source;
  const key = `${host.valueField}/${host.textField}`;
  if (host.entriesCache?.items !== items || host.entriesCache.key !== key)
    host.entriesCache = {
      items,
      key,
      entries: toEntries(items, host.valueField, host.textField),
    };
  return host.entriesCache.entries;
}

/** Executes entry for WarListBox. */
export function entry(host: ListBoxHost, value: string | null): WarListBoxEntry | undefined {
  return value === null
    ? undefined
    : host.entries.find((e) => e.value === value);
}

/** Computes selectedItems for WarListBox. */
export function selectedItems(host: ListBoxHost): WarListBoxItem[] {
  const chosen = new Set(host.value);
  return host.entries.filter((e) => chosen.has(e.value)).map((e) => e.item);
}

/** Executes groupOf for WarListBox. */
export function groupOf(host: ListBoxHost, entry: WarListBoxEntry): string {
  if (host.pinned?.includes(entry.value)) return host.text('listBoxPinned');
  if (host.recent && host.recentValues.includes(entry.value))
    return host.text('listBoxRecent');
  return host.groupField ? readText(entry.item, host.groupField) : '';
}

/** Returns the entries that match the query, or the visible rows of the expanded tree when there is none. */
function getQueryMatches(host: ListBoxHost, source: WarListBoxEntry[]): WarListBoxEntry[] {
  let list = source;
  const expanded = new Set(host.expandedKeys ?? []);
  const query = host.findMode || host.loadItems ? '' : host.query;
  if (query) {
    const scores = new Map<string, number>();
    for (const entry of list) {
      if (entry.separator) continue;
      const score = host.score(entry, query);
      if (score >= 0) scores.set(entry.value, score);
    }
    list = list.filter((e) => scores.has(e.value));
    if (host.rank)
      list = [...list].sort(
        (a, b) => host.rank!(a.item, query) - host.rank!(b.item, query),
      );
    else if (host.filterMode === 'fuzzy')
      list = [...list].sort(
        (a, b) => scores.get(a.value)! - scores.get(b.value)!,
      );
  } else {
    list = list.filter((entry) => {
      let parent = entry.parent;
      while (parent !== null) {
        if (!expanded.has(parent)) return false;
        parent = host.entry(parent)?.parent ?? null;
      }
      return true;
    });
  }
  return list;
}

/** Returns the entries that match every active facet. */
function getFacetMatches(host: ListBoxHost, source: WarListBoxEntry[]): WarListBoxEntry[] {
  let list = source;
  for (const key of host.facetsOn) {
    const at = key.indexOf('=');
    const field = key.slice(0, at);
    const wanted = [...host.facetsOn]
      .filter((k) => k.startsWith(`${field}=`))
      .map((k) => k.slice(at + 1));
    list = list.filter((e) => wanted.includes(readText(e.item, field)));
  }
  return list;
}

/** Returns the entries sorted by the comparer or the sort field; folders first for the files preset. */
function getSortedEntries(host: ListBoxHost, source: WarListBoxEntry[]): WarListBoxEntry[] {
  const sortField =
    host.preset === 'files' && !host.sortBy ? host.textField : host.sortBy;
  if (!host.comparer && !sortField) return source;
  const collator = new Intl.Collator(host.language, { numeric: true });
  const direction = host.sortDirection === 'desc' ? -1 : 1;
  return [...source].sort((a, b) => {
    if (host.preset === 'files') {
      const folders =
        Number(Boolean(b.item['folder'])) -
        Number(Boolean(a.item['folder']));
      if (folders) return folders;
    }
    if (host.comparer) return direction * host.comparer(a.item, b.item);
    return (
      direction *
      collator.compare(
        sortField === host.textField ? a.text : readText(a.item, sortField),
        sortField === host.textField ? b.text : readText(b.item, sortField),
      )
    );
  });
}

/** Computes shown for WarListBox. */
export function getShownEntries(host: ListBoxHost): WarListBoxEntry[] {
  let list = getFacetMatches(host, getQueryMatches(host, host.entries));
  list = getSortedEntries(host, list);
  if (host.pinned?.length || (host.recent && host.recentValues.length)) {
    const weight = (e: WarListBoxEntry) =>
      host.pinned?.includes(e.value)
        ? 0
        : host.recent && host.recentValues.includes(e.value)
          ? 1
          : 2;
    list = [...list].sort((a, b) => weight(a) - weight(b));
  }
  if (host.pageSize > 0 && !host.loadMore)
    list = list.slice(0, host.pageSize * host.pages);
  return list;
}

export { getShownEntries as shown };

/** Executes enabled for WarListBox. */
export function enabled(host: ListBoxHost, entry: WarListBoxEntry | undefined): boolean {
  return !!entry && !entry.separator && !entry.item.disabled;
}

/** Computes locked for WarListBox. */
export function locked(host: ListBoxHost): boolean {
  return host.disabled || host.disabledByForm || host.readOnly;
}

/** Computes navigable for WarListBox. */
export function navigable(host: ListBoxHost): WarListBoxEntry[] {
  return host.shown.filter(
    (e) => !e.separator && !host.collapsed.has(host.groupOf(e)),
  );
}

/** Executes valueOf for WarListBox. */
export function valueOf(host: ListBoxHost, item: WarListBoxInput): string {
  return typeof item === 'string'
    ? item
    : readText(item, host.valueField) || readText(item, host.textField);
}

/** Executes readOptions for WarListBox. */
export function readOptions(host: ListBoxHost): void {
  const options = [...host.querySelectorAll(':scope > option')];
  if (!options.length || host.items.length) return;
  host.items = options.map((o) => ({
    [host.valueField]: o.getAttribute('value') ?? o.textContent.trim(),
    [host.textField]: o.textContent.trim(),
    disabled: o.hasAttribute('disabled'),
  }));
  const selected = options
    .filter((o) => o.hasAttribute('selected'))
    .map((o) => o.getAttribute('value') ?? o.textContent.trim());
  if (selected.length && !host.value.length) host.value = selected;
}
