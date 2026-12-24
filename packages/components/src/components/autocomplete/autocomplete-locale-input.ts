import { emitBuzz } from './autocomplete-sheet-form.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { autoCompleteRunQuery,autoCompleteRunSelection } from './autocomplete-extend.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { handleBrowserAutofill, applyScheduleResultsFilter } from './autocomplete-input-text.js';
import { autoCompleteSafeLocale,autoCompleteStrings } from './autocomplete-i18n.js';
import type { AutoCompleteKeyAction } from './autocomplete-keys.js';
import { autoCompleteDefaultKeys } from './autocomplete-keys.js';
import { getAllQuery, getAllSelection } from './autocomplete-machine-plugins.js';
import { autoCompleteFeature, getOptionalAutoCompleteFeature } from './autocomplete-features.js';
import { updateCompletion } from './autocomplete-tokens-recent.js';
import { applyEditCompletion } from './autocomplete-values-validation.js';

/** Executes applyLocaleStrings for WarAutocomplete. */
export function applyLocaleStrings(host: AutocompleteHost): void {
  const from = autoCompleteStrings(host.appliedLocale);
  const to = autoCompleteStrings(autoCompleteSafeLocale(host.locale));
  const swap = (current: string, a: string, b: string): string =>
    current === a ? b : current;
  host.noResultsText = swap(host.noResultsText, from.noResults, to.noResults);
  host.loadingText = swap(host.loadingText, from.loading, to.loading);
  host.errorText = swap(host.errorText, from.error, to.error);
  host.retryText = swap(host.retryText, from.retry, to.retry);
  host.appliedLocale = host.locale;
}

/** Handles handleInput callback for WarAutocomplete. */
export function handleInput(host: AutocompleteHost, event: Event): void {
  let text = (event.target as HTMLInputElement).value;
  if (handleBrowserAutofill(host, event, text)) return;
  if (host.multiple && host.freeText)
    text =
      getOptionalAutoCompleteFeature('tags')?.computeSplitTokenSeparators(host, event, text) ?? text;
  host.typed = true;
  host.lastInputType = (event as InputEvent).inputType ?? '';
  host.model.input(text);
  host.autoPages = 0;
  applyEditCompletion(host);
  const mapped = autoCompleteRunQuery(getAllQuery(host), text);
  if (host.composer) host.applyRefreshSections();
  if (mapped !== null) host.source?.input(mapped, host.model.isComposing);  applyScheduleResultsFilter(host, text);
  updateCompletion(host, text, event as InputEvent);
  host.tracker.update(host.results);
  host.tracker.setActiveIndex(
    host.autoHighlight && host.results.length > 0 ? 0 : -1,
  );
  const long = text.trim().length >= host.minLength;
  host.setOpen(long);
  host.requestUpdate();
}

/** Executes applyChoose for WarAutocomplete. */
export function applyChoose(host: AutocompleteHost, option: OptionItem<unknown>): void {
  if (option.disabled) return;
  emitBuzz(host, 'selection');
  const node = host.acTreeByItem.get(option.item);
  if (node && !host.isAcTreeSelectable(node)) {
    if (node.hasChildren) host.toggleTreeNode(node.key);
    return;
  }
  if (
    !host.emit(
      'before-select',
      { value: host.optionModel.committedOf(option) },
      { cancelable: true },
    )
  )
    return;
  const chain = getAllSelection(host);
  if (chain.length > 0 && !host.multiple) {
    void autoCompleteRunSelection(
      chain,
      host.optionModel.committedOf(option),
    ).then((r) => {
      if ('reject' in r) {
        host.emit('select-rejected', { message: r.reject });
        return;
      }
      host.model.select(r.value);
      host.setOpen(false);
    });
    return;
  }
  host.recordRecent(option.label, 'select');
  if (host.multiple) {
    autoCompleteFeature('multi').applyMultiChoose(host, option);
    return;
  }
  host.model.select(host.optionModel.committedOf(option));
  host.setOpen(false);
  applyRestoreFocus(host);
}

/** Executes applyRestoreFocus for WarAutocomplete. */
export function applyRestoreFocus(host: AutocompleteHost): void {
  const field = host.input;
  if (!field) return;
  field.focus();
  const end = field.value.length;
  field.setSelectionRange(end, end);
}

/** Executes applyMove for WarAutocomplete. */
export function applyMove(host: AutocompleteHost, direction: 1 | -1): void {
  const count = host.results.length;
  if (count === 0) return;
  let next = host.tracker.index + direction;
  if (!host.loopNavigation) {
    next = Math.min(count - 1, Math.max(0, next));
    if (host.results[next]?.disabled) return;
  }
  for (let i = 0; i < count; i++) {
    if (next < 0) next = count - 1;
    if (next >= count) next = 0;
    if (!host.results[next]?.disabled) break;
    next += direction;
  }
  host.tracker.setActiveIndex(next);
  host.revealActive();
  host.requestUpdate();
}

/** Executes getKeyMap for WarAutocomplete. */
export function getKeyMap(host: AutocompleteHost): Record<AutoCompleteKeyAction, readonly string[]> {
  return { ...autoCompleteDefaultKeys, ...(host.keyBindings ?? {}) };
}
