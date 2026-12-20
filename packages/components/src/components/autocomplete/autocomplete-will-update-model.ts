import { OptionModel } from '@warlockcode/warui-core/listbox/options';
import { SearchEngine, type SearchEngineConfig } from '@warlockcode/warui-core/listbox/search-engine';
import type { PropertyValues } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';
import type { WarAutocomplete } from './war-autocomplete.js';

/** True when an option-defining prop changed or the loaded items changed. */
export function isOptionRebuildNeeded(
  changed: PropertyValues<WarAutocomplete>,
  asyncChanged: boolean,
): boolean {
  return (
    asyncChanged ||
    changed.has('options') ||
    changed.has('textField') ||
    changed.has('textAccessor') ||
    changed.has('valueAccessor') ||
    changed.has('itemToString') ||
    changed.has('valueField') ||
    changed.has('descriptionField') ||
    changed.has('disabledField') ||
    changed.has('isOptionDisabled') ||
    changed.has('searchFields')
  );
}

/** Rebuilds the option model and search engine. */
export function applyRebuildOptionModel(
  host: AutocompleteHost,
  asyncItems: readonly unknown[] | undefined,
): void {
    host.optionModel = new OptionModel<unknown>(
      host.source ? (asyncItems ?? []) : host.optionItems(),
      host.optionConfig(),
    );
    host.engine = new SearchEngine<unknown>(host.optionModel);
}

/** Builds the search engine settings from the host props. */
export function getSearchEngineConfig(
  host: AutocompleteHost,
): Partial<SearchEngineConfig<unknown>> {
  return {
      strategy: host.match,
      ignoreDiacritics: host.ignoreDiacritics,
      minQueryLength: 0,
      matchMode: host.matchMode === 'startsWith' ? 'startsWith' : 'contains',
      caseSensitive: host.caseSensitive,
      ignoreWidth: host.ignoreWidth,
      collapseWhitespace: host.collapseWhitespace,
      trim: !host.noTrimQuery,
      rank: host.sortByScore,
      ...(host.locale ? { locale: host.locale } : {}),
      ...(host.fuzzyThreshold !== undefined
        ? { fuzzyThreshold: host.fuzzyThreshold }
        : {}),
      ...(host.fuzzyMaxDistance !== undefined
        ? { maxDistance: host.fuzzyMaxDistance }
        : {}),
      ...(host.fieldWeights ? { fieldWeights: host.fieldWeights } : {}),
      ...(host.sortComparer ? { sortComparer: host.sortComparer } : {}),
      ...(host.normalizer ? { normalizer: host.normalizer } : {}),
      ...(host.normalizerPosition
        ? { normalizerPosition: host.normalizerPosition }
        : {}),
  };
}

/** Pushes the match settings into the search engine when they changed. */
export function updateSearchEngine(
  host: AutocompleteHost,
  changed: PropertyValues<WarAutocomplete>,
  rebuild: boolean,
): void {
  if (
    rebuild ||
    changed.has('memoizeFilter') ||
    changed.has('match') ||
    changed.has('ignoreDiacritics') ||
    changed.has('minLength') ||
    changed.has('matchMode') ||
    changed.has('caseSensitive') ||
    changed.has('ignoreWidth') ||
    changed.has('collapseWhitespace') ||
    changed.has('noTrimQuery') ||
    changed.has('locale') ||
    changed.has('fuzzyThreshold') ||
    changed.has('fuzzyMaxDistance') ||
    changed.has('fieldWeights') ||
    changed.has('sortByScore') ||
    changed.has('sortComparer') ||
    changed.has('normalizer') ||
    changed.has('normalizerPosition')
  ) {
    host.engine.update(getSearchEngineConfig(host));
  }
}

/** Syncs the model value with the value prop. */
export function syncModelValue(
  host: AutocompleteHost,
  changed: PropertyValues<WarAutocomplete>,
  rebuild: boolean,
): void {
  if (changed.has('value') && !host.syncingValue) {
    const next = host.optionModel.options.find(
      (o) => String(o.value) === host.value,
    );
    host.model.setValue(
      host.value === ''
        ? null
        : next
          ? host.optionModel.committedOf(next)
          : host.value,
      { emitEvent: false },
    );
    if (!host.isBaselined) {
      host.isBaselined = true;
      host.model.markAsPristine();
      if (host.defaultInputValue) {
        host.model.setInputValue(host.defaultInputValue, {
          emitEvent: false,
        });
      }
    }
  } else if (rebuild && host.value !== '') {
    const next = host.optionModel.options.find(
      (o) => String(o.value) === host.value,
    );
    if (next)
      host.model.setValue(host.optionModel.committedOf(next), {
        emitEvent: false,
      });
  }
}
