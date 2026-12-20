import type { PropertyValues } from 'lit';
import { handleFire } from './transfer-list-events.js';
import { syncForm } from './transfer-list-form.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { MODEL_PROPS } from './transfer-list-messages.js';
import { getIds, getMulti, handleEnsure, parse } from './transfer-list-model.js';
import { handleUse } from './transfer-list-plugins.js';
import { handleCheckMissing, handleQueryRemote, load } from './transfer-list-remote.js';
import { handlePruneSelection, handlePruneToVisible } from './transfer-list-selection.js';
import { formatTokenSync, formatTooltips, handleClassSync, handleStyleSync, handleThemeSync } from './transfer-list-theme.js';
import { handleRevalidate } from './transfer-list-validation-state.js';
import { handleVisible } from './transfer-list-visible-entries.js';

/** Forces instant animations and debounce in test mode. */
function applyTestMode(host: TransferListHost, changed: PropertyValues): void {
  if (host.testMode && (changed.has('testMode') || changed.has('animationDuration'))) {
    host.animationDuration = 0;
    host.searchDebounce = 0;
    host.animation = 'none';
  }
}

/** Starts the initial or paged remote load when its inputs changed. */
function startRemoteLoads(host: TransferListHost, changed: PropertyValues): void {
  const internals = getTransferListInternals(host);
  if (changed.has('dataSource') && host.dataSource) void load(host, 'initial');
  if (
    changed.has('page') &&
    host.loadMode === 'paged' &&
    host.dataSource &&
    internals.loadedPage !== host.page
  )
    void load(host, 'page');
  if (changed.has('items') && !host.dataSource) host.onItemsChange?.(host.items);
}

/** Emits localechange when the locale changed after the first render. */
function syncLocaleChange(host: TransferListHost, changed: PropertyValues): void {
  const internals = getTransferListInternals(host);
  if (!changed.has('locale')) return;
  if (internals.localeInit && host.locale !== internals.lastLocale) {
    internals.fallbacks.clear();
    handleFire(host, 'localechange', 'onLocaleChange', {
      previous: internals.lastLocale,
      next: host.locale,
    });
  }
  internals.lastLocale = host.locale;
  internals.localeInit = true;
}

/** Copies the legacy alias properties onto the current ones. */
function syncAliasProps(host: TransferListHost, changed: PropertyValues): void {
  if (changed.has('filterable') && host.filterable !== undefined)
    host.searchable = host.filterable;
  if (changed.has('preserveHiddenSelection') && host.preserveHiddenSelection !== undefined)
    host.preserveSelectionOnFilter = host.preserveHiddenSelection;
  if (changed.has('transferScope') && host.transferScope)
    host.moveHiddenSelected = host.transferScope === 'allSelected';
  if (changed.has('hiddenSelectionNotice') && host.hiddenSelectionNotice !== undefined)
    host.showHiddenSelectionHint = host.hiddenSelectionNotice;
}

/** Resets or seeds the filter views and prunes the hidden selection. */
function syncFilterViews(host: TransferListHost, changed: PropertyValues): void {
  const internals = getTransferListInternals(host);
  if (changed.has('filterText')) {
    internals.viewTouched.clear();
    internals.raw.clear();
    internals.view = {};
  }
  if (changed.has('defaultFilterState') && host.defaultFilterState && !internals.filterInited) {
    internals.filterInited = true;
    for (const side of Object.keys(host.defaultFilterState)) {
      const v = host.defaultFilterState[side];
      if (v && typeof v === 'object') {
        internals.view[side] = { ...v };
        internals.viewTouched.add(side);
      }
    }
  }
  if (changed.has('filterState')) internals.raw.clear();
  if ((changed.has('filterText') || changed.has('filterState')) && !host.preserveSelectionOnFilter)
    handlePruneToVisible(host);
}

/** Executes willUpdate for WarTransferList. */
export function handleWillUpdate(host: TransferListHost, changed: PropertyValues): void {
  const internals = getTransferListInternals(host);
  if (changed.size) internals.rev++;
  applyTestMode(host, changed);
  startRemoteLoads(host, changed);
  if (!internals.inited) {
    internals.inited = true;
    internals.stale = true;
    internals.uncontrolled = parse(host, host.defaultValue ?? []);
    internals.selection = { ...(host.defaultSelectedKeys ?? {}) };
  }
  if (MODEL_PROPS.some((p) => changed.has(p))) internals.stale = true;
  handleEnsure(host);
  if (changed.has('targets') && !getMulti(host))
    internals.uncontrolled = parse(host, internals.uncontrolled['target'] ?? []);
  if (changed.has('items') || changed.has('loading') || changed.has('value'))
    handleCheckMissing(host);
  syncLocaleChange(host, changed);
  if (changed.has('minPanelWidth'))
    host.style.setProperty(
      '--war-transfer-min-panel-width',
      host.minPanelWidth === undefined ? '' : `${host.minPanelWidth}px`,
    );
  syncAliasProps(host, changed);
  handleRevalidate(host);
  if ((changed.has('items') && !host.dataSource) || changed.has('isItemDisabled'))
    handlePruneSelection(host);
  syncFilterViews(host, changed);
  if (
    host.filterMode === 'server' &&
    host.dataProvider &&
    (changed.has('dataProvider') || changed.has('filterMode'))
  )
    for (const side of ['source', ...getIds(host)]) handleQueryRemote(host, side);
}

/** Registers plugins and middleware and fires ready, once. */
function runReadyOnce(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  if (internals.ready) return;
  internals.ready = true;
  for (const p of host.plugins ?? [])
    if (!internals.pluginMap.has(p.name)) handleUse(host, p);
  for (const stage of ['validate', 'transform', 'commit'] as const)
    for (const fn of host.middleware?.[stage] ?? [])
      host.getApi().addMiddleware(stage, fn);
  handleFire(host, 'ready', 'onReady', { api: host.getApi() }, [host.getApi()]);
}

/** Fires countchange for every list whose counts changed. */
function emitCountChanges(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  for (const side of ['source', ...getIds(host)]) {
    const c = host.getCounts(side);
    const sig = JSON.stringify(c);
    const last = internals.lastCounts.get(side);
    internals.lastCounts.set(side, sig);
    if (last !== undefined && last !== sig)
      handleFire(host, 'countchange', 'onCountChange', { list: side, ...c });
  }
}

/** Moves focus to the pending button or item after a render. */
function restorePendingFocus(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  const pf = internals.pendingFocus;
  if (!pf) return;
  internals.pendingFocus = undefined;
  if (pf.button) {
    const btn = host.renderRoot.querySelector<HTMLButtonElement>(`[data-button="${pf.button}"]`);
    if (btn && !btn.disabled) btn.focus();
    else {
      internals.pendingFocus = { side: pf.side, canon: pf.canon };
      host.requestUpdate();
    }
    return;
  }
  const key = internals.byCanon.get(pf.canon)?.key;
  handleFire(host, 'focuschange', 'onFocusChange', { side: pf.side, key }, [key]);
  const idx = handleVisible(host, pf.side).findIndex((e) => e.canon === pf.canon);
  const row = host.renderRoot.querySelector<HTMLElement>(
    `[data-side="${pf.side}"] .item[data-index="${idx}"]`,
  );
  row?.focus();
  row?.scrollIntoView?.({
    block: 'nearest',
    behavior: host.reducedMotionActive ? 'auto' : 'smooth',
  });
}

/** Executes updated for WarTransferList. */
export function handleUpdated(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  if (!host.hasAttribute('data-testid') || host.getAttribute('data-testid') === internals.rootId)
    host.setAttribute('data-testid', (internals.rootId = host.getTestId('root')));
  runReadyOnce(host);
  handleThemeSync(host);
  formatTokenSync(host);
  handleClassSync(host);
  handleStyleSync(host);
  host.style.setProperty('--war-transfer-target-size', `${host.minTargetSize}px`);
  syncForm(host);
  formatTooltips(host);
  emitCountChanges(host);
  restorePendingFocus(host);
}
