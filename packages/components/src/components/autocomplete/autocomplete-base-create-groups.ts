import type { GroupModelConfig } from '@warlockcode/warui-core/listbox/group-model';
import { AutocompleteBaseCompletionPaste } from './autocomplete-base-completion-paste.js';
import { collapseGroup,commitCreate,expandGroup,getGroupState,groupConfig,groupStorage,measureTags,renderCreateRow,renderSelectAll,showMoreInGroup,toggleGroup } from './autocomplete-create-groups.js';
import { getAutocompleteHost } from './autocomplete-host.js';

export class AutocompleteBaseCreateGroups extends AutocompleteBaseCompletionPaste {
  private measureTags(): void { measureTags(getAutocompleteHost(this)); }

  private renderCreateRow(): unknown { return renderCreateRow(getAutocompleteHost(this)); }

  private commitCreate(text: string): void { commitCreate(getAutocompleteHost(this), text); }

  private renderSelectAll(): unknown { return renderSelectAll(getAutocompleteHost(this)); }

  private groupConfig(): GroupModelConfig<unknown> { return groupConfig(getAutocompleteHost(this)); }

  private groupStorage(): import('@warlockcode/warui-core').CollapseStorage { return groupStorage(getAutocompleteHost(this)); }

  /** Collapses a group (needs `collapsible-groups`). */
  collapseGroup(key: string): void { collapseGroup(getAutocompleteHost(this), key); }

  expandGroup(key: string): void { expandGroup(getAutocompleteHost(this), key); }

  toggleGroup(key: string): void { toggleGroup(getAutocompleteHost(this), key); }

  /** Reveals every option of a group cut by `group-limit`. */
  showMoreInGroup(key: string): void { showMoreInGroup(getAutocompleteHost(this), key); }

  /** Collapsed group keys. */
  getGroupState(): readonly string[] { return getGroupState(getAutocompleteHost(this)); }
}
