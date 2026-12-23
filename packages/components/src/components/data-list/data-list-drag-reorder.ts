import { html,nothing } from 'lit';
import { ITEM_SELECTOR } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import { autoScrollDelta,evaluateDrop,moveInArray } from './editing.js';
import type { WarDataListKey } from './types.js';
import { historyEnabled } from './data-list-editing-validation.js';
import { itemKeyOf, applyList } from './data-list-keyboard-focus.js';

/** Executes moveItem for WarDataList. */
export function updateMoveItem(host: DataListHost, key: WarDataListKey, toIndex: number): boolean {
  const list = host.current();
  const from = list.findIndex((item, i) => itemKeyOf(host, item, i) === key);
  if (from < 0) return false;
  const to = Math.min(Math.max(0, toIndex), list.length - 1);
  if (to === from) return false;
  const verdict = evaluateDrop(
    [list[from]!],
    to,
    { canDrop: host.canDrop, maxItems: undefined, currentCount: list.length },
    undefined,
    true,
  );
  if (!verdict.allowed) {
    host.event('dropRejected', {
      key,
      reason: verdict.reason,
      message: verdict.message ?? host.rejectionMessage,
    });
    return false;
  }
  applyList(host, moveInArray(list, from, to), 'Move item', {
    type: 'move',
    key,
    item: list[from],
  });
  host.event('itemReorder', { key, from, to, item: list[from] });
  host.editAnnouncement =
    host.announcements?.({ key, from, to, total: list.length }) ??
    `Moved to position ${to + 1} of ${list.length}`;
  void host.updateComplete.then(() => host.focusItem(key));
  return true;
}

/** Executes editorKeys for WarDataList. */
export function handleEditorKeys(host: DataListHost, event: KeyboardEvent, row: Row): boolean {
  const mod = event.ctrlKey || event.metaKey;
  if (historyEnabled(host) && mod && event.key.toLowerCase() === 'z') {
    event.preventDefault();
    if (event.shiftKey) host.redo();
    else host.undo();
    return true;
  }
  if (historyEnabled(host) && mod && event.key.toLowerCase() === 'y') {
    event.preventDefault();
    host.redo();
    return true;
  }
  if (
    host.keyboardMove &&
    event.altKey &&
    (event.key === 'ArrowUp' || event.key === 'ArrowDown')
  ) {
    event.preventDefault();
    host.moveItem(row.key, row.index + (event.key === 'ArrowUp' ? -1 : 1));
    return true;
  }
  if (host.editable) {
    const trigger = host.editTrigger;
    if (
      event.key === 'F2' ||
      (trigger === 'enter' && event.key === 'Enter')
    ) {
      event.preventDefault();
      host.beginEdit(row.key);
      return true;
    }
    if (event.key === host.deleteKey && !host.editing) {
      event.preventDefault();
      const keys =
        host.isSelected(row.key) && host.selectedKeys.length
          ? [...host.selectedKeys]
          : [row.key];
      void host.deleteItems(keys);
      return true;
    }
    if (host.insertShortcuts && mod && event.key === 'Enter') {
      event.preventDefault();
      host.insertItem(row.index + (event.shiftKey ? 0 : 1));
      return true;
    }
  }
  return false;
}

/** Executes rowRects for WarDataList. */
export function rowRects(host: DataListHost): { top: number; bottom: number }[] {
  return [
    ...(host.shadowRoot?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []),
  ].map((el) => {
    const rect = el.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom };
  });
}

/** Executes scrollWhileDragging for WarDataList. */
export function scrollWhileDragging(host: DataListHost, pointerY: number): void {
  const scroller = host.scroller();
  if (!scroller) return;
  const rect = scroller.getBoundingClientRect();
  const delta = autoScrollDelta(
    pointerY,
    rect,
    host.autoScrollEdgePx,
    host.autoScrollMaxSpeed,
  );
  clearInterval(host.autoScrollTimer);
  if (!delta) return;
  host.autoScrollTimer = setInterval(() => {
    scroller.scrollTop += delta;
  }, 16);
  setTimeout(() => clearInterval(host.autoScrollTimer), 120);
}

/** Executes dropIndicatorFor for WarDataList. */
export function dropIndicatorFor(host: DataListHost, row: Row) {
  if (
    !host.dropState ||
    !host.dropIndicator ||
    host.dropState.index !== row.index
  )
    return nothing;
  return (
    host.dropIndicatorTemplate?.({
      index: row.index,
      allowed: host.dropState.allowed,
    }) ??
    html`<div
      class=${`drop-indicator ${host.dropState.allowed ? 'allowed' : 'denied'}`}
      role="presentation"
    ></div>`
  );
}

/** Executes moveSelected for WarDataList. */
export function updateMoveSelected(host: DataListHost): number {
  return host.handleMoveToPair(host.selectedKeys);
}

/** Executes moveAll for WarDataList. */
export function updateMoveAll(host: DataListHost): number {
  return host.handleMoveToPair(
    host.current().map((item, i) => itemKeyOf(host, item, i)),
  );
}

/** Executes conflictView for WarDataList. */
export function conflictView(host: DataListHost) {
  if (!host.conflict) return nothing;
  const conflict = host.conflict;
  return (
    host.conflictTemplate?.(
      conflict,
      (resolution) => void host.retrySync(resolution),
    ) ??
    html`<div class="conflict" role="alert">
      Conflict on item ${String(conflict.key)}
      <button type="button" @click=${() => void host.retrySync('keep-local')}>
        Keep mine
      </button>
      <button
        type="button"
        @click=${() => void host.retrySync('keep-server')}
      >
        Keep server
      </button>
      <button type="button" @click=${() => void host.retrySync('merge')}>
        Merge
      </button>
    </div>`
  );
}

/** Executes localBatching for WarDataList. */
export function localBatching(host: DataListHost): boolean {
  return (
    !host.dataProvider &&
    (host.pagingMode === 'loadMore' || host.pagingMode === 'infinite') &&
    host.pageSize > 0
  );
}
