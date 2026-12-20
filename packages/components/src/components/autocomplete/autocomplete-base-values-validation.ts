import { AutocompleteBaseValidation } from './autocomplete-base-validation.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { type AutoCompleteValidationError } from './autocomplete-validation.js';
import { getFilterCacheStats, getScrollState, isTagLocked, isOptionMatches, emitValidityReport, setExternalErrors, setScrollState, isValidationPending } from './autocomplete-values-validation.js';

export class AutocompleteBaseValuesValidation extends AutocompleteBaseValidation {
  /** Cached filter results: hits, misses and narrowed lookups. */
  getFilterCacheStats(): { hits: number; misses: number; size: number } { return getFilterCacheStats(getAutocompleteHost(this)); }

  /** The list scroll offset, for restoring it later. */
  getScrollState(): { scrollTop: number; activeIndex: number } { return getScrollState(getAutocompleteHost(this)); }

  setScrollState(state: { scrollTop: number; activeIndex?: number }): void { setScrollState(getAutocompleteHost(this), state); }

  private isOptionMatches(): boolean { return isOptionMatches(getAutocompleteHost(this)); }

  /** An async validator is running. */
  get validationPending(): boolean { return isValidationPending(getAutocompleteHost(this)); }

  /** Server errors; they stay until the value changes or `setExternalErrors([])`. */
  setExternalErrors(errors: readonly AutoCompleteValidationError[]): void { setExternalErrors(getAutocompleteHost(this), errors); }

  /** Marks a submit attempt: errors show and the input takes focus when invalid. */
  reportValidity(): boolean { return emitValidityReport(getAutocompleteHost(this)); }

  /** Whether a value cannot be removed. */
  isTagLocked(value: unknown): boolean { return isTagLocked(getAutocompleteHost(this), value); }
}
