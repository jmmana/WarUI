import type { MultiChange } from '@warlockcode/warui-core/listbox/multi-value-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { autoCompleteFeature, hasAutoCompleteFeature } from './autocomplete-features.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { computeAddAliasMatches, applyResultsGrouping, parseResultsQuery } from './autocomplete-results-query.js';
import type { AutoCompleteValidationError } from './autocomplete-validation.js';

/** Executes getFilterCacheStats for WarAutocomplete. */
export function getFilterCacheStats(host: AutocompleteHost): { hits: number; misses: number; size: number } {
  return {
    hits: host.memoStats.hits,
    misses: host.memoStats.misses,
    size: host.memoStore?.size ?? 0,
  };
}

/** Executes getScrollState for WarAutocomplete. */
export function getScrollState(host: AutocompleteHost): { scrollTop: number; activeIndex: number } {
  const list = host.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
  return {
    scrollTop: list?.scrollTop ?? host.savedScroll,
    activeIndex: host.tracker.index,
  };
}

/** Executes setScrollState for WarAutocomplete. */
export function setScrollState(host: AutocompleteHost, state: { scrollTop: number; activeIndex?: number }): void {
  host.savedScroll = state.scrollTop;
  if (state.activeIndex !== undefined && state.activeIndex >= 0)
    host.tracker.setActiveIndex(state.activeIndex);
  const list = host.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
  if (list) list.scrollTop = state.scrollTop;
  host.requestUpdate();
}

/** Executes handleMultiChange for WarAutocomplete. */
export function handleMultiChange(host: AutocompleteHost, c: MultiChange<unknown>): void {
  host.selection = [...c.value];
  for (const a of c.added) host.emit('tag-add', { value: a });
  for (const r of c.removed) host.emit('tag-remove', { value: r });
  host.emit('change', {
    value: [...c.value],
    added: [...c.added],
    removed: [...c.removed],
    reason: c.reason,
  });
  host.announcement =
    host.announcements?.enabled === false
      ? ''
      : `${c.added.length > 0 ? 'Added' : 'Removed'} ${host.tagText(c.added[0] ?? c.removed[0])}. ${c.value.length} selected.`;
  host.syncForm();
  host.requestUpdate();
}

/** Handles computeResultsCore for WarAutocomplete. */
export function computeResultsCore(host: AutocompleteHost): readonly OptionItem<unknown>[] {
    const { scope: parsedScope, query } = parseResultsQuery(host);
    const scope = parsedScope ?? host.activeScope;
    let flat = host.filterOptions(query);
    host.scopeCountMap =
      host.showScopeCounts && host.scopes
        ? autoCompleteFeature('scope').autoCompleteScopeCounts(
            flat.map((o) => o.item),
            host.scopes,
            host.scopeField,
          )
        : {};
    if (scope)
      flat = flat.filter((o) =>
        autoCompleteFeature('scope').autoCompleteInScope(
          o.item,
          scope,
          host.scopeField,
        ),
      );    flat = computeAddAliasMatches(host, flat, query);
    if (host.acTreeFlat) flat = host.getAcTreeVisible(flat, query);
    if (host.multiple && host.hideSelected)
      flat = flat.filter(
        (o) => !host.multiModel.has(host.optionModel.committedOf(o)),
      );    return applyResultsGrouping(host, flat, query);
  }

/** Executes isOptionMatches for WarAutocomplete. */
export function isOptionMatches(host: AutocompleteHost): boolean {
  const text = host.model.inputValue.trim().toLowerCase();
  return (
    text === '' ||
    host.optionModel.options.some((o) => o.label.toLowerCase() === text)
  );
}

/** Executes applyEditCompletion for WarAutocomplete. */
export function applyEditCompletion(host: AutocompleteHost): void {
  if (host.externalErrors) host.externalErrors = undefined;
  if (host.asyncValidators?.length) host.revalidate();
}

/** Computes isValidationPending for WarAutocomplete. */
export function isValidationPending(host: AutocompleteHost): boolean {
  return host.isAsyncPending;
}

/** Computes getVisibleErrors for WarAutocomplete. */
export function getVisibleErrors(host: AutocompleteHost): readonly AutoCompleteValidationError[] {
  const show =
    host.errorTiming === 'input'
      ? host.model.dirty || host.typed || host.isSubmitAttempted
      : host.errorTiming === 'submit'
        ? host.isSubmitAttempted
        : host.model.touched || host.isSubmitAttempted;
  if (!show) return [];
  // Without the feature only custom rules are worth its "not loaded" warning.
  const wanted =
    hasAutoCompleteFeature('validation') ||
    host.validators ||
    host.asyncValidators ||
    host.schema ||
    host.externalErrors;
  return wanted ? host.errors : [];
}

/** Executes setExternalErrors for WarAutocomplete. */
export function setExternalErrors(host: AutocompleteHost, errors: readonly AutoCompleteValidationError[]): void {
  host.externalErrors = errors;
  host.requestUpdate();
}

/** Executes emitValidityReport for WarAutocomplete. */
export function emitValidityReport(host: AutocompleteHost): boolean {
  host.isSubmitAttempted = true;
  const ok = host.errors.length === 0;
  if (!ok) host.input?.focus();
  host.requestUpdate();
  return ok;
}

/** Executes isTagLocked for WarAutocomplete. */
export function isTagLocked(host: AutocompleteHost, value: unknown): boolean {
  if (host.lockedTags.some((l) => Object.is(l, value))) return true;
  if (!host.lockedField) return false;
  const raw = host.optionModel.find(value)?.item as
    Record<string, unknown> | undefined;
  return raw?.[host.lockedField] === true;
}
