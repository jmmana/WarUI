import { matchesBinding,navigate,viewportPageStep } from './a11y.js';
import { ITEM_SELECTOR } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import { WarDataListHistory,isDirtySet } from './editing.js';
import { toText } from './text.js';
import type { WarDataListItem,WarDataListKey } from './types.js';
import { markDirtyState, handleRunSync } from './data-list-dirty-history.js';
import { historyEnabled } from './data-list-editing-validation.js';
import { syncFollowFocus } from './data-list-observers-focus.js';
import { treeActive } from './data-list-scroll-grouping-persist.js';

/** Runs a custom shortcut that matches the event, if any. */
function runCustomShortcut(host: DataListHost, event: KeyboardEvent): boolean {
  for (const { binding, action } of host.customShortcuts.values())
    if (matchesBinding(binding, event)) {
      event.preventDefault();
      action();
      return true;
    }
  return false;
}

/** Moves focus on horizontal arrow keys for horizontal lists and RTL grids. */
function handleMoveHorizontalFocus(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  const rtl = host.getDirection() === 'rtl';
  const horizontal =
    host.orientation === 'horizontal' && host.currentLayout() === 'list';
  if (
    !(
      (horizontal || (rtl && host.currentLayout() !== 'list')) &&
      (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
      !treeActive(host)
    )
  )
    return false;
  event.preventDefault();
  const target = horizontal
    ? navigate(row.index, event.key, {
        count: host.rows.length,
        orientation: 'horizontal',
        dir: rtl ? 'rtl' : 'ltr',
        wrap: host.wrapNavigation,
      })
    : navigate(
        row.index,
        rtl
          ? event.key === 'ArrowLeft'
            ? 'ArrowRight'
            : 'ArrowLeft'
          : event.key,
        {
          count: host.rows.length,
          orientation: 'horizontal',
          wrap: host.wrapNavigation,
        },
      );
  focusRowAt(host, target);
  return true;
}

/** Moves focus by a page on PageUp and PageDown. */
function handleMovePageFocus(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  if (event.key !== 'PageDown' && event.key !== 'PageUp') return false;
  event.preventDefault();
  const step =
    host.pageStep === 'viewport'
      ? viewportPageStep(
          host.scroller()?.clientHeight ?? 0,
          rowHeightGuess(host),
        )
      : host.pageStep;
  focusRowAt(host, 
    navigate(row.index, event.key, {
      count: host.rows.length,
      pageStep: step,
    }),
  );
  host.event('pageNavigate', { key: event.key, from: row.index });
  return true;
}

/** Focuses the row that matches the typed-ahead characters. */
function focusTypeAheadMatch(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  if (
    !(
      host.typeAhead &&
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      event.key !== ' '
    )
  )
    return false;
  host.typeAheadBuffer.timeout = host.typeAheadTimeout;
  host.typeAheadBuffer.push(event.key);
  const texts = host.rows.map((r) =>
    toText(
      host.fieldAccessor(
        r.item,
        host.typeAheadTextField ?? host.textField,
        r.index,
      ),
    ),
  );
  const at = host.typeAheadBuffer.match(texts, row.index, host.typeAheadMatcher);
  if (at < 0) return false;
  focusRowAt(host, at);
  host.event('typeAheadMatch', { index: at, key: host.rows[at]?.key });
  return true;
}

/** Executes a11yKeys for WarDataList. */
export function handleA11yKeys(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  if (runCustomShortcut(host, event)) return true;
  if (event.key === '?' && host.keymap?.['help'] !== undefined) {
    event.preventDefault();
    host.showKeyboardHelp(!host.helpOpen);
    return true;
  }
  return (
    handleMoveHorizontalFocus(host, event, row) ||
    handleMovePageFocus(host, event, row) ||
    focusTypeAheadMatch(host, event, row)
  );
}

/** Executes rowHeightGuess for WarDataList. */
export function rowHeightGuess(host: DataListHost): number {
  return (
    host.shadowRoot?.querySelector<HTMLElement>(ITEM_SELECTOR)
      ?.offsetHeight || 32
  );
}

/** Executes focusRowAt for WarDataList. */
export function focusRowAt(host: DataListHost, index: number): void {
  const target = host.rows[index];
  if (!target) return;
  syncFollowFocus(host, target.index);
  host.activeKey = target.key;
  host.event('activeItemChange', { key: target.key, index });
  void host.updateComplete.then(() =>
    host.shadowRoot
      ?.querySelector<HTMLElement>(`[data-index="${target.index}"]`)
      ?.focus(),
  );
}

/** Executes focusFirst for WarDataList. */
export function focusFirst(host: DataListHost): void {
  focusRowAt(host, 0);
}

/** Executes focusLast for WarDataList. */
export function focusLast(host: DataListHost): void {
  focusRowAt(host, host.rows.length - 1);
}

/** Executes ensureHistory for WarDataList. */
export function ensureHistory(host: DataListHost): WarDataListHistory {
  host.history ??= new WarDataListHistory(host.historyLimit);
  host.history.limit = host.historyLimit;
  return host.history;
}

/** Computes canUndo for WarDataList. */
export function canUndo(host: DataListHost): boolean {
  return !!host.history?.canUndo;
}

/** Computes canRedo for WarDataList. */
export function canRedo(host: DataListHost): boolean {
  return !!host.history?.canRedo;
}

/** Computes isDirty for WarDataList. */
export function isDirty(host: DataListHost): boolean {
  return (
    host.commitMode === 'batch' &&
    host.baseline !== undefined &&
    isDirtySet(host.getChanges())
  );
}

/** Executes current for WarDataList. */
export function current(host: DataListHost): WarDataListItem[] {
  return host.rawItems;
}

/** Executes itemKeyOf for WarDataList. */
export function itemKeyOf(host: DataListHost, item: WarDataListItem, index: number): WarDataListKey {
  return host.getKey(item, index);
}

/** Executes applyList for WarDataList. */
export function applyList(host: DataListHost, next: WarDataListItem[], label: string, sync?: { type: string; key?: WarDataListKey; item?: WarDataListItem; keys?: WarDataListKey[]; },): void {
  const previous = host.current();
  if (host.commitMode === 'batch') host.baseline ??= previous;
  const restore = (list: WarDataListItem[]) => {
    host.items = list;
    markDirtyState(host);
  };
  host.items = next;
  if (host.history || historyEnabled(host))
    ensureHistory(host).push({
      label,
      undo: () => restore(previous),
      redo: () => restore(next),
    });
  markDirtyState(host);
  host.event('historyChange', {
    canUndo: host.canUndo,
    canRedo: host.canRedo,
    label,
  });
  if (sync && host.commitMode === 'immediate' && host.syncHandler)
    void handleRunSync(host, sync, previous);
}
