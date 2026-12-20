import { emitVirtualRange } from '../../functions/events/emit-virtual-range.js';
import type { MultiSelectHost } from './multi-select-host.js';
import type { WarMultiSelect } from './war-multi-select.js';
import type { PropertyValues } from 'lit';
import { announceActiveOption, fireReadyOnFirstUpdate, getReflectStateAttributes, restorePersistedOnce, restoreRovingFocus, syncFormValidity } from './multi-select-after-update.js';
import { captureScrollAnchor, getComposeAnnouncement, loadLocaleMessages, createOptionModel, updateResults, shouldRebuildOptions, syncDataSource, syncModelRules, syncOptionSources, syncValueFromProperty, updateSearchEngine } from './multi-select-before-update.js';

/** Executes updated for WarMultiSelect. */
export function updated(host: MultiSelectHost, changed: PropertyValues<WarMultiSelect>): void {
  announceActiveOption(host);
  fireReadyOnFirstUpdate(host);
  if (host.tagMaxWidth > 0)
    host.style.setProperty('--war-ms-tag-max', `${host.tagMaxWidth}px`);
  else host.style.removeProperty('--war-ms-tag-max');
  host.storeCache?.notify();
  restorePersistedOnce(host, changed);
  getReflectStateAttributes(host);
  restoreRovingFocus(host);
  emitVirtualRange(host, () => host.axis());
  syncFormValidity(host, changed);
}

/** Executes willUpdate for WarMultiSelect. */
export function willUpdate(host: MultiSelectHost, changed: PropertyValues<WarMultiSelect>): void {
  loadLocaleMessages(host, changed);
  const { asyncItems, asyncChanged } = syncDataSource(host, changed);
  const rebuild = shouldRebuildOptions(changed, asyncChanged);
  syncOptionSources(host, changed);
  const anchorFrom = captureScrollAnchor(host, rebuild);
  createOptionModel(host, asyncItems, rebuild);
  updateSearchEngine(host, changed, rebuild);
  syncModelRules(host, changed, rebuild);
  syncValueFromProperty(host, changed);
  updateResults(host, anchorFrom);
  getComposeAnnouncement(host);
}

export * from './multi-select-after-update.js';
export * from './multi-select-before-update.js';
