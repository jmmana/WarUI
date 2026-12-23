/** Dragging items to reorder them, to another list and from outside: loaded with the drag properties. */
import { DATA_LIST_DRAG } from '../data-list-shared.js';
import { getDataListHost } from '../data-list-host.js';
import type { Row } from '../data-list-types.js';
import { applyExternalDrop, applyReorderDrop, applyTransferDrop } from '../data-list-drop-apply.js';
import { dropSlot, evaluateDrop, exportItems } from '../editing.js';
import type { WarDataList } from '../war-data-list.js';
import { rowRects, scrollWhileDragging } from '../data-list-drag-reorder.js';
import { itemKeyOf } from '../data-list-keyboard-focus.js';

/** Starts a drag of one item or of the selection and fills the transfer. */
export function handleDragStart(list: WarDataList, event: DragEvent, row: Row): void {
  const host = getDataListHost(list);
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
    source: list,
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
  list.requestUpdate();
}

/** Marks where the dragged items would land and whether they may. */
export function handleDragOver(list: WarDataList, event: DragEvent): void {
  const host = getDataListHost(list);
  const session = DATA_LIST_DRAG.session;
  const external = !session && host.acceptExternal;
  if (!session && !external) return;
  if (
    session &&
    session.source !== (list) &&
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
    session?.source === (list),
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
        session?.source === (list) ? 'move' : host.dropEffect;
  }
  host.event('dragOver', { index, allowed: verdict.allowed });
  if (host.autoScroll) scrollWhileDragging(host, event.clientY);
  list.requestUpdate();
}

/** Applies an allowed drop: reorder, transfer from a list or external data. */
export function handleDrop(list: WarDataList, event: DragEvent): void {
  const host = getDataListHost(list);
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
    list.requestUpdate();
    return;
  }
  event.preventDefault();
  if (session && session.source === (list))
    applyReorderDrop(host, session, drop);
  else if (session) applyTransferDrop(host, session, drop);
  else if (event.dataTransfer && host.acceptExternal)
    applyExternalDrop(host, event.dataTransfer, drop);
  DATA_LIST_DRAG.session = undefined;
  host.dragState = undefined;
  list.requestUpdate();
}

/** Forgets the drag. */
export function handleDragEnd(list: WarDataList): void {
  const host = getDataListHost(list);
  host.dragState = undefined;
  host.dropState = undefined;
  DATA_LIST_DRAG.session = undefined;
  clearInterval(host.autoScrollTimer);
  host.event('dragEnd', {});
  list.requestUpdate();
}
