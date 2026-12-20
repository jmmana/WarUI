import type { GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { html,nothing } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';
import { autoCompleteDisplayName } from './autocomplete-i18n.js';
import type { AutoCompleteScope } from './autocomplete-scope.js';

/** Handles refineLocally callback for WarAutocomplete. */
export function refineLocally(host: AutocompleteHost, items: readonly unknown[], query: string,): readonly unknown[] {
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

/** Executes invalidateCache for WarAutocomplete. */
export function invalidateCache(host: AutocompleteHost, match: string | ((key: string) => boolean)): number {
  return host.cacheStore?.invalidate(match) ?? 0;
}

/** Executes prefetch for WarAutocomplete. */
export function prefetch(host: AutocompleteHost, query = host.prefetchQuery): void {
  host.source?.prefetch(query);
}

/** Computes offlineFallback for WarAutocomplete. */
export function offlineFallback(host: AutocompleteHost): boolean {
  return host.source?.offlineFallback ?? false;
}

/** Executes clearCache for WarAutocomplete. */
export function clearCache(host: AutocompleteHost): void {
  host.source?.clearCache();
}

/** Executes refresh for WarAutocomplete. */
export function refresh(host: AutocompleteHost): void {
  host.source?.refresh();
}

/** Computes partialLoading for WarAutocomplete. */
export function partialLoading(host: AutocompleteHost): boolean {
  return host.source?.partialLoading ?? false;
}

/** Computes revalidating for WarAutocomplete. */
export function revalidating(host: AutocompleteHost): boolean {
  return host.source?.revalidating ?? false;
}

/** Executes teardownSource for WarAutocomplete. */
export function teardownSource(host: AutocompleteHost): void {
  host.unsubscribeSource?.();
  host.unsubscribeSource = undefined;
  host.source?.dispose();
  host.source = undefined;
  host.sourceItems = undefined;
}

/** Executes sourceOptionsOverride for WarAutocomplete. */
export function sourceOptionsOverride(host: AutocompleteHost): Partial< import('@warlockcode/warui-core').AsyncSourceOptions<unknown> > {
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
export function renderListEnd(host: AutocompleteHost): unknown {
  return nothing;
}

/** Executes renderEmpty for WarAutocomplete. */
export function renderEmpty(host: AutocompleteHost): unknown {
  return host.noResultsText;
}

/** Executes optionParts for WarAutocomplete. */
export function optionParts(host: AutocompleteHost, option: OptionItem<unknown>): string {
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
