import { cssomStyle } from '../../base/cssom-style.js';
import { html, nothing } from 'lit';
import { handleSay } from './transfer-list-announcements.js';
import type { WarTransferListTemplateResult } from './transfer-list-api-types.js';
import type { DragOver, DragState, TransferDropContext } from './transfer-list-data-types.js';
import { handleEndDrag, handleReject, handleVerdict } from './transfer-list-drag-drop.js';
import { handleFire } from './transfer-list-events.js';
import { getTransferListHost } from './transfer-list-host.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { handleTitleOf } from './transfer-list-labels.js';
import { handleBuckets, handleC, handleEnsure, handleItemKey } from './transfer-list-model.js';
import { sharedDragState } from './transfer-list-pointer-drag.js';
import { handleReorder } from './transfer-list-reorder.js';
import type { TransferKey } from './transfer-model.js';

/** Executes renderGhost for WarTransferList. */
export function renderGhost(host: TransferListHost): WarTransferListTemplateResult | typeof nothing {
  const internals = getTransferListInternals(host);
  const d = internals.drag;
  if (!d?.active) return nothing;
  const count = d.keys.length;
  const badge = host.dragBadge;
  const format =
    typeof badge === 'object' && badge.format
      ? badge.format(count)
      : String(count);
  const body = host.renderDragPreview
    ? host.renderDragPreview({ count, label: d.label })
    : html`<span class="ghost-label">${d.label}</span>`;
  return html`<div class="ghost" part="drag-preview" aria-hidden="true" style=${cssomStyle({ '--_gx': `${internals.ghostX}px`, '--_gy': `${internals.ghostY}px` })} > ${body} ${count > 1 && badge !== false ? html`<span class="badge" part="drag-badge">${format}</span>` : nothing} </div>`;
}

/** Builds the drop detail shared by drop events. */
function createDropDetail(d: DragState, hit: DragOver) {
  return { items: d.keys, from: d.side, to: hit.side, index: hit.index };
}

/** Announces a finished drop to assistive technology. */
function announceDrop(host: TransferListHost, d: DragState, hit: DragOver): void {
  handleSay(host, 'drop', { label: d.label, title: handleTitleOf(host, hit.side), position: hit.index + 1 });
}

/** Emits the final dragend event after a drop. */
function emitDropEnd(host: TransferListHost, d: DragState, hit: DragOver): void {
  handleFire(host, 'dragend', 'onDragEnd', {
    list: d.side,
    keys: d.keys,
    ...createDropDetail(d, hit),
    outcome: 'dropped',
    cancelled: false,
    source: d.pointerType,
  });
}

/** Executes drop for WarTransferList. */
export async function handleDrop(host: TransferListHost, hit: DragOver): Promise<void> {
  const internals = getTransferListInternals(host);
  const d = internals.drag;
  if (!d) return;
  const v = handleVerdict(host, hit.host, hit.side, hit.index);
  if (!v.allowed) {
    handleReject(host, d, v.reason ?? 'rule', hit);
    return;
  }
  const ctx: TransferDropContext = { items: d.keys, from: d.side, to: hit.side, index: hit.index };
  handleFire(host, 'beforedrop', '__none', { ...ctx });
  let ok: boolean | void = true;
  const mode = host.dropValidation?.mode ?? 'blocking';
  const pending = host.onBeforeDrop ? handleGuard(host, ctx) : undefined;
  if (pending && mode === 'blocking') {
    host.transferPending = true;
    ok = await pending;
    host.transferPending = false;
  }
  if (ok === false) {
    handleReject(host, d, 'vetoed', hit);
    return;
  }
  const snapshot = handleBuckets(host);
  await applyDrop(host, d, hit);
  if (pending && mode === 'optimistic' && (await pending) === false) {
    internals.uncontrolled = snapshot;
    host.requestUpdate();
    handleFire(host, 'droprejected', 'onDropRejected', { reason: 'vetoed', ...ctx });
  }
  emitDropEnd(host, d, hit);
  handleEndDrag(host);
}

/** Executes guard for WarTransferList. */
export async function handleGuard(host: TransferListHost, ctx: TransferDropContext): Promise<boolean | void> {
  try {
    return await host.onBeforeDrop?.(ctx);
  } catch {
    return false;
  }
}

type DropDetail = ReturnType<typeof createDropDetail>;

/** Removes externally dropped keys from the origin list. */
function pruneDropOrigin(self: TransferListHost, side: string, keys: TransferKey[]): void {
  const internals = getTransferListInternals(self);
  const origin = handleBuckets(self);
  const gone = new Set(keys.map((k) => handleC(self, k)));
  if (side === 'source') {
    // source membership is implicit: drop the item from the origin list
    self.items = self.items.filter((it) => !gone.has(handleC(self, handleItemKey(self, it))));
    internals.stale = true;
  } else {
    origin[side] = (origin[side] ?? []).filter((k) => !gone.has(handleC(self, k)));
    if (self.value === undefined) internals.uncontrolled = origin;
  }
}

/** Handles a drop coming from another transfer list. */
async function applyExternalDrop(self: TransferListHost, d: DragState, hit: DragOver, detail: DropDetail): Promise<void> {
  const host = hit.host;
  const shared = sharedDragState.current;
  if (!shared) return;
  const known = new Set(getTransferListInternals(host).entries.map((e) => e.canon));
  const fresh = shared.items.filter(
    (it) => !known.has(handleC(getTransferListHost(host), handleItemKey(getTransferListHost(host), it))),
  );
  if (fresh.length) host.items = [...host.items, ...fresh];
  getTransferListInternals(host).stale = true;
  handleEnsure(getTransferListHost(host));
  const r = await host.moveKeys(shared.keys, { from: 'source', to: hit.side }, 'api', 'externalDrop');
  if (!r.cancelled && self.transferMode !== 'copy') {
    pruneDropOrigin(self, d.side, shared.keys);
    self.requestUpdate();
  }
  handleFire(getTransferListHost(host), 'externaldrop', 'onExternalDrop', {
    ...detail,
    items: shared.items,
    movedKeys: r.movedKeys,
  });
  handleFire(self, 'drop', 'onDrop', detail);
}

/** Executes applyDrop for WarTransferList. */
export async function applyDrop(self: TransferListHost, d: DragState, hit: DragOver): Promise<void> {
  const detail = createDropDetail(d, hit);
  if (hit.host !== self) return applyExternalDrop(self, d, hit, detail);
  if (d.side === hit.side) {
    handleReorder(self, d.side, d.keys, hit.index, 'pointer');
    handleFire(self, 'drop', 'onDrop', detail);
    announceDrop(self, d, hit);
    return;
  }
  const r = await self.moveKeys(d.keys, { from: d.side, to: hit.side }, 'button', 'drop');
  if (!r.cancelled && hit.side !== 'source' && self.dropPosition === 'at-pointer')
    handleReorder(self, hit.side, r.movedKeys, hit.index, 'pointer');
  handleFire(self, 'drop', 'onDrop', detail);
  handleFire(self, 'transfer', 'onTransfer', { ...detail, movedKeys: r.movedKeys });
  announceDrop(self, d, hit);
}
