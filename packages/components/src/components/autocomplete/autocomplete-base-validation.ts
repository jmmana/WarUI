import { AutocompleteBaseTokensRecent } from './autocomplete-base-tokens-recent.js';
import { getOptionalAutoCompleteFeature } from './autocomplete-features.js';
import { type AutoCompleteValidationError } from './autocomplete-validation.js';
import type { WarAutocomplete } from './war-autocomplete.js';

export class AutocompleteBaseValidation extends AutocompleteBaseTokensRecent {
  /** Every current error (sync rules, async results and external errors). */
  get errors(): readonly AutoCompleteValidationError[] {
    return getOptionalAutoCompleteFeature('validation')?.getErrors(this as unknown as WarAutocomplete) ?? [];
  }

  /** Re-runs every validator, including the async ones. */
  revalidate(): readonly AutoCompleteValidationError[] {
    return getOptionalAutoCompleteFeature('validation')?.applyRevalidation(this as unknown as WarAutocomplete) ?? [];
  }
}
