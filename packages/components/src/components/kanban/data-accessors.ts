/** The app's own getters and setters, which win over `fieldMap`. Reached only through the data feature. */
import { getPathValue, setPathValue } from './data-paths.js';
import type { KanbanHost } from './kanban-host.js';

type Fields = Record<string, unknown>;

/** Returns the app's getter for a property of the board's card, if any. */
function getGetter(
  host: KanbanHost,
  view: string,
): ((record: never) => unknown) | undefined {
  if (view === 'id') return host.getItemId;
  if (view === 'title') return host.getItemTitle;
  if (view === 'order') return host.getItemOrder;
  return view === host.columnKeyField ? host.getItemColumnId : undefined;
}

/** Returns a property of a record: by getter, else by dot path. */
export function getRecordValue(
  host: KanbanHost,
  record: object,
  view: string,
  path: string,
): unknown {
  const getter = getGetter(host, view);
  return getter ? getter(record as never) : getPathValue(record, path);
}

/** Returns a record with one property changed; a setter that fails leaves it as it was. */
export function setRecordValue(
  host: KanbanHost,
  record: Fields,
  view: string,
  path: string,
  value: unknown,
): Fields {
  const setter =
    view === 'order'
      ? host.setItemOrder
      : view === host.columnKeyField
        ? host.setItemColumnId
        : undefined;
  // A getter without a setter is computed: nothing to write.
  if (!setter)
    return getGetter(host, view) ? record : setPathValue(record, path, value);
  try {
    const next = setter(record as never, value as never, {
      field: view,
      id: String(getRecordValue(host, record, 'id', path)),
    });
    return (next ?? record) as Fields;
  } catch (error) {
    handleSetterError(host, error);
    return record;
  }
}

/** Tells whether the column setter fails for a card, so the move must not start. */
export function isColumnSetterFailing(
  host: KanbanHost,
  cardId: string,
  columnId: string,
): boolean {
  const set = host.setItemColumnId;
  if (!set) return false;
  const path = host.fieldMap?.id ?? 'id';
  const record = host.cards.find(
    (item) => String(getRecordValue(host, item, 'id', path)) === cardId,
  );
  if (!record) return false;
  try {
    set(record as never, columnId as never, {
      field: host.columnKeyField,
      id: cardId,
    });
    return false;
  } catch (error) {
    handleSetterError(host, error);
    return true;
  }
}

/** Reports a setter that threw. */
function handleSetterError(host: KanbanHost, cause: unknown): void {
  host.emit('error', { phase: 'mapping', retryable: false, cause });
}

/** Tells whether the column of a card is computed, so cards cannot change column. */
export function isColumnComputed(host: KanbanHost): boolean {
  return Boolean(host.getItemColumnId && !host.setItemColumnId);
}
