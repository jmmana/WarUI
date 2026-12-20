import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseFormState } from './autocomplete-base-form-state.js';
import { autoCompleteFeature } from './autocomplete-features.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import type { AutoCompleteTreeRow } from './autocomplete-tree.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseGroups extends AutocompleteBaseFormState {
  private applyAcSyncTree(): void {
    const host = getAutocompleteHost(this);
    if (!host.treeData) {
      host.acTreeFlat = undefined;
      host.acTreeByItem = new Map();
      return;
    }
    autoCompleteFeature('treeview').acSyncTree(this as unknown as WarAutocomplete);
  }

  private getAcTreeVisible(
    flat: readonly OptionItem<unknown>[],
    query: string,
  ): readonly OptionItem<unknown>[] {
    return autoCompleteFeature('treeview').acTreeVisible(this as unknown as WarAutocomplete, flat, query);
  }

  private isAcTreeSelectable(row: AutoCompleteTreeRow): boolean {
    return autoCompleteFeature('treeview').acTreeSelectable(this as unknown as WarAutocomplete, row);
  }

  /** Expands or collapses a branch by key; fires `node-expand` / `node-collapse`. */
  toggleTreeNode(key: string, expand?: boolean): void {
    autoCompleteFeature('treeview').toggleTreeNode(this as unknown as WarAutocomplete, key, expand);
  }
}
