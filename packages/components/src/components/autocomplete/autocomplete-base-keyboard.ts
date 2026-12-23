import { AutocompleteBaseKeyActions } from './autocomplete-base-key-actions.js';
import { autoCompleteFeature } from './autocomplete-features.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseKeyboard extends AutocompleteBaseKeyActions {
  protected handleMultiKeydown(event: KeyboardEvent): boolean {
    return autoCompleteFeature('tags').handleMultiKeydown(this as unknown as WarAutocomplete, event);
  }
}
