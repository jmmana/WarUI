import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { getTransferTarget } from './reordertarget.js';
import type { ReorderHost, WarDataViewDrop } from './reorder.js';

type Key = string | number;
type Item = Record<string, unknown>;
type Position = 'before' | 'after' | 'inside';

export interface WarDataViewTransferContext {
  source: ReorderHost;
  target: ReorderHost;
  copy: boolean;
}

declare module './reorder.js' {
  interface WarDataViewReorderOptions {
    /** Views sharing a group name exchange items. */
    dragGroup?: string;
    /** Groups this view accepts from. Default: its own group. false = none. */
    acceptFrom?: boolean | string[];
    /** Modifier that inverts move/copy. Default ctrl or alt. */
    copyModifierKey?: 'ctrl' | 'alt' | 'meta' | 'shift';
    /** Map an item between schemas. */
    transformOnDrop?: (item: Item, context: WarDataViewTransferContext) => Item;
    /** Accept items whose key already exists. Default false. */
    allowDuplicates?: boolean;
    /** Key that sends the focused item to the next view. Default 'm'. */
    transferKey?: string;
    /** Name used in announcements. */
    viewName?: string;
  }
}

const groups = new Map<string, Set<ReorderHost>>();
let transfers = 0;

export function registerGroup(host: ReorderHost): void {
  const name = host.reorderOptions?.dragGroup;
  if (!name) return;
  let set = groups.get(name);
  if (!set) groups.set(name, (set = new Set()));
  set.add(host);
}

const members = (host: ReorderHost): ReorderHost[] => {
  const name = host.reorderOptions?.dragGroup;
  if (!name) return [];
  const found = new Set<ReorderHost>(groups.get(name) ?? []);
  for (const el of document.querySelectorAll<HTMLElement>('*'))
    if ((el as Partial<ReorderHost>).reorderOptions?.dragGroup === name)
      found.add(el as ReorderHost);
  return [...found].filter((h) => h.isConnected);
};

export function accepts(source: ReorderHost, target: ReorderHost): boolean {
  if (source === target) return true;
  const from = source.reorderOptions?.dragGroup;
  const rule = target.reorderOptions?.acceptFrom;
  if (!from || !target.reorderable || rule === false) return false;
  if (Array.isArray(rule)) return rule.includes(from);
  return target.reorderOptions?.dragGroup === from;
}

/** The group view under the pointer (source included). */
export function hostAt(
  source: ReorderHost,
  x: number,
  y: number,
): ReorderHost | undefined {
  if (!source.reorderOptions?.dragGroup) return undefined;
  const hits = document.elementsFromPoint?.(x, y) ?? [];
  const hit = hits.find(
    (el) =>
      (el as Partial<ReorderHost>).reorderOptions?.dragGroup ===
      source.reorderOptions?.dragGroup,
  ) as ReorderHost | undefined;
  return hit && accepts(source, hit) ? hit : undefined;
}

export const emptyTarget = (
  source: ReorderHost,
  target: ReorderHost,
): { key: Key; position: Position; allowed: boolean } | undefined =>
  accepts(source, target)
    ? { key: '', position: 'after', allowed: true }
    : undefined;

export const effectFor = (source: ReorderHost, modifier?: boolean): string =>
  (source.reorderOptions?.dropEffect === 'copy') !== !!modifier
    ? 'copy'
    : 'move';

const rowsOf = (host: ReorderHost): Item[] =>
  Array.isArray(host.data) ? (host.data as Item[]) : [];

const fire = (
  host: ReorderHost,
  name: string,
  detail: unknown,
  cancelable = false,
): boolean =>
  host.dispatchEvent(
    new CustomEvent(`war-${name}`, {
      detail,
      cancelable,
      bubbles: true,
      composed: true,
    }),
  );

const nameOf = (host: ReorderHost): string =>
  host.reorderOptions?.viewName ??
  host.getAttribute('aria-label') ??
  host.id ??
  'view';

/** Maps the picked items to the target view's shape, skipping duplicates. */
function mapTransferItems(
  source: ReorderHost,
  target: ReorderHost,
  picked: Item[],
  context: WarDataViewTransferContext,
): Item[] {
  const to = rowsOf(target);
  const sourceKey = source.keyField;
  const targetKey = target.keyField;
  const mapped: Item[] = [];
  for (const item of picked) {
    const next = target.reorderOptions?.transformOnDrop?.(item, context) ?? {
      ...item,
    };
    if (targetKey !== sourceKey && !(targetKey in next))
      next[targetKey] = item[sourceKey];
    if (to.some((row) => row[targetKey] === next[targetKey])) {
      if (!target.reorderOptions?.allowDuplicates) continue;
      next[targetKey] = `${String(next[targetKey])}-${transfers + 1}`;
    }
    mapped.push(next);
  }
  return mapped;
}

/** Records the transfer as undoable history on both views. */
function recordTransferHistory(
  source: ReorderHost,
  target: ReorderHost,
  count: number,
  copy: boolean,
  apply: () => void,
  revert: () => void,
): void {
  let applied = true;
  const entry = (host: ReorderHost): void =>
    dataViewFeatures.recordHistory?.(host as never, {
      label: `${copy ? 'copy' : 'move'} ${count} items`,
      undo: () => {
        if (!applied) return;
        applied = false;
        revert();
      },
      redo: () => {
        if (applied) return;
        applied = true;
        apply();
      },
    });
  entry(target);
  entry(source);
}

/** Builds the before-item-drop detail for a transfer. */
function buildDropDetail(
  keys: Key[],
  picked: Item[],
  where: { key: Key; position: Position } | undefined,
  from: Item[],
  index: number,
  transferId: string,
): WarDataViewDrop & { transferId: string } {
  return {
    key: keys[0]!,
    item: picked[0]!,
    targetKey: where?.key ?? '',
    position: where?.position ?? 'after',
    fromIndex: from.indexOf(picked[0]!),
    toIndex: index,
    transferId,
  };
}

/** Fires item-remove on the source and item-receive on the target. */
function emitTransferEvents(
  source: ReorderHost,
  target: ReorderHost,
  info: { keys: Key[]; picked: Item[]; mapped: Item[]; transferId: string; index: number; copy: boolean },
): void {
  const { keys, picked, mapped, transferId, index, copy } = info;
  const moved = mapped.map((item) => item[target.keyField] as Key);
  if (!copy)
    fire(source, 'item-remove', { keys, items: picked, transferId, target });
  fire(source, 'item-transfer', { keys, items: picked, transferId, source, target, copy });
  fire(target, 'item-receive', {
    items: mapped,
    keys: moved,
    transferId,
    source,
    index,
    copy,
  });
}

/** Moves or copies items between two views of one group. */
function applyTransfer(
  source: ReorderHost,
  target: ReorderHost,
  keys: Key[],
  where: { key: Key; position: Position } | undefined,
  modifier: boolean,
): boolean {
  if (!accepts(source, target) || source === target) return false;
  const copy = effectFor(source, modifier) === 'copy';
  const from = rowsOf(source);
  const to = rowsOf(target);
  const sourceKey = source.keyField;
  const targetKey = target.keyField;
  const picked = keys
    .map((k) => from.find((row) => row[sourceKey] === k))
    .filter((item): item is Item => !!item);
  const context: WarDataViewTransferContext = { source, target, copy };
  const mapped = mapTransferItems(source, target, picked, context);
  if (!mapped.length) return false;
  const at = where ? to.findIndex((row) => row[targetKey] === where.key) : -1;
  const index = at < 0 ? to.length : where?.position === 'before' ? at : at + 1;
  const transferId = `transfer-${++transfers}`;
  const detail = buildDropDetail(keys, picked, where, from, index, transferId);
  if (
    target.reorderOptions?.beforeItemDrop?.(detail) === false ||
    !fire(target, 'before-item-drop', detail, true)
  )
    return false;
  const sourceBefore = [...from];
  const targetBefore = [...to];
  const apply = (): void => {
    target.data = [...to.slice(0, index), ...mapped, ...to.slice(index)];
    if (!copy) source.data = from.filter((row) => !picked.includes(row));
  };
  const revert = (): void => {
    target.data = targetBefore;
    source.data = sourceBefore;
  };
  apply();
  emitTransferEvents(source, target, { keys, picked, mapped, transferId, index, copy });
  recordTransferHistory(source, target, mapped.length, copy, apply, revert);
  target.announcement = `${copy ? 'Copied' : 'Moved'} to ${nameOf(target)}, position ${index + 1}`;
  return true;
}

/** Keyboard transfer: key sends the focused item to the next or the picked view. */
function handleTransferKeydown(host: ReorderHost, event: KeyboardEvent): boolean {
  const options = host.reorderOptions;
  if (
    !host.reorderable ||
    !options?.dragGroup ||
    event.ctrlKey ||
    event.metaKey
  )
    return false;
  if (event.key.toLowerCase() !== (options.transferKey ?? 'm')) return false;
  const origin = event.composedPath()[0] as HTMLElement | undefined;
  if (origin && /^(INPUT|TEXTAREA|SELECT)$/.test(origin.tagName)) return false;
  const row = (event.composedPath() as HTMLElement[]).find(
    (el) => el instanceof HTMLElement && el.matches('[data-war-row][data-key]'),
  );
  const raw = row?.getAttribute('data-key');
  const key = rowsOf(host).find((i) => String(i[host.keyField]) === raw)?.[
    host.keyField
  ] as Key | undefined;
  if (key === undefined) return false;
  const group = members(host);
  const next = getTransferTarget(host, group, event, nameOf);
  if (!next || next === host || !accepts(host, next)) return next === null;
  event.preventDefault();
  event.stopPropagation();
  const carried = dataViewFeatures.dragKeys?.(host as never, key) ?? [key];
  applyTransfer(host, next, carried, undefined, event.altKey);
  return true;
}

registerDataViewFeatures({
  registerGroup: registerGroup,
  hostAt: hostAt,
  emptyTarget: emptyTarget,
  effectFor: effectFor,
  transferDrop: applyTransfer,
  transferKeydown: handleTransferKeydown,
});

export { applyTransfer as transferDrop, handleTransferKeydown as transferKeydown };
