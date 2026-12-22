import { AutocompleteBaseCreateGroups } from './autocomplete-base-create-groups.js';
import { autoCompleteFeature,hasAutoCompleteFeature } from './autocomplete-features.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import { applyTeardownSource } from './autocomplete-cache-source-scopes.js';

export class AutocompleteBaseDataSource extends AutocompleteBaseCreateGroups {
  private applySetupSource(): void {
    const host = getAutocompleteHost(this);
    applyTeardownSource(host);
    if (!hasAutoCompleteFeature('async')) return;
    const dataSource = this.getEffectiveDataSource();
    if (!dataSource) return;
    const source = new (autoCompleteFeature('async').AsyncSource)<unknown>({
      dataSource,
      debounceMs: host.debounce,
      minLength: host.minLength,
      ...autoCompleteFeature('async').getAsyncOptions(host),
      ...this.sourceOptionsOverride(),
    });
    host.source = source;
    host.unsubscribeSource = source.subscribe(() => this.requestUpdate());
  }

  /** `dataSource`, or the one built from `adapter` + `hooks` + `extraParams`. */
  private getEffectiveDataSource():
    NonNullable<WarAutocomplete['dataSource']> | undefined {
    const host = getAutocompleteHost(this);
    // Without the feature no source is built, so the raw function only says there is one.
    if (host.dataSource)
      return hasAutoCompleteFeature('async')
        ? autoCompleteFeature('async').computeMapGroups(host, host.dataSource)
        : host.dataSource;
    if (!host.adapter) return undefined;
    const adapter = host.hooks
      ? autoCompleteFeature('async').withHooks(host.adapter, host.hooks)
      : host.adapter;
    return autoCompleteFeature('async').adapterDataSource<unknown>(
      adapter,
      () => ({
        ...(host.extraParams ? { extraParams: host.extraParams } : {}),
      }),
    );
  }

  /** Loads a branch's children again on its next expand. */
  reloadTreeNode(key: string): void {
    autoCompleteFeature('treeview').reloadTreeNode(this as unknown as WarAutocomplete, key);
  }

  private resolvePending(
    resolver: (values: readonly unknown[]) => Promise<readonly unknown[]>,
  ): void {
    autoCompleteFeature('extras').resolvePending(this as unknown as WarAutocomplete, resolver);
  }

  private applyRefreshSections(): void {
    if (!getAutocompleteHost(this).composer) return;
    autoCompleteFeature('sections').refreshSections(this as unknown as WarAutocomplete);
  }
}
