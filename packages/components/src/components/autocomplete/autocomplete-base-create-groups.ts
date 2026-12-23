import { AutocompleteBaseCompletionPaste } from './autocomplete-base-completion-paste.js';
import { applyCollapseGroup, applyExpandGroup, getGroupState, openMoreInGroup, toggleGroup } from './autocomplete-create-groups.js';
import { getAutocompleteHost } from './autocomplete-host.js';

export class AutocompleteBaseCreateGroups extends AutocompleteBaseCompletionPaste {

  /** Collapses a group (needs `collapsible-groups`). */
  collapseGroup(key: string): void { applyCollapseGroup(getAutocompleteHost(this), key); }

  expandGroup(key: string): void { applyExpandGroup(getAutocompleteHost(this), key); }

  toggleGroup(key: string): void { toggleGroup(getAutocompleteHost(this), key); }

  /** Reveals every option of a group cut by `group-limit`. */
  showMoreInGroup(key: string): void { openMoreInGroup(getAutocompleteHost(this), key); }

  /** Collapsed group keys. */
  getGroupState(): readonly string[] { return getGroupState(getAutocompleteHost(this)); }
}
