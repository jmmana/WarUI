import { loadItems } from './transfer-load-items.js';

import { syncValidation, syncFormValue } from './transfer-form-sync.js';

import { applyPlugin } from './transfer-api-state.js';

import { syncTheme, syncTokens, syncClasses, syncStyles } from './transfer-theme-sync.js';

import { type PropertyValues } from 'lit';

import { type TransferKey } from './transfer-model.js';

import { MODEL_PROPS } from './transfer-constants.js';

import { getCanonKey, parseBuckets, getBuckets } from './transfer-value.js';

import { syncEntries, getEntriesFor } from './transfer-entries.js';

import { loadRemoteQuery } from './transfer-filter.js';

import { getVisibleEntries, getCounts } from './transfer-visible.js';

import { isSelectable } from './transfer-locale.js';

import { emitTransferEvent } from './transfer-events.js';

import { getSideSelection, applySelection } from './transfer-selection.js';

import type { WarTransferListHost } from './transfer-host.js';


/** Sets active tab. */
export function setActiveTab(host: WarTransferListHost, tab: 'source' | 'target'): void {
    if (tab === host.activeTab) return;
    host.activeTab = tab;
    emitTransferEvent(host, 'tabchange', 'onTabChange', { tab });
  }

/** Gets tooltips. */
export function getTooltips(host: WarTransferListHost): void {
    if (!host.showOverflowTooltip && host.itemOverflow !== 'ellipsis') return;
    for (const text of host.renderRoot.querySelectorAll<HTMLElement>(
      '.item .text:not(.middle)',
    )) {
      const row = text.closest<HTMLElement>('.item');
      const full =
        row?.getAttribute('aria-label') ?? text.textContent?.trim() ?? '';
      if (text.scrollWidth > text.clientWidth)
        text.title = host.tooltipTemplate ? host.tooltipTemplate(full) : full;
      else text.removeAttribute('title');
    }
  }

/** Emits the locale change event when the locale really changed. */
function applyLocaleChange(host: WarTransferListHost): void {
    if (host.isLocaleInit && host.locale !== host.lastLocale) {
      host.fallbacks.clear();
      emitTransferEvent(host, 'localechange', 'onLocaleChange', {
        previous: host.lastLocale,
        next: host.locale,
      });
    }
    host.lastLocale = host.locale;
    host.isLocaleInit = true;
  }

/** Applies the alias properties to the properties they stand for. */
function applyAliasChanges(host: WarTransferListHost, changed: PropertyValues): void {
    if (
      changed.has('preserveHiddenSelection') &&
      host.preserveHiddenSelection !== undefined
    )
      host.preserveSelectionOnFilter = host.preserveHiddenSelection;
    if (changed.has('transferScope') && host.transferScope)
      host.moveHiddenSelected = host.transferScope === 'allSelected';
    if (
      changed.has('hiddenSelectionNotice') &&
      host.hiddenSelectionNotice !== undefined
    )
      host.showHiddenSelectionHint = host.hiddenSelectionNotice;
  }

/** Applies changed filter properties to the view, the selection and the remote query. */
function applyFilterChanges(host: WarTransferListHost, changed: PropertyValues): void {
    if (changed.has('filterText')) {
      host.viewTouched.clear();
      host.raw.clear();
      host.view = {};
    }
    if (
      changed.has('defaultFilterState') &&
      host.defaultFilterState &&
      !host.isFilterInited
    ) {
      host.isFilterInited = true;
      for (const side of Object.keys(host.defaultFilterState)) {
        const v = host.defaultFilterState[side];
        if (v && typeof v === 'object') {
          host.view[side] = { ...v };
          host.viewTouched.add(side);
        }
      }
    }
    if (changed.has('filterState')) host.raw.clear();
    if (
      (changed.has('filterText') || changed.has('filterState')) &&
      !host.preserveSelectionOnFilter
    )
      applyPruneToVisible(host);
    if (
      host.filterMode === 'server' &&
      host.dataProvider &&
      (changed.has('dataProvider') || changed.has('filterMode'))
    )
      for (const side of ['source', ...host.ids]) loadRemoteQuery(host, side);
  }

/** Handles will update. */
export function willUpdate(host: WarTransferListHost, changed: PropertyValues): void {
    if (changed.size) host.rev++;
    if (
      host.testMode &&
      (changed.has('testMode') || changed.has('animationDuration'))
    ) {
      host.animationDuration = 0;
      host.searchDebounce = 0;
      host.animation = 'none';
    }
    if (changed.has('dataSource') && host.dataSource)
      void loadItems(host, 'initial');
    if (
      changed.has('page') &&
      host.loadMode === 'paged' &&
      host.dataSource &&
      host.loadedPage !== host.page
    )
      void loadItems(host, 'page');
    if (changed.has('items') && !host.dataSource)
      host.onItemsChange?.(host.items);
    if (!host.isInited) {
      host.isInited = true;
      host.isStale = true;
      host.uncontrolled = parseBuckets(host, host.defaultValue ?? []);
      host.selection = { ...(host.defaultSelectedKeys ?? {}) };
    }
    if (MODEL_PROPS.some((p) => changed.has(p))) host.isStale = true;
    syncEntries(host);
    if (changed.has('targets') && !host.multi)
      host.uncontrolled = parseBuckets(host, host.uncontrolled['target'] ?? []);
    if (changed.has('items') || changed.has('loading') || changed.has('value'))
      syncMissing(host);
    if (changed.has('locale')) applyLocaleChange(host);
    if (changed.has('minPanelWidth'))
      host.style.setProperty(
        '--war-transfer-min-panel-width',
        host.minPanelWidth === undefined ? '' : `${host.minPanelWidth}px`,
      );
    if (changed.has('filterable') && host.filterable !== undefined)
      host.searchable = host.filterable;
    syncValidation(host);
    if (
      (changed.has('items') && !host.dataSource) ||
      changed.has('isItemDisabled')
    )
      applyPruneSelection(host);
    applyAliasChanges(host, changed);
    applyFilterChanges(host, changed);
  }

/** Applies the focus asked for before the last render. */
function applyPendingFocus(host: WarTransferListHost): void {
    const pf = host.pendingFocus;
    if (pf?.button) {
      host.pendingFocus = undefined;
      const btn = host.renderRoot.querySelector<HTMLButtonElement>(
        `[data-button="${pf.button}"]`,
      );
      if (btn && !btn.disabled) btn.focus();
      else {
        host.pendingFocus = { side: pf.side, canon: pf.canon };
        host.requestUpdate();
      }
    } else if (pf) {
      host.pendingFocus = undefined;
      emitTransferEvent(host, 'focuschange',
        'onFocusChange',
        { side: pf.side, key: host.byCanon.get(pf.canon)?.key },
        [host.byCanon.get(pf.canon)?.key],
      );
      const idx = getVisibleEntries(host, pf.side).findIndex((e) => e.canon === pf.canon);
      const row = host.renderRoot.querySelector<HTMLElement>(
        `[data-side="${pf.side}"] .item[data-index="${idx}"]`,
      );
      row?.focus();
      row?.scrollIntoView?.({
        block: 'nearest',
        behavior: host.reducedMotionActive ? 'auto' : 'smooth',
      });
    }
  }

/** Handles updated. */
export function updated(host: WarTransferListHost): void {
    if (
      !host.hasAttribute('data-testid') ||
      host.getAttribute('data-testid') === host.rootId
    )
      host.setAttribute('data-testid', (host.rootId = host.getTestId('root')));
    if (!host.isReady) {
      host.isReady = true;
      for (const p of host.plugins ?? [])
        if (!host.pluginMap.has(p.name)) applyPlugin(host, p);
      for (const stage of ['validate', 'transform', 'commit'] as const)
        for (const fn of host.middleware?.[stage] ?? [])
          host.getApi().addMiddleware(stage, fn);
      emitTransferEvent(host, 'ready', 'onReady', { api: host.getApi() }, [host.getApi()]);
    }
    syncTheme(host);
    syncTokens(host);
    syncClasses(host);
    syncStyles(host);
    host.style.setProperty(
      '--war-transfer-target-size',
      `${host.minTargetSize}px`,
    );
    syncFormValue(host);
    getTooltips(host);
    for (const side of ['source', ...host.ids]) {
      const c = getCounts(host, side);
      const sig = JSON.stringify(c);
      const last = host.lastCounts.get(side);
      host.lastCounts.set(side, sig);
      if (last !== undefined && last !== sig)
        emitTransferEvent(host, 'countchange', 'onCountChange', { list: side, ...c });
    }
    applyPendingFocus(host);
  }

/** Syncs missing. */
export function syncMissing(host: WarTransferListHost): void {
    if (host.loading) return;
    const missing: TransferKey[] = [];
    for (const id of host.ids)
      for (const k of getBuckets(host)[id] ?? [])
        if (
          !host.byCanon.has(getCanonKey(host, k)) &&
          !missing.some((m) => getCanonKey(host, m) === getCanonKey(host, k))
        )
          missing.push(k);
    const sig = JSON.stringify(missing.map(String));
    if (sig === host.lastMissing) return;
    host.lastMissing = sig;
    if (!missing.length) return;
    emitTransferEvent(host, 'missingkeys', 'onMissingKeys', { keys: missing }, [missing]);
    if (host.missingKeyPolicy === 'prune' && host.value === undefined) {
      const gone = new Set(missing.map((m) => getCanonKey(host, m)));
      const b = getBuckets(host);
      for (const id of host.ids)
        host.uncontrolled[id] = (b[id] ?? []).filter(
          (k) => !gone.has(getCanonKey(host, k)),
        );
    }
  }

/** Applies prune selection. */
export function applyPruneSelection(host: WarTransferListHost): void {
    for (const side of ['source', ...host.ids]) {
      const cur = getSideSelection(host)[side] ?? [];
      if (!cur.length) continue;
      const ok = new Map(getEntriesFor(host, side).map((e) => [e.canon, e]));
      const keep = cur.filter((k) => {
        const e = ok.get(getCanonKey(host, k));
        return e && isSelectable(host, e);
      });
      if (keep.length !== cur.length) applySelection(host, side, keep, 'data');
    }
  }

/** Applies prune to visible. */
export function applyPruneToVisible(host: WarTransferListHost): void {
    for (const side of ['source', ...host.ids]) {
      const vis = new Set(getVisibleEntries(host, side).map((e) => e.canon));
      const cur = getSideSelection(host)[side] ?? [];
      const keep = cur.filter((k) => vis.has(getCanonKey(host, k)));
      if (keep.length !== cur.length)
        applySelection(host, side, keep, 'filter');
    }
  }
