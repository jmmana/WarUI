import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { AutocompleteBaseDiagnostics } from './autocomplete-base-diagnostics.js';
import { adornmentCtx,cancelPending,clear,describedBy,dirty,focus,form,formDisabledCallback,formResetCallback,formStateRestoreCallback,hasMore,hide,input,inputValue,loadMore,markAsPristine,markAsUntouched,optionDomId,pristine,requestPending,resultsMessage,retry,selectedOption,selectedValue,setInputValue,show,total,touched,uid } from './autocomplete-form-state.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import type { AutoCompleteAdornmentContext } from './autocomplete-types.js';

export class AutocompleteBaseFormState extends AutocompleteBaseDiagnostics {
  private adornmentCtx(): AutoCompleteAdornmentContext { return adornmentCtx(getAutocompleteHost(this)); }

  /** Base of every generated id: the element's `id`, else `idPrefix`-n, else a serial. */
  protected get uid(): string { return uid(getAutocompleteHost(this)); }

  /** The DOM id of an option. Subclasses may derive it from the option's key. */
  protected optionDomId(option: OptionItem<unknown>): string { return optionDomId(getAutocompleteHost(this), option); }

  /** A request is pending. */
  get requestPending(): boolean { return requestPending(getAutocompleteHost(this)); }

  /** The source has more pages to load. */
  get hasMore(): boolean { return hasMore(getAutocompleteHost(this)); }

  /** The total reported by the source, when known. */
  get total(): number | undefined { return total(getAutocompleteHost(this)); }

  /** Loads the next page (paged `dataSource`). */
  loadMore(): void { loadMore(getAutocompleteHost(this)); }

  /** Repeats the last request. */
  retry(): void { retry(getAutocompleteHost(this)); }

  /** Aborts the pending request. */
  cancelPending(): void { cancelPending(getAutocompleteHost(this)); }

  /** The committed value, or `null` when empty. */
  get selectedValue(): unknown { return selectedValue(getAutocompleteHost(this)); }

  /** Text currently in the input. Setting it replaces the text silently (no `war-input`). */
  get inputValue(): string { return inputValue(getAutocompleteHost(this)); }

  set inputValue(text: string) { setInputValue(getAutocompleteHost(this), text); }

  /** The value differs from the baseline (judged with `compareWith`); typing alone never sets it. */
  get dirty(): boolean { return dirty(getAutocompleteHost(this)); }

  /** The field blurred at least once since `markAsUntouched()`. */
  get touched(): boolean { return touched(getAutocompleteHost(this)); }

  get pristine(): boolean { return pristine(getAutocompleteHost(this)); }

  markAsPristine(): void { markAsPristine(getAutocompleteHost(this)); }

  markAsUntouched(): void { markAsUntouched(getAutocompleteHost(this)); }

  /** The option matching the committed value, if it is in the list. */
  get selectedOption(): unknown { return selectedOption(getAutocompleteHost(this)); }

  get form(): HTMLFormElement | null { return form(getAutocompleteHost(this)); }

  /** "N results available" with locale-aware plural rules and number format. */
  protected resultsMessage(count: number): string { return resultsMessage(getAutocompleteHost(this), count); }

  private get describedBy(): string | undefined { return describedBy(getAutocompleteHost(this)); }

  /** Opens the list. */
  show(): void { show(getAutocompleteHost(this)); }

  /** Closes the list. */
  hide(): void { hide(getAutocompleteHost(this)); }

  /** Clears the value and the text. */
  clear(): void { clear(getAutocompleteHost(this)); }

  override focus(options?: FocusOptions): void { focus(getAutocompleteHost(this), options); }

  formResetCallback(): void { formResetCallback(getAutocompleteHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getAutocompleteHost(this), disabled); }

  formStateRestoreCallback(state: string | File | FormData | null): void { formStateRestoreCallback(getAutocompleteHost(this), state); }

  protected get input(): HTMLInputElement | null { return input(getAutocompleteHost(this)); }
}
