import { AutocompleteBaseGroups } from './autocomplete-base-groups.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { applyJumpBy,applyRunKeyAction } from './autocomplete-key-actions.js';

export class AutocompleteBaseKeyActions extends AutocompleteBaseGroups {
  private applyJumpBy(delta: number): void { applyJumpBy(getAutocompleteHost(this), delta); }

  /** Runs the configurable keyboard actions; returns `true` when the key was handled. */
  private applyRunKeyAction(event: KeyboardEvent): boolean { return applyRunKeyAction(getAutocompleteHost(this), event); }
}
