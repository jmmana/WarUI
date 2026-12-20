import type { PropertyValues } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';
import { computeAnnouncement } from './autocomplete-will-update-announce.js';
import {
  needsOptionRebuild,
  rebuildOptionModel,
  syncModelValue,
  updateSearchEngine,
} from './autocomplete-will-update-model.js';
import {
  evictLoadedItems,
  syncDataSource,
} from './autocomplete-will-update-source.js';
import type { WarAutocomplete } from './war-autocomplete.js';

/** Executes willUpdate for WarAutocomplete. */
export function willUpdate(host: AutocompleteHost, changed: PropertyValues<WarAutocomplete>): void {
  if (changed.has('treeData') || changed.has('childrenField'))
    host.acSyncTree();
  if (changed.has('preset')) host.applyPreset();
  if (changed.has('testMode') && host.testMode) {
    host.debounce = 0;
    host.animation = 'none';
  }
  if ((changed as Map<string, unknown>).has('plugins')) host.syncPlugins();
  if (
    changed.has('recentSearches') ||
    changed.has('sensitive') ||
    changed.has('piiFilter') ||
    changed.has('emptyQuery') ||
    changed.has('suggestionProviders') ||
    changed.has('suggestionContext')
  ) {
    host.ensureSections();
    host.refreshSections();
  }
  if (changed.has('locale') && host.locale) host.applyLocaleStrings();  syncDataSource(host, changed);
  const asyncItems = evictLoadedItems(host);
  const asyncChanged =
    host.source !== undefined && asyncItems !== host.sourceItems;
  if (asyncChanged) host.sourceItems = asyncItems;
  const rebuild = needsOptionRebuild(changed, asyncChanged);
  if (rebuild) rebuildOptionModel(host, asyncItems);
  updateSearchEngine(host, changed, rebuild);
  host.model.update(host.modelProps());
  syncModelValue(host, changed, rebuild);
  if (rebuild || changed.size > 1) host.memoStore?.clear();
  if (!host.filterPending) host.results = host.computeResults();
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
