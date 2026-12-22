import { syncFind } from './search-box-query.js';
import { handleSearchRun } from './search-box-query.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { RecentStore } from './history.js';
import { normalizeQuery, parseOperators, splitTerms } from './query.js';
import { parseDateWords, pseudoLocalize, type WarSearchBoxDateRange } from './extras.js';
import { exportSearchBoxTokens, searchBoxTokenNames } from './tooling.js';
import type { WarSearchBoxState } from './search-box-types.js';
import type { SearchBoxHost } from './search-box-host.js';

/** Computes normalizedValue for WarSearchBox. */
export function normalizedValue(host: SearchBoxHost): string {
  return normalizeQuery(host.value, host.normalizeSteps);
}

/** Computes terms for WarSearchBox. */
export function terms(host: SearchBoxHost): string[] {
  return splitTerms(host.normalizedValue);
}

/** Computes input for WarSearchBox. */
export function input(host: SearchBoxHost): HTMLInputElement | null {
  return host.renderRoot.querySelector('input');
}

/** Computes recentStore for WarSearchBox. */
export function recentStore(host: SearchBoxHost): RecentStore | undefined {
  return host.recent
    ? new RecentStore(host.recent, host.recentLimit)
    : undefined;
}

/** Computes savedStore for WarSearchBox. */
export function savedStore(host: SearchBoxHost): RecentStore | undefined {
  return host.saved ? new RecentStore(`saved:${host.saved}`, 20) : undefined;
}

/** Executes clear for WarSearchBox. */
export function clear(host: SearchBoxHost): void {
  if (host.disabled || !host.value) return;
  host.setValue('', true);
  host.input?.focus();
}

/** Executes setQuery for WarSearchBox. */
export function setQuery(host: SearchBoxHost, value: string): void {
  if (typeof value !== 'string') return;
  host.setValue(value, true, true);
}

/** Executes submit for WarSearchBox. */
export function handleSubmit(host: SearchBoxHost): boolean {
  return handleSearchRun(host, 'programmatic');
}

/** Executes setPage for WarSearchBox. */
export function setPage(host: SearchBoxHost, page: number): void {
  if (!Number.isInteger(page) || page < 1 || page === host.page) return;
  host.page = page;
  host.status = msg(host, 'searchBoxPage', { page });
  host.emit('page', { page });
  handleSearchRun(host, 'page');
}

/** Computes refinements for WarSearchBox. */
export function refinements(host: SearchBoxHost): string[] {
  return [...host.chain];
}

/** Executes clearRefinements for WarSearchBox. */
export function applyClearedRefinements(host: SearchBoxHost, from = 0): void {
  host.chain = host.chain.slice(0, from);
  host.emit('refine', { chain: host.refinements });
  syncFind(host);
}

/** Computes conditions for WarSearchBox. */
export function conditions(host: SearchBoxHost): ReturnType<typeof parseOperators> {
  return parseOperators(host.normalizedValue);
}

/** Computes dateRange for WarSearchBox. */
export function dateRange(host: SearchBoxHost): WarSearchBoxDateRange | undefined {
  if (!host.dateParsing) return undefined;
  return (
    host.pickedRange ??
    parseDateWords(host.value, host.localize.locale, host.clock.now())
  );
}

/** Executes clearHistory for WarSearchBox. */
export function clearHistory(host: SearchBoxHost): void {
  host.recentStore?.clear();
  host.history.clear();
  host.answers.clear();
  host.requestUpdate();
}

/** Executes pause for WarSearchBox. */
export function pause(host: SearchBoxHost): void {
  host.frozen = host.entries;
  host.paused = true;
}

/** Executes resume for WarSearchBox. */
export function resume(host: SearchBoxHost): void {
  host.frozen = undefined;
  host.paused = false;
}

/** Executes getState for WarSearchBox. */
export function getState(host: SearchBoxHost): WarSearchBoxState {
  return {
    value: host.value,
    normalized: host.normalizedValue,
    state: host.stateName,
    open: host.menuOpen,
    activeIndex: host.activeIndex,
    options: host.entries.map((entry) => entry.label),
    page: host.page,
    refinements: host.refinements,
    dateRange: host.dateRange,
    composing: host.composing,
    paused: host.paused,
  };
}

/** Computes eventLog for WarSearchBox. */
export function eventLog(host: SearchBoxHost): readonly { type: string; detail: unknown; at: number }[] {
  return [...host.events];
}

/** Executes diagnostics for WarSearchBox. */
export function diagnostics(host: SearchBoxHost): string[] {
  const found: string[] = [];
  if (host.minLength < 0) found.push('min-length must not be negative.');
  if (host.maxSuggestions < 1)
    found.push('max-suggestions below 1 shows no suggestion.');
  if (host.provider && host.places)
    found.push('places replaces provider; set only one of them.');
  if (host.currency && !/^[A-Za-z]{3}$/.test(host.currency))
    found.push('currency must be a three-letter code.');
  if (host.timeZone) {
    try {
      new Intl.DateTimeFormat('en', { timeZone: host.timeZone });
    } catch {
      found.push(`time-zone "${host.timeZone}" is not valid.`);
    }
  }
  return found;
}

/** Executes exportTokens for WarSearchBox. */
export function exportTokens(host: SearchBoxHost): string {
  const style = host.ownerDocument.defaultView?.getComputedStyle(host);
  return exportSearchBoxTokens(
    Object.fromEntries(
      searchBoxTokenNames.map((name) => [
        name,
        style?.getPropertyValue(`--war-search-box-${name}`).trim() ?? '',
      ]),
    ),
  );
}

/** Executes destroy for WarSearchBox. */
export function destroy(host: SearchBoxHost): void {
  host.remove();
}

/** Executes msg for WarSearchBox. */
export function msg(host: SearchBoxHost, key: string, values?: Parameters<LocalizeController['message']>[1],): string {
  const text = host.localize.message(key, values);
  return host.pseudoLocale ? pseudoLocalize(text) : text;
}

/** Executes focus for WarSearchBox. */
export function focus(host: SearchBoxHost, options?: FocusOptions): void {
  if (host.mode !== 'inline') host.open = true;
  host.expanded = true;
  void host.updateComplete.then(() => host.input?.focus(options));
}

/** Executes select for WarSearchBox. */
export function select(host: SearchBoxHost): void {
  host.input?.select();
}
