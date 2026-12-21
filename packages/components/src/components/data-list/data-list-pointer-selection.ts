import type { DataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import { applyClick } from './selection.js';
import { applyCommitSelection, additive } from './data-list-selection-commit.js';
import { selectableRow } from './data-list-selection-render.js';

/** Executes onItemClick for WarDataList. */
export function handleItemClick(host: DataListHost, event: MouseEvent, row: Row): void {
  if (host.suppressClick) {
    host.suppressClick = false;
    return;
  }
  if (host.clickTargetFilter && !host.clickTargetFilter(event.target)) return;
  host.event('itemClick', { item: row.item, key: row.key, event });
  if (host.disabled(row)) return;
  if (host.itemHref && additive(host, event)) {
    const href = host.itemHref(row.item, row.index);
    if (href) {
      globalThis.open?.(href, '_blank', 'noopener');
      return;
    }
  }
  const target = event.target as HTMLElement | null;
  const fromCheckbox = !!target?.closest?.('.select');
  if (host.activationMode === 'single-click' && !fromCheckbox)
    host.event('itemActivate', {
      item: row.item,
      key: row.key,
      index: row.index,
      trigger: 'single-click',
    });
  if (target?.closest?.('button,a,input:not(.select),select,textarea'))
    return;
  if (!fromCheckbox && host.checkboxSelection && !host.bodyClickSelects)
    return;
  if (!fromCheckbox && host.selectionMode === 'none') return;
  applyUserSelect(host, row, event, fromCheckbox && !event.shiftKey);
}

/** Executes onItemDoubleClick for WarDataList. */
export function handleItemDoubleClick(host: DataListHost, event: MouseEvent, row: Row): void {
  if (host.clickTargetFilter && !host.clickTargetFilter(event.target)) return;
  host.event('itemDoubleClick', { item: row.item, key: row.key, event });
  if (host.editable && host.editTrigger === 'dblclick')
    host.beginEdit(row.key);
  if (host.disabled(row)) return;
  if (host.activationMode === 'double-click')
    host.event('itemActivate', {
      item: row.item,
      key: row.key,
      index: row.index,
      trigger: 'double-click',
    });
  if (host.doubleClickSelects)
    applyCommitSelection(host, [row.key], 'double-click', 'user');
}

/** Executes onPointerDown for WarDataList. */
export function handlePointerDown(host: DataListHost, event: PointerEvent, row: Row): void {
  host.lastPointer = event.pointerType || 'mouse';
  if (host.disabled(row)) return;
  if (host.press) clearTimeout(host.press.timer);
  if (
    event.pointerType === 'touch' ||
    event.pointerType === 'pen' ||
    host.longPressDelay > 0
  ) {
    const key = row.key;
    host.press = {
      key,
      x: event.clientX,
      y: event.clientY,
      timer: setTimeout(() => {
        host.press = undefined;
        if (!host.isConnected) return;
        host.suppressClick = true;
        host.event('itemLongPress', { item: row.item, key, event });
        if (host.longPressEntersSelection && host.selectionMode !== 'none') {
          if (!host.touchSelection) {
            host.touchSelection = true;
            host.event('touchSelectionModeChange', { active: true });
          }
          if (!host.isSelected(key))
            applyCommitSelection(host, 
              [...host.selectedKeys, key],
              'long-press',
              'user',
            );
          host.requestUpdate();
        }
      }, host.longPressDelay),
    };
  }
  host.swipeStart = undefined;
  if (
    (event.pointerType === 'touch' || host.swipeMouse) &&
    host.swipeEnabled &&
    (host.leadingSwipeActions || host.trailingSwipeActions)
  )
    host.swipeStart = {
      key: row.key,
      x: event.clientX,
      y: event.clientY,
      width: (event.currentTarget as HTMLElement).offsetWidth || 1,
    };
}

/** Executes onPointerMove for WarDataList. */
export function onPointerMove(host: DataListHost, event: PointerEvent): void {
  if (
    host.press &&
    Math.hypot(event.clientX - host.press.x, event.clientY - host.press.y) >
      10
  ) {
    clearTimeout(host.press.timer);
    host.press = undefined;
  }
  if (host.swipeStart) {
    const dx = event.clientX - host.swipeStart.x;
    const dy = event.clientY - host.swipeStart.y;
    if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8)
      host.swipeStart = undefined;
    else host.swipeDx = dx;
  }
}

/** Executes userSelect for WarDataList. */
export function applyUserSelect(host: DataListHost, row: Row, event: MouseEvent | KeyboardEvent, forceToggle = false,): void {
  if (!selectableRow(host, row)) return;
  const touch = host.lastPointer === 'touch' || host.lastPointer === 'pen';
  const behavior =
    forceToggle || host.touchSelection || (touch && host.autoToggleOnTouch)
      ? 'toggle'
      : host.selectionBehavior;
  const result = applyClick({
    key: row.key,
    order: host.rows.map((r) => r.key),
    selected: host.allMode
      ? host.rows.filter((r) => host.isSelected(r.key)).map((r) => r.key)
      : host.selectedKeys,
    anchor: host.anchorKey,
    mode: host.selectionMode === 'single' ? 'single' : 'multiple',
    behavior,
    modifiers: { shift: event.shiftKey, additive: additive(host, event) },
    allowDeselect: host.allowDeselect,
    rangeSelection: host.rangeSelection,
    selectable: (key) => selectableRow(host, host.byKey.get(key)!),
  });
  host.anchorKey = result.anchor;
  if (host.allMode) {
    if (host.selectedKeys.includes(row.key) || host.isSelected(row.key)) {
      if (result.reason === 'toggle') host.exceptions.add(row.key);
    } else host.exceptions.delete(row.key);
  }
  applyCommitSelection(host, result.keys, result.reason, 'user');
  if (host.touchSelection && host.selectedKeys.length === 0)
    host.exitTouchSelection();
}

/** Executes exitTouchSelection for WarDataList. */
export function exitTouchSelection(host: DataListHost): void {
  if (!host.touchSelection) return;
  host.touchSelection = false;
  host.event('touchSelectionModeChange', { active: false });
  host.requestUpdate();
}
