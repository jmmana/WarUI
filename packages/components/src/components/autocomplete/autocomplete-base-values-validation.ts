import type { MultiChange } from '@warlockcode/warui-core/listbox/multi-value-model';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseValidation } from './autocomplete-base-validation.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { type AutoCompleteValidationError } from './autocomplete-validation.js';
import { applyEditCompletion,computeResultsCore,getFilterCacheStats,getScrollState,handleMultiChange,isTagLocked,isOptionMatches,emitValidityReport,setExternalErrors,setScrollState,isValidationPending,getVisibleErrors } from './autocomplete-values-validation.js';

export class AutocompleteBaseValuesValidation extends AutocompleteBaseValidation {
  /** Cached filter results: hits, misses and narrowed lookups. */
  getFilterCacheStats(): { hits: number; misses: number; size: number } { return getFilterCacheStats(getAutocompleteHost(this)); }

  /** The list scroll offset, for restoring it later. */
  getScrollState(): { scrollTop: number; activeIndex: number } { return getScrollState(getAutocompleteHost(this)); }

  setScrollState(state: { scrollTop: number; activeIndex?: number }): void { setScrollState(getAutocompleteHost(this), state); }

  protected computeResultsCore(): readonly OptionItem<unknown>[] { return computeResultsCore(getAutocompleteHost(this)); }

  private handleMultiChange(c: MultiChange<unknown>): void { handleMultiChange(getAutocompleteHost(this), c); }

  private isOptionMatches(): boolean { return isOptionMatches(getAutocompleteHost(this)); }

  /** Clears server errors and starts the async validators after the user edits. */
  private applyEditCompletion(): void { applyEditCompletion(getAutocompleteHost(this)); }

  /** An async validator is running. */
  get validationPending(): boolean { return isValidationPending(getAutocompleteHost(this)); }

  /** Errors the user may see now, according to `error-timing`. */
  protected get visibleErrors(): readonly AutoCompleteValidationError[] { return getVisibleErrors(getAutocompleteHost(this)); }

  /** Server errors; they stay until the value changes or `setExternalErrors([])`. */
  setExternalErrors(errors: readonly AutoCompleteValidationError[]): void { setExternalErrors(getAutocompleteHost(this), errors); }

  /** Marks a submit attempt: errors show and the input takes focus when invalid. */
  reportValidity(): boolean { return emitValidityReport(getAutocompleteHost(this)); }

  /** Whether a value cannot be removed. */
  isTagLocked(value: unknown): boolean { return isTagLocked(getAutocompleteHost(this), value); }
}
