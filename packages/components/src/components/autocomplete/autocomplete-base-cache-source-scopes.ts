import type { GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { WarElement } from '../../base/war-element.js';
import { clearCache,invalidateCache,offlineFallback,optionParts,partialLoading,prefetch,refineLocally,refresh,renderEmpty,renderGroupHeader,renderListEnd,renderListStart,renderScopes,revalidating,setScope,sourceOptionsOverride,teardownSource } from './autocomplete-cache-source-scopes.js';
import { getAutocompleteHost } from './autocomplete-host.js';

export class AutocompleteBaseCacheSourceScopes extends WarElement {
  private readonly refineLocally = (items: readonly unknown[], query: string,): readonly unknown[] => refineLocally(getAutocompleteHost(this), items, query);

  /** Invalidates cached queries by key or predicate; returns how many were dropped. */
  invalidateCache(match: string | ((key: string) => boolean)): number { return invalidateCache(getAutocompleteHost(this), match); }

  /** Loads a query into the cache without showing it (needs `cache`). */
  prefetch(query = getAutocompleteHost(this).prefetchQuery): void { prefetch(getAutocompleteHost(this), query); }

  /** The visible results come from the cache because the network is unavailable. */
  get offlineFallback(): boolean { return offlineFallback(getAutocompleteHost(this)); }

  /** Drops every cached query result. */
  clearCache(): void { clearCache(getAutocompleteHost(this)); }

  /** Drops the cache and refetches the current query. */
  refresh(): void { refresh(getAutocompleteHost(this)); }

  /** Streaming: a batch has arrived and the source has not finished. */
  get partialLoading(): boolean { return partialLoading(getAutocompleteHost(this)); }

  /** Cached results are shown while a refetch runs. */
  get revalidating(): boolean { return revalidating(getAutocompleteHost(this)); }

  private teardownSource(): void { teardownSource(getAutocompleteHost(this)); }

  /** More options for the async source. */
  protected sourceOptionsOverride(): Partial< import('@warlockcode/warui-core').AsyncSourceOptions<unknown> > { return sourceOptionsOverride(getAutocompleteHost(this)); }

  /** Content at the top and bottom of the list. */
  protected renderListStart(): unknown { return renderListStart(getAutocompleteHost(this)); }

  /** Chooses a scope chip (empty string for all) and fires `scope-change`. */
  setScope(id: string): void { setScope(getAutocompleteHost(this), id); }

  private renderScopes(): unknown { return renderScopes(getAutocompleteHost(this)); }

  protected renderListEnd(): unknown { return renderListEnd(getAutocompleteHost(this)); }

  /** Shown when nothing matches. */
  protected renderEmpty(): unknown { return renderEmpty(getAutocompleteHost(this)); }

  /** Extra part names of one option. */
  protected optionParts(option: OptionItem<unknown>): string { return optionParts(getAutocompleteHost(this), option); }

  protected renderGroupHeader(header: GroupHeaderRow): unknown { return renderGroupHeader(getAutocompleteHost(this), header); }
}
