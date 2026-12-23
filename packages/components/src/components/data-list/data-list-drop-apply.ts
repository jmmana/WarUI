import { getDataListHost } from './data-list-host.js';
import type { DataListHost } from './data-list-host.js';
import { insertAt,moveMany,parseExternalDrop,transferItems } from './editing.js';
import type { WarDataListItem } from './types.js';
import { itemKeyOf, applyList } from './data-list-keyboard-focus.js';

type DragSession = NonNullable<DataListHost['dragState']>;
type DropState = NonNullable<DataListHost['dropState']>;

/** Applies a drop that reorders items inside the same list. */
export function applyReorderDrop(host: DataListHost, session: DragSession, drop: DropState): void {
  const list = host.current();
  const next = moveMany(list, session.from, drop.index);
  const moved = session.from.map((i) => list[i]);
  applyList(host, 
    next,
    session.from.length > 1 ? 'Move items' : 'Move item',
    { type: 'move', keys: session.keys },
  );
  host.event(session.from.length > 1 ? 'itemsReorder' : 'itemReorder', {
    keys: session.keys,
    key: session.keys[0],
    from: session.from[0],
    to: next.indexOf(moved[0]),
    items: moved,
  });
  host.editAnnouncement = `Moved ${session.keys.length} item${session.keys.length > 1 ? 's' : ''}`;
}

/** Applies a drop that transfers items from another list. */
export function applyTransferDrop(host: DataListHost, session: DragSession, drop: DropState): void {
  const source = session.source;
  const result = transferItems(
    getDataListHost(source).current(),
    host.current(),
    session.keys as (string | number)[],
    (item, i) => itemKeyOf(getDataListHost(source), item, i),
    {
      at: drop.index,
      transform: host.transformOnTransfer,
      maxItems: host.maxItems,
      copy: host.dropEffect === 'copy',
    },
  );
  applyList(host, result.target, 'Transfer in', {
    type: 'transfer-in',
    keys: session.keys,
  });
  if (host.dropEffect !== 'copy')
    applyList(getDataListHost(source), result.source, 'Transfer out', {
      type: 'transfer-out',
      keys: session.keys,
    });
  getDataListHost(source).event('itemTransferOut', {
    keys: session.keys,
    items: result.moved,
  });
  host.event('itemTransferIn', {
    keys: session.keys,
    items: result.moved,
    index: drop.index,
  });
  if (result.rejected.length)
    host.event('dropRejected', {
      reason: 'max',
      count: result.rejected.length,
    });
}

/** Applies a drop of external data such as files or text. */
export function applyExternalDrop(host: DataListHost, transfer: DataTransfer, drop: DropState): void {
  const items = parseExternalDrop<WarDataListItem>(
    transfer,
    host.externalDropParser,
  );
  if (!items.length) return;
  applyList(host, 
    insertAt(host.current(), drop.index, items[0]).concat(items.slice(1)),
    'External drop',
    { type: 'external', keys: [] },
  );
  host.event('externalDrop', { items, index: drop.index });
}
