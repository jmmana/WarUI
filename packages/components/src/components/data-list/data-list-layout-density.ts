import type { DataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import { getLayoutStrategy,navigateIndex,responsiveLayoutFor } from './layout.js';
import type { WarDataListDensity,WarDataListLayoutName,WarDataListLayoutReason } from './types.js';
import { emitStates } from './data-list-announcements-help.js';
import { setSrc, syncLayoutAfterUpdate } from './data-list-columns-transitions.js';
import { handleEditorKeys } from './data-list-drag-reorder.js';
import { handleA11yKeys } from './data-list-keyboard-focus.js';
import { syncFollowFocus, focusIndex } from './data-list-observers-focus.js';
import { applyTheme } from './data-list-performance-theme.js';
import { moveFocusSkipping, handleSelectionKeys } from './data-list-pointer-menus.js';
import { applyUserSelect } from './data-list-pointer-selection.js';
import { listElement, applySnapshot } from './data-list-range-snapshot.js';
import { followUpdated, warnGrouping } from './data-list-scroll-grouping-persist.js';
import { handleTreeKeys } from './data-list-selection-render.js';
import { syncStateTick } from './data-list-state-undo.js';
import { syncSelectionUpdated } from './data-list-swipe-checkboxes.js';

/** Moves focus in grid-like layouts or wrapped lists; true when handled. */
function handleMoveGridFocus(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  const layout = host.currentLayout();
  if (layout === 'list' && !host.wrapNavigation) return false;
  const columns = layout === 'list' ? 1 : host.columns();
  const strategy = getLayoutStrategy(layout);
  const target =
    strategy?.navigate?.(row.index, event.key, columns, host.rows.length) ??
    navigateIndex(
      row.index,
      event.key,
      columns,
      host.rows.length,
      host.wrapNavigation,
      host.direction === 'rtl',
    );
  const simpleList = layout === 'list' && !host.virtualize && !host.rangeMode;
  if (target === undefined || !(layout !== 'list' || simpleList)) return false;
  event.preventDefault();
  focusIndex(host, target);
  return true;
}

/** Moves focus with arrow, Home and End keys in a linear list. */
function updateLinearFocus(host: DataListHost, event: KeyboardEvent, row: Row): void {
  const delta =
    event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
  if (!(delta || event.key === 'Home' || event.key === 'End')) return;
  event.preventDefault();
  const index =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? host.rows.length - 1
        : moveFocusSkipping(host, row, delta);
  if (host.rangeMode && delta) {
    const target = row.index + delta;
    if (target < 0 || target >= host.rows.length) {
      host.jumpTo(host.viewportStart + delta);
      const edge = delta > 0 ? host.rows.length - 1 : 0;
      void host.updateComplete.then(() =>
        host.shadowRoot
          ?.querySelector<HTMLElement>(`[data-index="${edge}"]`)
          ?.focus(),
      );
      return;
    }
  }
  if (host.virtualize && !host.rangeMode)
    host.viewportStart = Math.max(
      0,
      index - Math.floor(host.viewportCount / 2),
    );
  syncFollowFocus(host, index);
  void host.updateComplete.then(() =>
    host.shadowRoot
      ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
      ?.focus(),
  );
}

/** Activates and selects the row on Space or Enter. */
function handleActivateOnKey(host: DataListHost, event: KeyboardEvent, row: Row): void {
  if (!(event.key === ' ' || event.key === 'Enter')) return;
  event.preventDefault();
  if (host.disabled(row)) return;
  if (host.activateOnEnter)
    host.event('itemActivate', {
      key: row.key,
      item: row.item,
      index: row.index,
      trigger: 'enter',
    });
  if (host.selectionMode !== 'none') applyUserSelect(host, row, event);
  host.event('valueChange', {
    value: host.fieldAccessor(row.item, host.valueField, row.index),
    key: row.key,
  });
}

/** Executes keyboard for WarDataList. */
export function handleKeyboard(host: DataListHost, event: KeyboardEvent, row: Row): void {
  if (!host.keyboardNavigation) return;
  if (event.target !== event.currentTarget) return;
  if (handleEditorKeys(host, event, row)) return;
  if (handleA11yKeys(host, event, row)) return;
  if (handleSelectionKeys(host, event, row)) return;
  if (handleTreeKeys(host, event, row)) return;
  if (handleMoveGridFocus(host, event, row)) return;
  updateLinearFocus(host, event, row);
  handleActivateOnKey(host, event, row);
}

/** Executes currentLayout for WarDataList. */
export function currentLayout(host: DataListHost): WarDataListLayoutName {
  const responsive = host.responsiveLayout
    ? responsiveLayoutFor(
        host.hostWidth,
        host.responsiveLayout,
        host.layout ?? host.defaultLayout ?? 'list',
      )
    : undefined;
  const base = host.layout ?? host.defaultLayout ?? 'list';
  if (host.layoutPrecedence === 'property' && host.layout !== undefined)
    return host.layout;
  if (host.layoutPrecedence === 'responsive')
    return responsive ?? host.userLayout ?? base;
  return host.userLayout ?? responsive ?? base;
}

/** Executes getLayout for WarDataList. */
export function getLayout(host: DataListHost): WarDataListLayoutName {
  return host.currentLayout();
}

/** Executes setLayout for WarDataList. */
export function setLayout(host: DataListHost, layout: WarDataListLayoutName, reason: WarDataListLayoutReason = 'api',): void {
  if (host.layout !== undefined) {
    host.event('layoutChange', {
      previous: host.currentLayout(),
      layout,
      reason,
      controlled: true,
    });
    return;
  }
  host.layoutReason = reason;
  host.userLayout = layout;
  setSrc(host);
  host.requestUpdate();
}

/** Executes currentDensity for WarDataList. */
export function currentDensity(host: DataListHost): WarDataListDensity {
  return (
    host.density ?? host.userDensity ?? host.defaultDensity ?? 'comfortable'
  );
}

/** Executes setDensity for WarDataList. */
export function setDensity(host: DataListHost, density: WarDataListDensity): void {
  if (host.density !== undefined) {
    host.event('densityChange', {
      previous: host.currentDensity(),
      density,
      controlled: true,
    });
    return;
  }
  host.userDensity = density;
  setSrc(host);
  host.requestUpdate();
}

/** Executes updated for WarDataList. */
export function updated(host: DataListHost): void {
  followUpdated(host);
  applyTheme(host);
  syncStateTick(host);
  emitStates(host);
  if (host.a11yCheck !== 'off' && !host.auditing) {
    host.auditing = true;
    const report = host.runA11yCheck();
    if (host.a11yCheck === 'warn')
      report.issues.forEach((issue) =>
        warnGrouping(host, `a11y ${issue.rule}: ${issue.message}`),
      );
    host.lastReport = report;
    host.auditing = false;
  }
  syncLayoutAfterUpdate(host);
  syncSelectionUpdated(host);
  if (host.snapshot && host.dataState === 'ready' && host.runs.size === 0)
    applySnapshot(host);
  if (
    host.loadMode === 'scroll' &&
    host.dataState === 'ready' &&
    host.hasMore !== false &&
    !host.loadingMore &&
    host.fillCount < 10
  ) {
    const list = listElement(host);
    if (
      list &&
      list.clientHeight > 0 &&
      list.scrollHeight <= list.clientHeight
    ) {
      host.fillCount += 1;
      host.loadMore();
    }
  }
  if (host.restoreFocus && host.focusedKey !== undefined) {
    const index = host.rows.findIndex((row) => row.key === host.focusedKey);
    host.shadowRoot
      ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
      ?.focus({ preventScroll: true });
  }
  host.restoreFocus = false;
}
