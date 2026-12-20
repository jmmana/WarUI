import { AutocompleteBaseGroups } from './autocomplete-base-groups.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { jumpBy,runKeyAction } from './autocomplete-key-actions.js';

export class AutocompleteBaseKeyActions extends AutocompleteBaseGroups {
  private jumpBy(delta: number): void { jumpBy(getAutocompleteHost(this), delta); }

  /** Runs the configurable keyboard actions; returns `true` when the key was handled. */
  private runKeyAction(event: KeyboardEvent): boolean { return runKeyAction(getAutocompleteHost(this), event); }
}
