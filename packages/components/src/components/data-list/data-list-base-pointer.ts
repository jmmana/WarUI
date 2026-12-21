import { DATA_LIST_DRAG } from './data-list-shared.js';
import { DataListBasePerformanceTheme } from './data-list-base-performance-theme.js';
import { getDataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import { applyExternalDrop,applyReorderDrop,applyTransferDrop } from './data-list-drop-apply.js';
import { dropSlot,evaluateDrop,exportItems } from './editing.js';
import type { WarDataList } from './war-data-list.js';
import { rowRects, scrollWhileDragging } from './data-list-drag-reorder.js';
import { itemKeyOf } from './data-list-keyboard-focus.js';

export class DataListBasePointer extends DataListBasePerformanceTheme {
  private handleDragStartEvent(event: DragEvent, row: Row): void {
    const host = getDataListHost(this);
    if (!host.reorderable && !host.dragGroup) return;
    if (host.dragHandle && !host.handleDrag) {
      event.preventDefault();
      return;
    }
    if (host.canDragItem && !host.canDragItem(row.item, row.index)) {
      event.preventDefault();
      return;
    }
    const keys =
      host.multiDrag && host.isSelected(row.key) && host.selectedKeys.length > 1
        ? [...host.selectedKeys]
        : [row.key];
    const indexes = keys
      .map((key) =>
        host.current().findIndex((item, i) => itemKeyOf(host, item, i) === key),
      )
      .filter((i) => i >= 0);
    host.dragState = {
      keys,
      from: indexes,
      group: host.dragGroup,
      source: this as unknown as WarDataList,
    };
    DATA_LIST_DRAG.session = host.dragState;
    const items = indexes.map((i) => host.current()[i]);
    const transfer = event.dataTransfer;
    if (transfer) {
      transfer.effectAllowed = 'copyMove';
      transfer.setData('application/x-war-data-list', JSON.stringify(keys));
      for (const format of host.dragExportFormats ?? [])
        transfer.setData(
          format === 'json'
            ? 'application/json'
            : format === 'csv'
              ? 'text/csv'
              : 'text/plain',
          exportItems(
            items,
            format,
            typeof host.textField === 'string' ? host.textField : 'name',
          ),
        );
    }
    host.event('dragStart', { keys });
    this.requestUpdate();
  }

  private handleDragOverEvent(event: DragEvent): void {
    const host = getDataListHost(this);
    const session = DATA_LIST_DRAG.session;
    const external = !session && host.acceptExternal;
    if (!session && !external) return;
    if (
      session &&
      session.source !== (this as unknown as WarDataList) &&
      !(host.dragGroup && session.group === host.dragGroup)
    )
      return;
    const slot = dropSlot(event.clientY, rowRects(host));
    const index = slot?.index ?? 0;
    const items = session
      ? session.from.map((i) => getDataListHost(session.source).current()[i])
      : [];
    const verdict = evaluateDrop(
      items,
      index,
      {
        canDrop: host.canDrop,
        maxItems: host.maxItems,
        acceptGroups: host.dragGroup ? [host.dragGroup] : undefined,
        currentCount: host.current().length,
      },
      session?.group,
      session?.source === (this as unknown as WarDataList),
    );
    host.dropState = {
      index,
      allowed: verdict.allowed,
      message: verdict.allowed
        ? undefined
        : (verdict.message ?? host.rejectionMessage),
    };
    if (verdict.allowed) {
      event.preventDefault();
      if (event.dataTransfer)
        event.dataTransfer.dropEffect =
          session?.source === (this as unknown as WarDataList) ? 'move' : host.dropEffect;
    }
    host.event('dragOver', { index, allowed: verdict.allowed });
    if (host.autoScroll) scrollWhileDragging(host, event.clientY);
    this.requestUpdate();
  }

  private onDrop(event: DragEvent): void {
    const host = getDataListHost(this);
    const session = DATA_LIST_DRAG.session;
    const drop = host.dropState;
    host.dropState = undefined;
    clearInterval(host.autoScrollTimer);
    if (!drop?.allowed) {
      if (drop)
        host.event('dropRejected', {
          index: drop.index,
          message: drop.message,
        });
      this.requestUpdate();
      return;
    }
    event.preventDefault();
    if (session && session.source === (this as unknown as WarDataList))
      applyReorderDrop(host, session, drop);
    else if (session) applyTransferDrop(host, session, drop);
    else if (event.dataTransfer && host.acceptExternal)
      applyExternalDrop(host, event.dataTransfer, drop);
    DATA_LIST_DRAG.session = undefined;
    host.dragState = undefined;
    this.requestUpdate();
  }

  private onDragEnd(): void {
    const host = getDataListHost(this);
    host.dragState = undefined;
    host.dropState = undefined;
    DATA_LIST_DRAG.session = undefined;
    clearInterval(host.autoScrollTimer);
    host.event('dragEnd', {});
    this.requestUpdate();
  }
}
