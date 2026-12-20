import { AutocompleteBaseKeyActions } from './autocomplete-base-key-actions.js';
import { autoCompleteFeature } from './autocomplete-features.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseKeyboard extends AutocompleteBaseKeyActions {
  private multiKeydown(event: KeyboardEvent): boolean {
    return autoCompleteFeature('tags').multiKeydown(this as unknown as WarAutocomplete, event);
  }
}
