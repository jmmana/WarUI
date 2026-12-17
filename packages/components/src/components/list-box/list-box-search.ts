import { matchScore, readText, type WarListBoxEntry, type WarListBoxMatchOptions } from './list-box-model.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';

/** Computes matching for WarListBox. */
export function matching(host: ListBoxHost): WarListBoxMatchOptions {
  return {
    mode: host.filterMode,
    ignoreAccents: host.ignoreAccents,
    caseSensitive: host.caseSensitive,
    locale: host.language,
  };
}

/** Executes score for WarListBox. */
export function score(host: ListBoxHost, entry: WarListBoxEntry, query: string): number {
  if (host.filter) return host.filter(entry.item, query) ? 0 : -1;
  const fields = host.searchFields ?? [host.textField];
  let best = -1;
  for (const field of fields) {
    const text =
      field === host.textField ? entry.text : readText(entry.item, field);
    const score = matchScore(text, query, host.matching);
    if (score >= 0 && (best < 0 || score < best)) best = score;
  }
  if (best < 0 && host.searchGroups && host.groupField) {
    const group = readText(entry.item, host.groupField);
    if (matchScore(group, query, host.matching) >= 0) best = 500;
  }
  return best;
}

/** Executes search for WarListBox. */
export async function search(host: ListBoxHost, query: string): Promise<void> {
  host.query = query;
  host.pages = 1;
  host.matchIndex = 0;
  host.send('search', { query });
  if (host.searchHistory && query.trim().length > 1)
    host.later(
      'history',
      () => {
        host.searches = [
          query,
          ...host.searches.filter((q) => !query.startsWith(q) && q !== query),
        ].slice(0, host.historyLimit);
        host.requestUpdate();
      },
      600,
    );
  if (host.loadItems) {
    const request = ++host.request;
    host.busy = true;
    try {
      const items = await host.loadItems(query);
      if (request !== host.request) return;
      host.remote = items;
      host.thrown = '';
    } catch (error) {
      if (request === host.request) host.fail(error);
    } finally {
      if (request === host.request) host.busy = false;
      host.requestUpdate();
    }
    return;
  }
  await host.updateComplete;
  host.speak(
    host.text('listBoxResults', {
      count: host.shown.filter((e) => !e.separator).length,
    }),
    'normal',
  );
  if (host.findMode) host.showMatch();
}

/** Computes matchedValues for WarListBox. */
export function matchedValues(host: ListBoxHost): string[] {
  const query = host.query || host.highlight;
  return query
    ? host.shown
        .filter((e) => !e.separator && host.score(e, query) >= 0)
        .map((e) => e.value)
    : [];
}

/** Executes showMatch for WarListBox. */
export function showMatch(host: ListBoxHost): void {
  const value = host.matchedValues[host.matchIndex];
  if (value) host.setActive(value);
  host.requestUpdate();
}

/** Executes nextMatch for WarListBox. */
export function nextMatch(host: ListBoxHost, step = 1): void {
  const total = host.matchedValues.length;
  if (!total) return;
  host.matchIndex = (host.matchIndex + step + total) % total;
  host.showMatch();
}

/** Executes toggleFacet for WarListBox. */
export function toggleFacet(host: ListBoxHost, field: string, value: string): void {
  const key = `${field}=${value}`;
  if (host.facetsOn.has(key)) host.facetsOn.delete(key);
  else host.facetsOn.add(key);
  host.pages = 1;
  host.send('facet-change', { facets: [...host.facetsOn] });
  host.requestUpdate();
}

/** Executes typeTo for WarListBox. */
export function typeTo(host: ListBoxHost, char: string): void {
  host.typed += char.toLocaleLowerCase(host.language);
  host.later('typeahead', () => (host.typed = ''), host.typeaheadDelay);
  const list = host.navigable.filter((e) => host.enabled(e));
  const start = list.findIndex((e) => e.value === host.activeValue);
  const same = [...host.typed].every((c) => c === host.typed[0]);
  const needle = same ? host.typed[0]! : host.typed;
  const from = start + (same ? 1 : 0);
  for (let i = 0; i < list.length; i += 1) {
    const entry = list[(from + i + list.length) % list.length]!;
    if (
      matchScore(entry.text, needle, {
        ...host.matching,
        mode: 'starts-with',
      }) === 0
    ) {
      host.setActive(entry.value);
      return;
    }
  }
}
