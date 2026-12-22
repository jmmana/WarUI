import { applyResetQuery } from './autocomplete-multi-overflow.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { prefixed } from './autocomplete-constants.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import type { AutoCompleteAdornmentContext } from './autocomplete-types.js';

/** Executes getAdornmentCtx for WarAutocomplete. */
export function getAdornmentCtx(host: AutocompleteHost): AutoCompleteAdornmentContext {
  return {
    open: host.open,
    loading: host.requestPending,
    value: host.model.inputValue,
    disabled: host.disabled,
  };
}

/** Computes createUid for WarAutocomplete. */
export function createUid(host: AutocompleteHost): string {
  const key = `${host.id}|${host.idPrefix}`;
  if (host.idCache?.key === key) return host.idCache.value;
  let value: string;
  if (host.id) value = host.id;
  else if (host.idPrefix) {
    const n = (prefixed.get(host.idPrefix) ?? 0) + 1;
    prefixed.set(host.idPrefix, n);
    value = `${host.idPrefix}-${n}`;
  } else value = `war-autocomplete-${host.serial}`;
  host.idCache = { key, value };
  return value;
}

/** Executes getOptionDomId for WarAutocomplete. */
export function getOptionDomId(host: AutocompleteHost, option: OptionItem<unknown>): string {
  return `${host.uid}-opt-${option.id}`;
}

/** Computes applyRequestPending for WarAutocomplete. */
export function applyRequestPending(host: AutocompleteHost): boolean {
  return host.source?.loading ?? false;
}

/** Computes hasMore for WarAutocomplete. */
export function hasMore(host: AutocompleteHost): boolean {
  return host.source?.hasMore ?? false;
}

/** Computes getTotal for WarAutocomplete. */
export function getTotal(host: AutocompleteHost): number | undefined {
  return host.source?.total;
}

/** Executes loadMore for WarAutocomplete. */
export function loadMore(host: AutocompleteHost): void {
  host.source?.loadMore();
}

/** Executes applyRetry for WarAutocomplete. */
export function applyRetry(host: AutocompleteHost): void {
  host.source?.retry();
}

/** Executes applyCancelPending for WarAutocomplete. */
export function applyCancelPending(host: AutocompleteHost): void {
  host.source?.cancel();
}

/** Computes getSelectedValue for WarAutocomplete. */
export function getSelectedValue(host: AutocompleteHost): unknown {
  return host.model.value;
}

/** Computes getInputValue for WarAutocomplete. */
export function getInputValue(host: AutocompleteHost): string {
  return host.model.inputValue;
}

/** Updates inputValue on WarAutocomplete. */
export function setInputValue(host: AutocompleteHost, text: string): void {
  if (text === undefined || text === null) return;
  host.typed = false;
  host.model.setInputValue(String(text), { emitEvent: false });
}

/** Computes isDirty for WarAutocomplete. */
export function isDirty(host: AutocompleteHost): boolean {
  return host.model.dirty;
}

/** Computes isTouched for WarAutocomplete. */
export function isTouched(host: AutocompleteHost): boolean {
  return host.model.touched;
}

/** Computes isPristine for WarAutocomplete. */
export function isPristine(host: AutocompleteHost): boolean {
  return !host.model.dirty;
}

/** Executes applyMarkAsPristine for WarAutocomplete. */
export function applyMarkAsPristine(host: AutocompleteHost): void {
  host.model.markAsPristine();
}

/** Executes applyMarkAsUntouched for WarAutocomplete. */
export function applyMarkAsUntouched(host: AutocompleteHost): void {
  host.model.markAsUntouched();
}

/** Computes getSelectedOption for WarAutocomplete. */
export function getSelectedOption(host: AutocompleteHost): unknown {
  return host.optionModel.selectedItem(host.model.value);
}

/** Computes getForm for WarAutocomplete. */
export function getForm(host: AutocompleteHost): HTMLFormElement | null {
  return host.internals?.form ?? null;
}

/** Executes getResultsMessage for WarAutocomplete. */
export function getResultsMessage(host: AutocompleteHost, count: number): string {
  const locale = host.locale ?? (host.lang || 'en');
  if (host.formatResultsMessage)
    return host.formatResultsMessage(count, locale);
  if (host.spokenMessages?.results)
    return host.spokenMessages.results(count, locale);
  let safe = 'en';
  try {
    safe = Intl.NumberFormat.supportedLocalesOf(locale)[0] ?? 'en';
  } catch {
    safe = 'en';
  }
  const n = new Intl.NumberFormat(safe).format(count);
  return new Intl.PluralRules(safe).select(count) === 'one'
    ? `${n} result available`
    : `${n} results available`;
}

/** Computes getDescribedBy for WarAutocomplete. */
export function getDescribedBy(host: AutocompleteHost): string | undefined {
  const ids = [
    host.hint ? `${host.uid}-hint` : '',
    host.shownError ? `${host.uid}-error` : '',
  ].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
}

/** Executes applyShow for WarAutocomplete. */
export function applyShow(host: AutocompleteHost): void {
  host.setOpen(true);
}

/** Executes close for WarAutocomplete. */
export function close(host: AutocompleteHost): void {
  host.setOpen(false);
}

/** Executes applyClear for WarAutocomplete. */
export function applyClear(host: AutocompleteHost): void {
  if (host.multiple) {
    host.multiModel.clear();
    applyResetQuery(host);
    return;
  }
  host.model.clear();
}

/** Executes focus for WarAutocomplete. */
export function focus(host: AutocompleteHost, options?: FocusOptions): void {
  host.input?.focus(options);
}

/** Executes formResetCallback for WarAutocomplete. */
export function formResetCallback(host: AutocompleteHost): void {
  host.model.reset();
  host.multiState?.reset();
  host.typed = false;
  if (host.initialValue) host.value = host.initialValue;
}

/** Executes formDisabledCallback for WarAutocomplete. */
export function formDisabledCallback(host: AutocompleteHost, disabled: boolean): void {
  host.model.update({ disabled: disabled || host.disabled });
}

/** Executes formStateRestoreCallback for WarAutocomplete. */
export function formStateRestoreCallback(host: AutocompleteHost, state: string | File | FormData | null): void {
  if (typeof state === 'string') host.model.restore(state);
}

/** Computes getInput for WarAutocomplete. */
export function getInput(host: AutocompleteHost): HTMLInputElement | null {
  return host.renderRoot.querySelector<HTMLInputElement>('[part=input]');
}
