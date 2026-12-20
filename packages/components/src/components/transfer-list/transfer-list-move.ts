import type { TransferDirection, TransferResult, TransferTrigger } from './transfer-list-api-types.js';
import type { Move } from './transfer-list-data-types.js';
import { handleVerdict } from './transfer-list-drag-drop.js';
import { handleFire } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getIds, getMulti, handleBuckets, handleC, handleEnsure, handleEntriesFor, handleFindSide, handleSideOf } from './transfer-list-model.js';
import { handlePerf } from './transfer-list-perf.js';
import { handleReorder } from './transfer-list-reorder.js';
import { handleSel } from './transfer-list-selection.js';
import { handleGroupOf, handleTreeKeys } from './transfer-list-tree-groups.js';
import { handleVisible } from './transfer-list-visible-entries.js';
import type { TransferEntry, TransferKey, TransferSkipped } from './transfer-model.js';

type MoveRequest = { ids: readonly TransferKey[]; to: string; index?: number };

/** Finds the list that currently holds the first requested key. */
function resolveMoveOrigin(host: TransferListHost, first: unknown): string {
  const buckets = handleBuckets(host);
  return (
    getIds(host).find((id) =>
      (buckets[id] ?? []).some((k) => first !== undefined && handleC(host, k) === handleC(host, first)),
    ) ?? 'source'
  );
}

/** Validates a move request as if it were dragged and returns the rejection reason. */
function resolveMoveRejection(host: TransferListHost, request: MoveRequest, from: string, index: number): string | undefined {
  const internals = getTransferListInternals(host);
  const saved = internals.drag;
  internals.drag = { side: from, keys: [...request.ids], label: '', x: 0, y: 0, pointerType: 'api', active: false, type: undefined };
  const v = handleVerdict(host, host, request.to, index);
  internals.drag = saved;
  return v.allowed ? undefined : (v.reason ?? 'rule');
}

/** Executes moveItems for WarTransferList. */
export async function handleMoveItems(host: TransferListHost, request: MoveRequest, options: { validate?: boolean } = {}): Promise<{ applied: TransferKey[]; rejected: TransferSkipped[]; reason?: string; }> {
  handleEnsure(host);
  const from = resolveMoveOrigin(host, request.ids[0]);
  const index = request.index ?? handleVisible(host, request.to).length;
  const reason = options.validate !== false ? resolveMoveRejection(host, request, from, index) : undefined;
  if (options.validate !== false && reason !== undefined)
    return { applied: [], rejected: request.ids.map((key) => ({ key, reason })), reason };
  if (from === request.to) {
    const ok = handleReorder(host, from, request.ids, index, 'api');
    return { applied: ok ? [...request.ids] : [], rejected: [] };
  }
  const r = await host.moveKeys(request.ids, { from, to: request.to }, 'api', 'moveItems');
  if (request.to !== 'source' && request.index !== undefined)
    handleReorder(host, request.to, r.movedKeys, request.index, 'api');
  return { applied: r.movedKeys, rejected: r.skippedKeys, reason: r.cancelled ? 'vetoed' : undefined };
}

/** Executes movable for WarTransferList. */
export function handleMovable(host: TransferListHost, e: TransferEntry): boolean {
  return !e.disabled && !e.locked;
}

/** Executes moveGroup for WarTransferList. */
export function handleMoveGroup(host: TransferListHost, side: string, group: string): Promise<TransferResult> {
  handleEnsure(host);
  const keys = handleEntriesFor(host, side)
    .filter((e) => handleGroupOf(host, e) === group && handleMovable(host, e))
    .map((e) => e.key);
  const toSource = side !== 'source';
  const move: Move = getMulti(host)
    ? { from: side, to: toSource ? 'source' : (getIds(host)[0] ?? 'target') }
    : toSource
      ? 'toSource'
      : 'toTarget';
  return host.moveKeys(keys, move, 'api', 'moveGroup');
}

/** Executes moveSpec for WarTransferList. */
export function handleMoveSpec(host: TransferListHost, from: string, to: string): Move {
  return getMulti(host)
    ? { from, to }
    : to === 'source'
      ? 'toSource'
      : 'toTarget';
}

/** Executes moveWithin for WarTransferList. */
export function handleMoveWithin(host: TransferListHost, ids: readonly TransferKey[], index: number): boolean {
  const first = ids[0];
  if (first === undefined) return false;
  const side = handleFindSide(host, first);
  return side ? handleReorder(host, side, ids, index, 'api') : false;
}

/** Executes moveTo for WarTransferList. */
export async function handleMoveTo(host: TransferListHost, ids: readonly TransferKey[], target: string, o: { index?: number; silent?: boolean; source?: string } = {},): Promise<TransferResult> {
  const internals = getTransferListInternals(host);
  const to = handleSideOf(host, target);
  const first = ids[0];
  const from =
    (first !== undefined ? handleFindSide(host, first) : undefined) ??
    (to === 'source' ? (getIds(host)[0] ?? 'target') : 'source');
  if (o.silent) internals.silent++;
  try {
    const r = await host.moveKeys(
      ids,
      handleMoveSpec(host, from, to),
      (o.source ?? 'api') as TransferTrigger,
      'moveTo',
    );
    if (o.index !== undefined && to !== 'source' && r.movedKeys.length)
      handleReorder(host, to, r.movedKeys, o.index, 'api');
    return { ...r, skipped: r.skippedKeys };
  } finally {
    if (o.silent) internals.silent--;
  }
}

/** Executes cancelTransfer for WarTransferList. */
export function handleCancelTransfer(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  internals.cancelled = true;
}

/** Executes chunked for WarTransferList. */
export async function handleChunked(host: TransferListHost, keys: TransferKey[], move: Move, trigger: TransferTrigger,): Promise<TransferResult> {
  const internals = getTransferListInternals(host);
  internals.cancelled = false;
  const size = host.transferChunkSize;
  const moved: TransferKey[] = [];
  let last: TransferResult | undefined;
  const atEnd = host.transferCommitMode === 'atEnd';
  for (let i = 0; i < keys.length; i += size) {
    if (internals.cancelled) {
      handleFire(host, 'transfercancel', 'onTransferCancel', {
        processed: i,
        total: keys.length,
      });
      break;
    }
    const chunk = keys.slice(i, i + size);
    if (atEnd) moved.push(...chunk);
    else {
      last = await host.moveKeys(chunk, move, trigger, 'moveAll');
      moved.push(...last.movedKeys);
    }
    const processed = Math.min(keys.length, i + size);
    handleFire(host, 
      'transferprogress',
      'onTransferProgress',
      { processed, total: keys.length },
      [{ processed, total: keys.length }],
    );
    await new Promise<void>((r) => setTimeout(r, 0));
  }
  if (atEnd && !internals.cancelled)
    last = await host.moveKeys(moved, move, trigger, 'moveAll');
  return last ?? (await host.moveKeys([], move, trigger, 'moveAll'));
}

/** Executes moveFiltered for WarTransferList. */
export function handleMoveFiltered(host: TransferListHost, move: Move, trigger: TransferTrigger = 'api',): Promise<TransferResult> {
  const { from } = resolve(host, move);
  return host.moveKeys(
    handleVisible(host, from)
      .filter((e) => handleMovable(host, e))
      .map((e) => e.key),
    move,
    trigger,
    'moveFiltered',
  );
}

/** Executes moveToTarget for WarTransferList. */
export function handleMoveToTarget(host: TransferListHost): Promise<TransferResult> {
  return host.moveSelected('toTarget');
}

/** Executes moveToSource for WarTransferList. */
export function handleMoveToSource(host: TransferListHost): Promise<TransferResult> {
  return host.moveSelected('toSource');
}

/** Executes selectedMovable for WarTransferList. */
export function handleSelectedMovable(host: TransferListHost, from: string): TransferKey[] {
  const pool = host.moveHiddenSelected
    ? handleEntriesFor(host, from)
    : handleVisible(host, from);
  const sel = new Set((handleSel(host)[from] ?? []).map((k) => handleC(host, k)));
  return handleTreeKeys(host, 
    from,
    pool.filter((e) => sel.has(e.canon)).map((e) => e.key),
  );
}

/** Executes moveSelected for WarTransferList. */
export function handleMoveSelected(host: TransferListHost, move: Move, trigger: TransferTrigger = 'api',): Promise<TransferResult> {
  const { from } = resolve(host, move);
  return host.moveKeys(
    handleSelectedMovable(host, from),
    move,
    trigger,
    'moveSelected',
  );
}

/** Executes moveAll for WarTransferList. */
export function handleMoveAll(host: TransferListHost, move: Move, trigger: TransferTrigger = 'api',): Promise<TransferResult> {
  const { from } = resolve(host, move);
  const keys = handleTreeKeys(host, 
    from,
    handleEntriesFor(host, from)
      .filter((e) => handleMovable(host, e))
      .map((e) => e.key),
  );
  if (host.transferChunkSize > 0 && keys.length > host.transferChunkSize)
    return handleChunked(host, keys, move, trigger);
  const start = performance.now();
  return host.moveKeys(keys, move, trigger, 'moveAll').then((r) => {
    handlePerf(host, 'transfer', performance.now() - start, keys.length);
    return r;
  });
}

/** Executes resolve for WarTransferList. */
export function resolve(host: TransferListHost, move: Move): { from: string; to: string; direction: TransferDirection | undefined; } {
  if (typeof move === 'object')
    return {
      ...move,
      direction:
        move.to === 'source'
          ? 'toSource'
          : move.from === 'source'
            ? 'toTarget'
            : undefined,
    };
  const t = getIds(host)[0] ?? 'target';
  return move === 'toTarget'
    ? { from: 'source', to: t, direction: move }
    : { from: t, to: 'source', direction: move };
}

/** Executes allowed for WarTransferList. */
export function handleAllowed(host: TransferListHost, direction: TransferDirection | undefined): boolean {
  return (
    host.transferDirection === 'both' ||
    direction === undefined ||
    direction === host.transferDirection
  );
}
