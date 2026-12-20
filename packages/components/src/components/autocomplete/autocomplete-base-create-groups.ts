import type { GroupModelConfig } from '@warlockcode/warui-core/listbox/group-model';
import { AutocompleteBaseCompletionPaste } from './autocomplete-base-completion-paste.js';
import { applyCollapseGroup,applyCommitCreate,applyExpandGroup,getGroupState,getGroupConfig,getGroupStorage,measureTags,renderCreateRow,renderSelectAll,openMoreInGroup,toggleGroup } from './autocomplete-create-groups.js';
import { getAutocompleteHost } from './autocomplete-host.js';

export class AutocompleteBaseCreateGroups extends AutocompleteBaseCompletionPaste {
  private measureTags(): void { measureTags(getAutocompleteHost(this)); }

  private renderCreateRow(): unknown { return renderCreateRow(getAutocompleteHost(this)); }

  private applyCommitCreate(text: string): void { applyCommitCreate(getAutocompleteHost(this), text); }

  private renderSelectAll(): unknown { return renderSelectAll(getAutocompleteHost(this)); }

  private getGroupConfig(): GroupModelConfig<unknown> { return getGroupConfig(getAutocompleteHost(this)); }

  private getGroupStorage(): import('@warlockcode/warui-core').CollapseStorage { return getGroupStorage(getAutocompleteHost(this)); }

  /** Collapses a group (needs `collapsible-groups`). */
  collapseGroup(key: string): void { applyCollapseGroup(getAutocompleteHost(this), key); }

  expandGroup(key: string): void { applyExpandGroup(getAutocompleteHost(this), key); }

  toggleGroup(key: string): void { toggleGroup(getAutocompleteHost(this), key); }

  /** Reveals every option of a group cut by `group-limit`. */
  showMoreInGroup(key: string): void { openMoreInGroup(getAutocompleteHost(this), key); }

  /** Collapsed group keys. */
  getGroupState(): readonly string[] { return getGroupState(getAutocompleteHost(this)); }
}
