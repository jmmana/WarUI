import type { MultiSelectHost } from './multi-select-host.js';
import type { WarMultiSelect } from './war-multi-select.js';
import type { PropertyValues } from 'lit';
import { MsI18n } from './ms-i18n.js';
import { multiSelectAnchorIndex } from './ms-large.js';
import { multiSelectConnectSource, multiSelectNormalizeOptions } from './ms-options.js';
import { OptionModel } from '@warlockcode/warui-core/listbox/options';
import { SearchEngine } from '@warlockcode/warui-core/listbox/search-engine';
import { createOptions, syncSetupSource, teardownSource } from './multi-select-data-source.js';
import { createModel } from './multi-select-model.js';
import { computeResults, resultsMessage } from './multi-select-open-state.js';
import { normalizeAll } from './multi-select-selection.js';

/** Loads the message catalog when the locale changed. */
export function loadLocaleMessages(host: MultiSelectHost, changed: PropertyValues<WarMultiSelect>) {
  if (changed.has('locale') && host.locale) {
    const i18n = new MsI18n(host.locale);
    host.noResultsText = i18n.t('noResults');
    host.loadingText = i18n.t('loading');
    host.errorText = i18n.t('error');
    host.selectAllText = i18n.t('selectAll');
    host.clearAllText = i18n.t('clearAll');
    host.dir =
      host.dir ||
      (host.locale.startsWith('ar') || host.locale.startsWith('he')
        ? 'rtl'
        : '');
  }
}

/** Starts or stops the async source and reads its latest results. */
export function syncDataSource(host: MultiSelectHost, changed: PropertyValues<WarMultiSelect>) {
  if (changed.has('dataSource') || changed.has('debounce')) {
    if (host.dataSource) syncSetupSource(host);
    else teardownSource(host);
  }
  const asyncItems = host.source?.results;
  const asyncChanged =
    host.source !== undefined && asyncItems !== host.sourceItems;
  if (asyncChanged) host.sourceItems = asyncItems;
  return { asyncItems, asyncChanged };
}

/** True when a property that feeds the option list changed. */
export function shouldRebuildOptions(changed: PropertyValues<WarMultiSelect>, asyncChanged: boolean) {
  const rebuild =
    asyncChanged ||
    changed.has('options') ||
    changed.has('optionsContext') ||
    changed.has('textField') ||
    changed.has('valueField') ||
    changed.has('descriptionField') ||
    changed.has('disabledField') ||
    changed.has('getOptionLabel') ||
    changed.has('getOptionValue') ||
    changed.has('optionKey') ||
    changed.has('duplicatePolicy') ||
    changed.has('groups') ||
    changed.has('groupOrder') ||
    changed.has('optionSort') ||
    changed.has('selectedFirst') ||
    changed.has('normalizeOption');
  return rebuild;
}

/** Re-queries or re-subscribes the option sources whose inputs changed. */
export function syncOptionSources(host: MultiSelectHost, changed: PropertyValues<WarMultiSelect>) {
  if (changed.has('sourceParams') && host.source && host.dataSource)
    syncSetupSource(host);
  if (changed.has('optionsSource')) {
    host.sourceOff?.();
    host.sourceOff = host.optionsSource
      ? multiSelectConnectSource(host.optionsSource, (o) => {
          host.options = o;
        })
      : undefined;
  }
}

/** Remembers the first visible option so the scroll can be kept after a rebuild. */
export function captureScrollAnchor(host: MultiSelectHost, rebuild: boolean) {
  const anchorFrom =
    rebuild && host.anchorOnUpdate && host.virtualActive && host.open
      ? {
          labels: host.results.map((o) => o.label),
          first: host.axis().visibleRange(host.listScroll, host.listHeight)
            .visible.start,
        }
      : undefined;
  return anchorFrom;
}

/** Rebuilds the option model and the search index from the options. */
export function createOptionModel(host: MultiSelectHost, asyncItems: readonly unknown[] | undefined, rebuild: boolean) {
  if (rebuild) {
    const gated =
      typeof host.options === 'function' &&
      host.loadOn !== 'immediate' &&
      !host.loaded;
    const derived = gated
      ? []
      : multiSelectNormalizeOptions(host.options, host.optionsContext);
    const raw = host.source ? (asyncItems ?? []) : normalizeAll(host, derived);
    const keyFn = host.optionKey;
    const prepared = createOptions(host, raw);
    host.optionModel = new OptionModel<unknown>(prepared, {
      ...(host.getOptionLabel ? { textAccessor: host.getOptionLabel } : {}),
      ...(host.getOptionValue ? { valueAccessor: host.getOptionValue } : {}),
      ...(keyFn ? { trackBy: keyFn } : {}),
      ...(host.textField ? { textField: host.textField } : {}),
      ...(host.valueField ? { valueField: host.valueField } : {}),
      ...(host.descriptionField
        ? { descriptionField: host.descriptionField }
        : {}),
      ...(host.disabledField ? { disabledField: host.disabledField } : {}),
    });
    host.engine = new SearchEngine<unknown>(host.optionModel);
  }
}

/** Re-configures the search engine when a filter property changed. */
export function updateSearchEngine(host: MultiSelectHost, changed: PropertyValues<WarMultiSelect>, rebuild: boolean) {
  if (
    changed.has('filterMatchMode') ||
    changed.has('filterMinLength') ||
    changed.has('filterMaxResults')
  )
    host.results = computeResults(host);
  if (rebuild || changed.has('match') || changed.has('ignoreDiacritics')) {
    host.engine.update({
      strategy: host.match,
      ignoreDiacritics: host.ignoreDiacritics,
    });
  }
}

/** Re-creates the value model when a rule property changed. */
export function syncModelRules(host: MultiSelectHost, changed: PropertyValues<WarMultiSelect>, rebuild: boolean) {
  if (
    changed.has('lockedValues') ||
    changed.has('beforeChange') ||
    changed.has('selectedSort') ||
    changed.has('groupLimits') ||
    changed.has('orphans') ||
    changed.has('isOptionEqual') ||
    changed.has('valueEquals') ||
    changed.has('lockedField') ||
    changed.has('reorderable') ||
    changed.has('maxSelected') ||
    changed.has('minSelected') ||
    changed.has('maxBehavior') ||
    changed.has('serializeMode') ||
    changed.has('delimiter')
  ) {
    const current = host.model.values;
    host.model = createModel(host);
    host.model.setValue(current, { force: true });
  }
  if (rebuild && host.orphans !== 'keep' && host.initialised)
    host.model.resolveOrphans(
      host.optionModel.options.map((o) => host.optionModel.committedOf(o)),
    );
}

/** Applies a value set from outside to the model. */
export function syncValueFromProperty(host: MultiSelectHost, changed: PropertyValues<WarMultiSelect>) {
  if (changed.has('value') && !host.syncing) {
    const wanted = host.value;
    const same =
      wanted.length === host.model.values.length &&
      wanted.every((v, i) => Object.is(v, host.model.values[i]));
    if (!host.initialised) {
      host.initial = host.defaultValue ?? wanted;
      host.initialised = true;
    }
    if (!same) host.model.setValue(wanted, { force: true });
  }
  if (host.resolveValues && changed.has('value') && host.initialised)
    void host.retryResolve();
}

/** Recomputes the results and restores the scroll anchor. */
export function updateResults(host: MultiSelectHost, anchorFrom: { labels: string[]; first: number; } | undefined) {
  host.results = computeResults(host);
  host.tracker.update(host.results);
  if (anchorFrom) {
    const at = multiSelectAnchorIndex(
      anchorFrom.labels,
      host.results.map((o) => o.label),
      anchorFrom.first,
    );
    if (at !== undefined && at !== anchorFrom.first) {
      host.listScroll = host.axis().offset(at);
      const list =
        host.renderRoot.querySelector<HTMLElement>('[part=listbox]');
      if (list) list.scrollTop = host.listScroll;
    }
  }
}

/** Builds the live-region message for the current state. */
export function createAnnouncement(host: MultiSelectHost) {
  const message = host.bulkMessage
    ? host.bulkMessage
    : host.offline
      ? host.offlineText
      : host.source?.state === 'loading'
        ? host.loadingText
        : host.source?.state === 'error'
          ? host.errorText
          : host.open
            ? host.results.length === 0
              ? host.noResultsText
              : resultsMessage(host, host.results.length)
            : '';
  host.announcement =
    message === ''
      ? ''
      : host.holdResults && host.open && !host.bulkMessage
        ? host.announcement
        : ((host.announceDelay > 0
            ? host.announceDebounced
            : host.announceThrottled)(
            message,
            host.source?.state === 'error' ||
              host.offline ||
              !!host.bulkMessage,
          ) ?? host.announcement);
}
