import type { KanbanHost } from './kanban-host.js';

const owned = new WeakSet<object>();

/** Marks a list the board built itself, so it is not taken for app data. */
export function setOwned<T extends object>(list: T): T {
  owned.add(list);
  return list;
}

/** Tells whether the board built this list. */
export function isOwned(list: object): boolean {
  return owned.has(list);
}

/** Tells whether cards can be changed this way: always, unless the adapter lacks the method. */
export function canChange(
  host: Pick<KanbanHost, 'dataAdapter'>,
  kind: 'create' | 'update' | 'delete' | 'move',
): boolean {
  return (
    !host.dataAdapter || typeof host.dataAdapter[`${kind}Item`] === 'function'
  );
}
