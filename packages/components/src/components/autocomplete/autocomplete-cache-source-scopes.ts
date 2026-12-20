import type { GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { html,nothing } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';
import { autoCompleteDisplayName } from './autocomplete-i18n.js';
import type { AutoCompleteScope } from './autocomplete-scope.js';

/** Handles computeRefineLocally callback for WarAutocomplete. */
export function computeRefineLocally(host: AutocompleteHost, items: readonly unknown[], query: string,): readonly unknown[] {
  const needle = query.trim().toLowerCase();
  return items.filter((item) =>
    (host.itemToString
      ? host.itemToString(item)
      : String(
          typeof item === 'object' && item && host.textField
            ? (item as Record<string, unknown>)[host.textField]
            : item,
        )
    )
      .toLowerCase()
      .includes(needle),
  );
}

/** Executes computeInvalidateCache for WarAutocomplete. */
export function computeInvalidateCache(host: AutocompleteHost, match: string | ((key: string) => boolean)): number {
  return host.cacheStore?.invalidate(match) ?? 0;
}

/** Executes applyPrefetch for WarAutocomplete. */
export function applyPrefetch(host: AutocompleteHost, query = host.prefetchQuery): void {
  host.source?.prefetch(query);
}

/** Computes isOfflineFallback for WarAutocomplete. */
export function isOfflineFallback(host: AutocompleteHost): boolean {
  return host.source?.offlineFallback ?? false;
}

/** Executes applyClearCache for WarAutocomplete. */
export function applyClearCache(host: AutocompleteHost): void {
  host.source?.clearCache();
}

/** Executes applyRefresh for WarAutocomplete. */
export function applyRefresh(host: AutocompleteHost): void {
  host.source?.refresh();
}

/** Computes isPartialLoading for WarAutocomplete. */
export function isPartialLoading(host: AutocompleteHost): boolean {
  return host.source?.partialLoading ?? false;
}

/** Computes isRevalidating for WarAutocomplete. */
export function isRevalidating(host: AutocompleteHost): boolean {
  return host.source?.revalidating ?? false;
}

/** Executes applyTeardownSource for WarAutocomplete. */
export function applyTeardownSource(host: AutocompleteHost): void {
  host.unsubscribeSource?.();
  host.unsubscribeSource = undefined;
  host.source?.dispose();
  host.source = undefined;
  host.sourceItems = undefined;
}

/** Executes getSourceOptionsOverride for WarAutocomplete. */
export function getSourceOptionsOverride(): Partial< import('@warlockcode/warui-core').AsyncSourceOptions<unknown> > {
  return {};
}

/** Executes renderListStart for WarAutocomplete. */
export function renderListStart(host: AutocompleteHost): unknown {
  return html`${host.renderSheetHeader()}${host.renderPastePreview()}${host.renderScopes()}`;
}

/** Executes setScope for WarAutocomplete. */
export function setScope(host: AutocompleteHost, id: string): void {
  if (id === host.activeScope) return;
  host.activeScope = id;
  host.emit('scope-change', { scope: id });
  host.requestUpdate();
}

/** Executes renderScopes for WarAutocomplete. */
export function renderScopes(host: AutocompleteHost): unknown {
  if (!host.scopes || host.scopes.length === 0) return nothing;
  const all: AutoCompleteScope[] = [{ id: '', label: 'All' }, ...host.scopes];
  return html`<div part="scopes" role="group" aria-label="Scope">
    ${all.map((s) => {
      const count = s.id ? host.scopeCountMap[s.id] : undefined;
      return html`<button
        part=${host.activeScope === s.id ? 'scope scope-active' : 'scope'}
        type="button"
        tabindex="-1"
        aria-pressed=${String(host.activeScope === s.id)}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${() => host.setScope(s.id)}
      >
        ${s.label}${count === undefined ? nothing : html` <span part="scope-count">${count}</span>`}
      </button>`;
    })}
  </div>`;
}

/** Executes renderListEnd for WarAutocomplete. */
export function renderListEnd(): unknown {
  return nothing;
}

/** Executes renderEmpty for WarAutocomplete. */
export function renderEmpty(host: AutocompleteHost): unknown {
  return host.noResultsText;
}

/** Executes getOptionParts for WarAutocomplete. */
export function getOptionParts(host: AutocompleteHost, option: OptionItem<unknown>): string {
  void option;
  return '';
}

/** Executes renderGroupHeader for WarAutocomplete. */
export function renderGroupHeader(host: AutocompleteHost, header: GroupHeaderRow): unknown {
  if (host.displayNamesType && !host.groupHeaderTemplate)
    return autoCompleteDisplayName(
      header.label,
      host.displayNamesType,
      host.locale,
    );
  if (host.groupHeaderTemplate)
    return host.groupHeaderTemplate({
      key: header.key,
      label: header.label,
      count: header.count,
      total: header.total,
    });
  return header.label;
}
