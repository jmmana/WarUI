import type { PropertyValues } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';
import { computeAnnouncement } from './autocomplete-will-update-announce.js';
import {
  isOptionRebuildNeeded,
  applyRebuildOptionModel,
  syncModelValue,
  updateSearchEngine,
} from './autocomplete-will-update-model.js';
import {
  getEvictLoadedItems,
  syncDataSource,
} from './autocomplete-will-update-source.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import { applyLocaleStrings } from './autocomplete-locale-input.js';
import { syncPlugins } from './autocomplete-machine-plugins.js';

/** Executes willUpdate for WarAutocomplete. */
export function willUpdate(host: AutocompleteHost, changed: PropertyValues<WarAutocomplete>): void {
  if (changed.has('treeData') || changed.has('childrenField'))
    host.applyAcSyncTree();
  if (changed.has('preset')) host.applyPreset();
  if (changed.has('testMode') && host.testMode) {
    host.debounce = 0;
    host.animation = 'none';
  }
  if ((changed as Map<string, unknown>).has('plugins')) syncPlugins(host);
  if (
    changed.has('recentSearches') ||
    changed.has('sensitive') ||
    changed.has('piiFilter') ||
    changed.has('emptyQuery') ||
    changed.has('suggestionProviders') ||
    changed.has('suggestionContext')
  ) {
    host.applyEnsureSections();
    host.applyRefreshSections();
  }
  if (changed.has('locale') && host.locale) applyLocaleStrings(host);  syncDataSource(host, changed);
  const asyncItems = getEvictLoadedItems(host);
  const asyncChanged =
    host.source !== undefined && asyncItems !== host.sourceItems;
  if (asyncChanged) host.sourceItems = asyncItems;
  const rebuild = isOptionRebuildNeeded(changed, asyncChanged);
  if (rebuild) applyRebuildOptionModel(host, asyncItems);
  updateSearchEngine(host, changed, rebuild);
  host.model.update(host.modelProps());
  syncModelValue(host, changed, rebuild);
  if (rebuild || changed.size > 1) host.memoStore?.clear();
  if (!host.isFilterPending) host.results = host.computeResults();
  host.tracker.update(host.results);
  if (
    host.open &&
    host.autoHighlight &&
    host.tracker.index < 0 &&
    host.results.length > 0
  ) {
    host.tracker.setActiveIndex(0);
  }
  host.announcement = computeAnnouncement(host);
}
