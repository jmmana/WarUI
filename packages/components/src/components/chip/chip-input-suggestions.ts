import {
  MAX_SUGGESTIONS,
  formatChipInputText,
  isChipInputThenable,
} from './chip-input-model.js';
import { applyChipInputText } from './chip-input-items.js';
import { getChipInputText, getChipInputKey } from './chip-input-text.js';
import type { WarChipInputHost } from './chip-input-host.js';

/** Close chip input suggestions. */
export function closeChipInputSuggestions(host: WarChipInputHost): void {
  host.suggestionRun++;
  host.controller?.abort();
  host.listOpen = false;
  host.busy = false;
  host.options = [];
  host.activeIndex = -1;
}

/** Filter chip input suggestions: normalised, unique, matching the query and not already taken. */
function computeChipInputSuggestions(
  host: WarChipInputHost,
  list: readonly string[],
  query: string,
): string[] {
  const needle = getChipInputKey(host, formatChipInputText(query));
  const taken = new Set(
    host.items.map((item) => getChipInputKey(host, item.text)),
  );
  const seen = new Set<string>();
  const options: string[] = [];
  for (const entry of Array.isArray(list) ? list : []) {
    if (typeof entry !== 'string') continue;
    const text = formatChipInputText(entry);
    const key = getChipInputKey(host, text);
    if (!text || seen.has(key)) continue;
    if (needle && !key.includes(needle)) continue;
    if (
      taken.has(key) &&
      host.duplicates !== 'allow' &&
      host.duplicates !== 'flag'
    )
      continue;
    seen.add(key);
    options.push(text);
    if (options.length >= MAX_SUGGESTIONS) break;
  }
  return options;
}

/** Refresh chip input suggestions. */
export async function syncChipInputSuggestions(
  host: WarChipInputHost,
  query: string,
  force = false,
): Promise<void> {
  const source = host.suggestions;
  if (!source || (!query && !force)) {
    closeChipInputSuggestions(host);
    return;
  }
  host.controller?.abort();
  const controller = new AbortController();
  host.controller = controller;
  const run = ++host.suggestionRun;
  let list: readonly string[];
  try {
    const result =
      typeof source === 'function' ? source(query, controller.signal) : source;
    if (isChipInputThenable(result)) {
      host.busy = true;
      host.listOpen = true;
      host.announce(getChipInputText(host, 'loading'));
    }
    list = await result;
  } catch {
    if (run === host.suggestionRun) {
      host.busy = false;
      host.options = [];
    }
    return;
  }
  if (run !== host.suggestionRun) return; // a newer request superseded this one
  const options = computeChipInputSuggestions(host, list, query);
  host.busy = false;
  host.options = options;
  host.activeIndex = -1;
  host.listOpen = true;
  host.announce(
    options.length
      ? getChipInputText(host, 'suggestionsCount', { count: options.length })
      : getChipInputText(host, 'noMatches'),
  );
}

/** Pick chip input suggestion. */
export function applyChipInputSuggestion(
  host: WarChipInputHost,
  option: string,
): void {
  if (applyChipInputText(host, option)) {
    host.draft = '';
    closeChipInputSuggestions(host);
  }
  host.input?.focus();
}
