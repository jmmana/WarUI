import type { MultiChange } from '@warlockcode/warui-core/listbox/multi-value-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { autoCompleteFeature } from './autocomplete-features.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { addAliasMatches, applyResultsGrouping, parseResultsQuery } from './autocomplete-results-query.js';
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
      );    flat = addAliasMatches(host, flat, query);
    if (host.acTreeFlat) flat = host.acTreeVisible(flat, query);
    if (host.multiple && host.hideSelected)
      flat = flat.filter(
        (o) => !host.multiModel.has(host.optionModel.committedOf(o)),
      );    return applyResultsGrouping(host, flat, query);
  }

/** Executes optionMatches for WarAutocomplete. */
export function optionMatches(host: AutocompleteHost): boolean {
  const text = host.model.inputValue.trim().toLowerCase();
  return (
    text === '' ||
    host.optionModel.options.some((o) => o.label.toLowerCase() === text)
  );
}

/** Executes afterEdit for WarAutocomplete. */
export function afterEdit(host: AutocompleteHost): void {
  if (host.externalErrors) host.externalErrors = undefined;
  if (host.asyncValidators?.length) host.revalidate();
}

/** Computes validationPending for WarAutocomplete. */
export function validationPending(host: AutocompleteHost): boolean {
  return host.asyncPending;
}

/** Computes visibleErrors for WarAutocomplete. */
export function visibleErrors(host: AutocompleteHost): readonly AutoCompleteValidationError[] {
  const show =
    host.errorTiming === 'input'
      ? host.model.dirty || host.typed || host.submitAttempted
      : host.errorTiming === 'submit'
        ? host.submitAttempted
        : host.model.touched || host.submitAttempted;
  return show ? host.errors : [];
}

/** Executes setExternalErrors for WarAutocomplete. */
export function setExternalErrors(host: AutocompleteHost, errors: readonly AutoCompleteValidationError[]): void {
  host.externalErrors = errors;
  host.requestUpdate();
}

/** Executes reportValidity for WarAutocomplete. */
export function reportValidity(host: AutocompleteHost): boolean {
  host.submitAttempted = true;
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
