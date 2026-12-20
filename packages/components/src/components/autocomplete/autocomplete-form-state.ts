import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { prefixed } from './autocomplete-constants.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import type { AutoCompleteAdornmentContext } from './autocomplete-types.js';

/** Executes adornmentCtx for WarAutocomplete. */
export function adornmentCtx(host: AutocompleteHost): AutoCompleteAdornmentContext {
  return {
    open: host.open,
    loading: host.requestPending,
    value: host.model.inputValue,
    disabled: host.disabled,
  };
}

/** Computes uid for WarAutocomplete. */
export function uid(host: AutocompleteHost): string {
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

/** Executes optionDomId for WarAutocomplete. */
export function optionDomId(host: AutocompleteHost, option: OptionItem<unknown>): string {
  return `${host.uid}-opt-${option.id}`;
}

/** Computes requestPending for WarAutocomplete. */
export function requestPending(host: AutocompleteHost): boolean {
  return host.source?.loading ?? false;
}

/** Computes hasMore for WarAutocomplete. */
export function hasMore(host: AutocompleteHost): boolean {
  return host.source?.hasMore ?? false;
}

/** Computes total for WarAutocomplete. */
export function total(host: AutocompleteHost): number | undefined {
  return host.source?.total;
}

/** Executes loadMore for WarAutocomplete. */
export function loadMore(host: AutocompleteHost): void {
  host.source?.loadMore();
}

/** Executes retry for WarAutocomplete. */
export function retry(host: AutocompleteHost): void {
  host.source?.retry();
}

/** Executes cancelPending for WarAutocomplete. */
export function cancelPending(host: AutocompleteHost): void {
  host.source?.cancel();
}

/** Computes selectedValue for WarAutocomplete. */
export function selectedValue(host: AutocompleteHost): unknown {
  return host.model.value;
}

/** Computes inputValue for WarAutocomplete. */
export function inputValue(host: AutocompleteHost): string {
  return host.model.inputValue;
}

/** Updates inputValue on WarAutocomplete. */
export function setInputValue(host: AutocompleteHost, text: string): void {
  if (text === undefined || text === null) return;
  host.typed = false;
  host.model.setInputValue(String(text), { emitEvent: false });
}

/** Computes dirty for WarAutocomplete. */
export function dirty(host: AutocompleteHost): boolean {
  return host.model.dirty;
}

/** Computes touched for WarAutocomplete. */
export function touched(host: AutocompleteHost): boolean {
  return host.model.touched;
}

/** Computes pristine for WarAutocomplete. */
export function pristine(host: AutocompleteHost): boolean {
  return !host.model.dirty;
}

/** Executes markAsPristine for WarAutocomplete. */
export function markAsPristine(host: AutocompleteHost): void {
  host.model.markAsPristine();
}

/** Executes markAsUntouched for WarAutocomplete. */
export function markAsUntouched(host: AutocompleteHost): void {
  host.model.markAsUntouched();
}

/** Computes selectedOption for WarAutocomplete. */
export function selectedOption(host: AutocompleteHost): unknown {
  return host.optionModel.selectedItem(host.model.value);
}

/** Computes form for WarAutocomplete. */
export function form(host: AutocompleteHost): HTMLFormElement | null {
  return host.internals?.form ?? null;
}

/** Executes resultsMessage for WarAutocomplete. */
export function resultsMessage(host: AutocompleteHost, count: number): string {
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

/** Computes describedBy for WarAutocomplete. */
export function describedBy(host: AutocompleteHost): string | undefined {
  const ids = [
    host.hint ? `${host.uid}-hint` : '',
    host.shownError ? `${host.uid}-error` : '',
  ].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
}

/** Executes show for WarAutocomplete. */
export function show(host: AutocompleteHost): void {
  host.setOpen(true);
}

/** Executes hide for WarAutocomplete. */
export function hide(host: AutocompleteHost): void {
  host.setOpen(false);
}

/** Executes clear for WarAutocomplete. */
export function clear(host: AutocompleteHost): void {
  if (host.multiple) {
    host.multiModel.clear();
    host.resetQuery();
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

/** Computes input for WarAutocomplete. */
export function input(host: AutocompleteHost): HTMLInputElement | null {
  return host.renderRoot.querySelector<HTMLInputElement>('[part=input]');
}
