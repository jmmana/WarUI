import type { DataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import { rangeBetween,typeaheadMatch } from './selection.js';
import type { WarDataListKey } from './types.js';
import { focusIndex } from './data-list-observers-focus.js';
import { applyUserSelect } from './data-list-pointer-selection.js';
import { applyCommitSelection, applyUserSelectAll } from './data-list-selection-commit.js';
import { selectableRow } from './data-list-selection-render.js';

/** Selects every row on Ctrl/Cmd+A when allowed. */
function setAllOnShortcut(host: DataListHost, event: KeyboardEvent): boolean {
  const mod = event.ctrlKey || event.metaKey;
  if (
    !(
      mod &&
      event.key.toLowerCase() === 'a' &&
      host.keyboardSelectAll &&
      host.selectionMode === 'multiple'
    )
  )
    return false;
  event.preventDefault();
  applyUserSelectAll(host, 'user');
  return true;
}

/** Closes the menu or clears the selection on Escape. */
function handleEscapeSelection(host: DataListHost, event: KeyboardEvent): boolean {
  if (event.key !== 'Escape') return false;
  if (host.menu) {
    host.closeContextMenu();
    return true;
  }
  if (host.selectedKeys.length) {
    host.allMode = false;
    host.exceptions.clear();
    applyCommitSelection(host, [], 'escape', 'user');
    return true;
  }
  return false;
}

/** Opens the context menu from the keyboard. */
function openKeyboardMenu(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  if (
    !(
      (event.key === 'ContextMenu' ||
        (event.shiftKey && event.key === 'F10')) &&
      host.renderContextMenu
    )
  )
    return false;
  event.preventDefault();
  const rect = (
    event.currentTarget as HTMLElement
  ).getBoundingClientRect?.();
  host.menu = {
    key: row.key,
    x: rect?.left ?? 0,
    y: rect?.bottom ?? 0,
    targets: host.isSelected(row.key) ? [...host.selectedKeys] : [row.key],
  };
  host.requestUpdate();
  return true;
}

/** Extends the selection range on Shift+Arrow. */
function handleExtendRangeSelection(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  if (
    !(
      event.shiftKey &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
      host.selectionMode === 'multiple'
    )
  )
    return false;
  event.preventDefault();
  const target = moveFocusSkipping(host, 
    row,
    event.key === 'ArrowDown' ? 1 : -1,
  );
  const targetRow = host.rows[target]!;
  host.anchorKey ??= row.key;
  applyCommitSelection(host, 
    rangeBetween(
      host.rows.map((r) => r.key),
      host.anchorKey,
      targetRow.key,
      (key) => selectableRow(host, host.byKey.get(key)!),
    ),
    'range',
    'user',
  );
  focusIndex(host, target);
  return true;
}

/** Toggles the selection of the row on Space. */
function toggleOnSpace(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  if (!(event.key === ' ' && host.selectionMode !== 'none')) return false;
  event.preventDefault();
  applyUserSelect(host, row, event, true);
  if (host.isSelected(row.key))
    host.event('valueChange', {
      value: host.fieldAccessor(row.item, host.valueField, row.index),
      key: row.key,
    });
  return true;
}

/** Focuses the row whose label matches the typed characters. */
function focusTypeahead(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  const mod = event.ctrlKey || event.metaKey;
  if (!(host.typeahead && event.key.length === 1 && !mod && event.key !== ' '))
    return false;
  host.typeBuffer += event.key;
  clearTimeout(host.typeTimer);
  host.typeTimer = setTimeout(() => (host.typeBuffer = ''), 700);
  const index = typeaheadMatch(
    host.rows.map((r) => host.label(r)),
    host.typeBuffer,
    row.index - (host.typeBuffer.length > 1 ? 1 : 0),
  );
  if (index >= 0) focusIndex(host, index);
  return true;
}

/** Executes selectionKeys for WarDataList. */
export function handleSelectionKeys(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  return (
    setAllOnShortcut(host, event) ||
    handleEscapeSelection(host, event) ||
    openKeyboardMenu(host, event, row) ||
    handleExtendRangeSelection(host, event, row) ||
    toggleOnSpace(host, event, row) ||
    focusTypeahead(host, event, row)
  );
}

/** Executes onPointerEnd for WarDataList. */
export function onPointerEnd(host: DataListHost, row: Row): void {
  if (host.press) {
    clearTimeout(host.press.timer);
    host.press = undefined;
  }
  const start = host.swipeStart;
  host.swipeStart = undefined;
  if (!start) return;
  const dx = host.swipeDx;
  host.swipeDx = 0;
  const side = dx > 0 ? 'leading' : 'trailing';
  const actions =
    side === 'leading' ? host.leadingSwipeActions : host.trailingSwipeActions;
  if (!actions?.length || Math.abs(dx) < host.swipeThreshold) {
    if (host.swipeOpen?.key === row.key && Math.abs(dx) > 0)
      host.closeSwipe();
    return;
  }
  if (host.fullSwipeAction && Math.abs(dx) > start.width * 0.6) {
    host.event('swipeAction', {
      action: actions[0]!.id,
      item: row.item,
      key: row.key,
      full: true,
    });
    host.closeSwipe();
    return;
  }
  if (!host.multipleSwipeOpen) host.swipeOpen = { key: row.key, side };
  else host.swipeOpen = { key: row.key, side };
  host.suppressClick = true;
  host.requestUpdate();
}

/** Executes closeSwipe for WarDataList. */
export function closeSwipe(host: DataListHost): void {
  host.swipeOpen = undefined;
  host.requestUpdate();
}

/** Executes onContextMenu for WarDataList. */
export function handleContextMenu(host: DataListHost, event: MouseEvent, row: Row): void {
  const selected = host.isSelected(row.key);
  let targets: WarDataListKey[];
  if (host.contextMenuSelects === 'never')
    targets = selected ? [...host.selectedKeys] : [row.key];
  else if (host.contextMenuSelects === 'always' || !selected) {
    if (selectableRow(host, row))
      applyCommitSelection(host, [row.key], 'context-menu', 'user');
    targets = [row.key];
  } else targets = [...host.selectedKeys];
  const detail = {
    item: row.item,
    key: row.key,
    selectedKeys: [...host.selectedKeys],
    targetKeys: targets,
    event,
  };
  host.event('itemContextMenu', detail);
  if (host.renderContextMenu) {
    if (host.disableNativeContextMenu) event.preventDefault();
    const rect = (
      event.currentTarget as HTMLElement
    ).getBoundingClientRect?.();
    host.menu = {
      key: row.key,
      x: event.clientX || rect?.left || 0,
      y: event.clientY || rect?.top || 0,
      targets,
    };
    host.requestUpdate();
  }
}

/** Executes closeContextMenu for WarDataList. */
export function closeContextMenu(host: DataListHost): void {
  const key = host.menu?.key;
  host.menu = undefined;
  host.requestUpdate();
  if (key !== undefined) host.focusItem(key);
}

/** Executes moveFocusSkipping for WarDataList. */
export function moveFocusSkipping(host: DataListHost, row: Row, delta: number): number {
  let index = row.index;
  for (let guard = 0; guard < host.rows.length; guard++) {
    const next = index + delta;
    if (next < 0 || next >= host.rows.length) return index;
    index = next;
    if (host.disabledFocusable || !host.disabled(host.rows[index]!))
      return index;
  }
  return index;
}
