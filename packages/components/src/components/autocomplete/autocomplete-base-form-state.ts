import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseDiagnostics } from './autocomplete-base-diagnostics.js';
import { getAdornmentCtx,applyCancelPending,applyClear,getDescribedBy,isDirty,focus,getForm,formDisabledCallback,formResetCallback,formStateRestoreCallback,hasMore,close,getInput,getInputValue,loadMore,applyMarkAsPristine,applyMarkAsUntouched,getOptionDomId,isPristine,applyRequestPending,getResultsMessage,applyRetry,getSelectedOption,getSelectedValue,setInputValue,applyShow,getTotal,isTouched,createUid } from './autocomplete-form-state.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import type { AutoCompleteAdornmentContext } from './autocomplete-types.js';

export class AutocompleteBaseFormState extends AutocompleteBaseDiagnostics {
  private getAdornmentCtx(): AutoCompleteAdornmentContext { return getAdornmentCtx(getAutocompleteHost(this)); }

  /** Base of every generated id: the element's `id`, else `idPrefix`-n, else a serial. */
  protected get uid(): string { return createUid(getAutocompleteHost(this)); }

  /** The DOM id of an option. Subclasses may derive it from the option's key. */
  protected optionDomId(option: OptionItem<unknown>): string { return getOptionDomId(getAutocompleteHost(this), option); }

  /** A request is pending. */
  get requestPending(): boolean { return applyRequestPending(getAutocompleteHost(this)); }

  /** The source has more pages to load. */
  get hasMore(): boolean { return hasMore(getAutocompleteHost(this)); }

  /** The total reported by the source, when known. */
  get total(): number | undefined { return getTotal(getAutocompleteHost(this)); }

  /** Loads the next page (paged `dataSource`). */
  loadMore(): void { loadMore(getAutocompleteHost(this)); }

  /** Repeats the last request. */
  retry(): void { applyRetry(getAutocompleteHost(this)); }

  /** Aborts the pending request. */
  cancelPending(): void { applyCancelPending(getAutocompleteHost(this)); }

  /** The committed value, or `null` when empty. */
  get selectedValue(): unknown { return getSelectedValue(getAutocompleteHost(this)); }

  /** Text currently in the input. Setting it replaces the text silently (no `war-input`). */
  get inputValue(): string { return getInputValue(getAutocompleteHost(this)); }

  set inputValue(text: string) { setInputValue(getAutocompleteHost(this), text); }

  /** The value differs from the baseline (judged with `compareWith`); typing alone never sets it. */
  get dirty(): boolean { return isDirty(getAutocompleteHost(this)); }

  /** The field blurred at least once since `markAsUntouched()`. */
  get touched(): boolean { return isTouched(getAutocompleteHost(this)); }

  get pristine(): boolean { return isPristine(getAutocompleteHost(this)); }

  markAsPristine(): void { applyMarkAsPristine(getAutocompleteHost(this)); }

  markAsUntouched(): void { applyMarkAsUntouched(getAutocompleteHost(this)); }

  /** The option matching the committed value, if it is in the list. */
  get selectedOption(): unknown { return getSelectedOption(getAutocompleteHost(this)); }

  get form(): HTMLFormElement | null { return getForm(getAutocompleteHost(this)); }

  /** "N results available" with locale-aware plural rules and number format. */
  protected resultsMessage(count: number): string { return getResultsMessage(getAutocompleteHost(this), count); }

  private get describedBy(): string | undefined { return getDescribedBy(getAutocompleteHost(this)); }

  /** Opens the list. */
  show(): void { applyShow(getAutocompleteHost(this)); }

  /** Closes the list. */
  hide(): void { close(getAutocompleteHost(this)); }

  /** Clears the value and the text. */
  clear(): void { applyClear(getAutocompleteHost(this)); }

  override focus(options?: FocusOptions): void { focus(getAutocompleteHost(this), options); }

  formResetCallback(): void { formResetCallback(getAutocompleteHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getAutocompleteHost(this), disabled); }

  formStateRestoreCallback(state: string | File | FormData | null): void { formStateRestoreCallback(getAutocompleteHost(this), state); }

  protected get input(): HTMLInputElement | null { return getInput(getAutocompleteHost(this)); }
}
