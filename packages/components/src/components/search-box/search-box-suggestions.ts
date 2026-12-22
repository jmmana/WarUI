import { handleSearchRun } from './search-box-query.js';
import { msg } from './search-box-api.js';
import { parseList } from './query.js';
import { inlineCompletion, matchSuggestions, parseSuggestions, parseSynonyms, type Suggestion } from './suggest.js';
import type { Entry } from './search-box-types.js';
import type { SearchBoxHost } from './search-box-host.js';

/** Computes items for WarSearchBox. */
export function items(host: SearchBoxHost): Suggestion[] {
  return host.fetched
    ? [...host.fetched]
    : parseSuggestions(host.suggestions);
}

/** Collects recent, saved, and popular entries when the search query is empty. */
function collectEmptyEntries(host: SearchBoxHost): Entry[] {
    const recent = (host.recentStore?.list() ?? []).map<Entry>((label) => ({
      id: '',
      kind: 'recent',
      label,
      ranges: [],
    }));
    const saved = (host.savedStore?.list() ?? []).map<Entry>((label) => ({
      id: '',
      kind: 'saved',
      label,
      ranges: [],
    }));
    const popular = parseList(host.popular).map<Entry>((label) => ({
      id: '',
      kind: 'popular',
      label,
      ranges: [],
    }));
    return [...recent, ...saved, ...popular];
}

/** Collects, sorts, and groups matching suggestion entries for an active query. */
function getQueryEntries(host: SearchBoxHost, query: string): Entry[] {
  let entries: Entry[] = [];
    const options = {
      fuzzy: host.fuzzy,
      synonyms: parseSynonyms(host.synonyms),
    };
    const matches = matchSuggestions(host.items, query, {
      ...options,
      limit: 999,
    });
    const pool = host.fetched
      ? host.items.map(
          (item) =>
            matches.find((match) => match.item === item) ?? {
              item,
              ranges: [] as Array<[number, number]>,
            },
        )
      : matches;
    if (host.sortSuggestions) {
      const collator = new Intl.Collator(host.localize.locale, {
        numeric: true,
        sensitivity: 'base',
      });
      pool.sort((a, b) => collator.compare(a.item.label, b.item.label));
    }
    entries = pool.slice(0, host.maxSuggestions).map<Entry>((match) => ({
      id: '',
      kind: 'suggestion',
      label: match.item.label,
      ...(match.item.group && { group: match.item.group }),
      ...(match.item.detail && { detail: match.item.detail }),
      ranges: match.ranges,
      suggestion: match.item,
    }));
    const order = [...new Set(entries.map((entry) => entry.group ?? ''))];
    entries.sort(
      (a, b) => order.indexOf(a.group ?? '') - order.indexOf(b.group ?? ''),
    );
    if (host.places)
      entries.push({
        id: '',
        kind: 'manual',
        label: msg(host, 'searchBoxManual', { value: host.value }),
        ranges: [],
      });
  return entries;
}

/** Computes entries for WarSearchBox. */
export function getMenuEntries(host: SearchBoxHost): Entry[] {
  if (host.frozen) return host.frozen;
  const query = host.normalizedValue;
  const entries: Entry[] = !query
    ? collectEmptyEntries(host)
    : query.length >= host.minLength
      ? getQueryEntries(host, query)
      : [];
  return entries.map((entry, index) => ({ ...entry, id: `option-${index}` }));
}

/** Executes requestSuggestions for WarSearchBox. */
export function loadSuggestions(host: SearchBoxHost): void {
  const provider = host.places ?? host.provider;
  const query = host.normalizedValue;
  host.controller?.abort();
  if (!provider || !query || query.length < host.minLength) {
    host.fetched = undefined;
    host.fetching = false;
    host.fetchError = '';
    return;
  }
  const cached = host.answers.get(query);
  if (cached) {
    host.fetched = cached;
    host.fetching = false;
    return;
  }
  const controller = new AbortController();
  host.controller = controller;
  host.fetching = true;
  host.fetchError = '';
  provider(query, controller.signal).then(
    (items) => {
      if (controller.signal.aborted) return;
      const parsed = parseSuggestions([...items]);
      host.answers.set(query, parsed);
      if (host.answers.size > host.cache)
        host.answers.delete(host.answers.keys().next().value ?? '');
      host.fetched = parsed;
      host.fetching = false;
    },
    (reason: unknown) => {
      if (controller.signal.aborted) return;
      host.fetching = false;
      host.fetchError =
        reason instanceof Error && reason.message
          ? reason.message
          : msg(host, 'searchBoxError');
    },
  );
}

/** Executes setMenu for WarSearchBox. */
export function setMenu(host: SearchBoxHost, open: boolean): void {
  if (host.menuOpen === open) return;
  host.menuOpen = open;
  if (!open) host.activeIndex = -1;
  host.emit('open', { open });
}

/** Executes choose for WarSearchBox. */
export function applyChosenEntry(host: SearchBoxHost, entry: Entry): void {
  if (entry.kind === 'manual') {
    host.emit('manual', { value: host.value });
    setMenu(host, false);
    handleSearchRun(host, 'select');
    return;
  }
  host.setValue(entry.suggestion?.value ?? entry.label, true);
  host.status = msg(host, 'searchBoxSelected', {
    item: entry.label,
  });
  host.emit('select', {
    label: entry.label,
    kind: entry.kind,
    suggestion: entry.suggestion,
  });
  setMenu(host, false);
  handleSearchRun(host, 'select');
}

/** Computes ghost for WarSearchBox. */
export function ghost(host: SearchBoxHost): string {
  if (!host.inline || !host.focused || !host.value) return '';
  return inlineCompletion(host.items, host.value);
}
