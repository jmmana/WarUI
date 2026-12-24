/** Added, removed and moved items: what a step keeps of them. */
import { isSecret } from './history-value.js';
import { getState, type Edit, type ListChange } from './grid-state.js';
import { getHistoryOptions } from './history-options.js';
import { createPublicPath, getPath, isEqual } from './object-path.js';
import type { GridContext } from './features/grid.js';
import { createWritten } from './property-write.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The operation behind a new list, until the write that carries it. */
const made = new WeakMap<object, ListChange>();

/** Says what turned an array into `list`. */
export function setListChange(list: unknown[], change: ListChange): void {
  made.set(list, change);
}

/** The operation behind `value`, for the one edit that writes it. */
export function handleListChange(value: unknown): ListChange | undefined {
  const change = made.get(value as object);
  made.delete(value as object);
  return change;
}

/** The edit as a step keeps it: by default the operation, not two arrays. */
export function createStored(host: WarPropertyGrid, given: Edit): Edit {
  // Kept with the step: the rules may have changed when it is taken back.
  const edit = isSecret(host, given.path) ? { ...given, secret: true } : given;
  const { list } = edit;
  if (!list) return edit;
  const { collectionStrategy = 'operation' } = getHistoryOptions(host);
  const isWhole =
    collectionStrategy === 'snapshot' || getState(host).targets.length > 1;
  return isWhole
    ? { ...edit, list }
    : {
        path: edit.path,
        before: [],
        after: [],
        list,
        ...(edit.secret && { secret: true }),
      };
}

/** The same operation the other way round. */
export function createInverse(change: ListChange): ListChange {
  const { kind, index, from, length } = change;
  if (kind === 'move') return { ...change, index: from!, from: index };
  return {
    ...change,
    kind: kind === 'add' ? 'remove' : 'add',
    length: kind === 'add' ? length - 1 : length + 1,
  };
}

/** The list after the operation; nothing when it no longer fits. */
function createList(
  list: unknown,
  { kind, index, from, item, length }: ListChange,
): unknown[] | undefined {
  const grown = kind === 'add' ? 1 : kind === 'remove' ? -1 : 0;
  if (!Array.isArray(list) || list.length !== length - grown) return undefined;
  const next = [...(list as unknown[])];
  const at = kind === 'move' ? from! : index;
  if (kind !== 'add' && !isEqual(next[at], item)) return undefined;
  if (kind === 'add') next.splice(index, 0, item);
  else next.splice(at, 1);
  if (kind === 'move') next.splice(index, 0, item);
  return next;
}

/**
 * The stored operations as ordinary edits of the objects as they are now;
 * nothing when a list was changed from outside.
 */
export function createExpanded(
  targets: readonly object[],
  edits: readonly Edit[],
): Edit[] | undefined {
  const done: Edit[] = [];
  let running = targets[0]!;
  for (const edit of edits) {
    let next = edit;
    if (edit.list && !edit.before.length) {
      const before = getPath(running, edit.path);
      const after = createList(before, edit.list);
      if (!after) return undefined;
      next = { ...edit, before: [before], after: [after] };
    }
    done.push(next);
    running = createWritten(running, [next], 0, false, false);
  }
  return done;
}

/** `war-collection-change` for each item added, removed, moved or set. */
export function emitCollectionChanges(
  context: GridContext,
  edits: readonly Edit[],
  next: object,
): void {
  for (const edit of edits) {
    const { path, after } = edit;
    const { list } = edit;
    const parent = path.slice(0, -1);
    if (list) {
      const { kind, index, from, item } = list;
      context.emit('collection-change', {
        kind,
        path: createPublicPath(next, path),
        index,
        ...(from !== undefined && { from }),
        item,
      });
    } else if (parent.length && Array.isArray(getPath(next, parent)))
      context.emit('collection-change', {
        kind: 'replace',
        path: createPublicPath(next, parent),
        index: Number(path.at(-1)),
        item: after[0],
      });
  }
}
