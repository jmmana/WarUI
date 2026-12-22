import { applyReorder } from './transfer-reorder.js';
import { getActiveElement } from './transfer-focus.js';
import { type TransferKey } from './transfer-model.js';
import { type TransferTrigger, type TransferResult } from './transfer-types.js';
import { getCanonKey } from './transfer-value.js';
import { syncEntries } from './transfer-entries.js';
import { getVisibleEntries } from './transfer-visible.js';
import { getSideSelection, setSelection } from './transfer-selection.js';
import { applyMoveKeys } from './transfer-move-keys.js';
import { getSideOf, getSideForKey, getMoveSpec } from './transfer-api-bus.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Reorders keys inside their list. */
export function applyMoveWithin(host: WarTransferListHost, ids: readonly TransferKey[], index: number): boolean {
    const first = ids[0];
    if (first === undefined) return false;
    const side = getSideForKey(host, first);
    return side ? applyReorder(host, side, ids, index, 'api') : false;
  }

/** Applies move to. */
export async function applyMoveTo(host: WarTransferListHost, ids: readonly TransferKey[], target: string, o: { index?: number; silent?: boolean; source?: string } = {}): Promise<TransferResult> {
    const to = getSideOf(host, target);
    const first = ids[0];
    const from =
      (first !== undefined ? getSideForKey(host, first) : undefined) ??
      (to === 'source' ? (host.ids[0] ?? 'target') : 'source');
    if (o.silent) host.silent++;
    try {
      const r = await applyMoveKeys(host, ids,
        getMoveSpec(host, from, to),
        (o.source ?? 'api') as TransferTrigger,
        'moveTo',
      );
      if (o.index !== undefined && to !== 'source' && r.movedKeys.length)
        applyReorder(host, to, r.movedKeys, o.index, 'api');
      return { ...r, skipped: r.skippedKeys };
    } finally {
      if (o.silent) host.silent--;
    }
  }

/** Applies select by. */
export function applySelectBy(host: WarTransferListHost, ids: readonly TransferKey[], o: { list?: string; mode?: 'replace' | 'add' | 'toggle' } = {}): TransferKey[] {
    syncEntries(host);
    const first = ids[0];
    const side = o.list
      ? getSideOf(host, o.list)
      : ((first !== undefined ? getSideForKey(host, first) : undefined) ?? 'source');
    const cur = getSideSelection(host)[side] ?? [];
    const has = new Set(cur.map((k) => getCanonKey(host, k)));
    let next: TransferKey[];
    if (o.mode === 'add')
      next = [...cur, ...ids.filter((k) => !has.has(getCanonKey(host, k)))];
    else if (o.mode === 'toggle') {
      const flip = new Set(ids.map((k) => getCanonKey(host, k)));
      next = [
        ...cur.filter((k) => !flip.has(getCanonKey(host, k))),
        ...ids.filter((k) => !has.has(getCanonKey(host, k))),
      ];
    } else next = [...ids];
    const accepted = setSelection(host, side, next, 'api').accepted;
    return accepted;
  }

/** Applies scroll to. */
export async function applyScrollTo(host: WarTransferListHost, id: TransferKey, o: {
      align?: 'start' | 'center' | 'end' | 'nearest';
      behavior?: 'auto' | 'smooth';
    } = {}): Promise<boolean> {
    const side = getSideForKey(host, id);
    if (!side) return false;
    const align = o.align ?? 'nearest';
    if (host.virtualization) {
      const i = getVisibleEntries(host, side).findIndex((e) => e.canon === getCanonKey(host, id));
      if (i < 0) return false;
      const h =
        host.itemHeight === 'dynamic'
          ? host.estimatedItemHeight
          : host.itemHeight;
      const top = host.scrollTopInternal.get(side) ?? 0;
      const a: 'start' | 'center' | 'end' =
        align === 'nearest' ? (i * h < top ? 'start' : 'end') : align;
      await host.scrollToIndex(i, side, a);
      return true;
    }
    await host.updateComplete;
    const idx = getVisibleEntries(host, side).findIndex((e) => e.canon === getCanonKey(host, id));
    const rowEl = host.renderRoot.querySelector<HTMLElement>(
      `[data-side="${side}"] .item[data-index="${idx}"]`,
    );
    rowEl?.scrollIntoView?.({
      block: align,
      behavior: host.reducedMotionActive ? 'auto' : (o.behavior ?? 'auto'),
    });
    await new Promise<void>((r) =>
      setTimeout(r, o.behavior === 'smooth' ? 30 : 0),
    );
    return Boolean(rowEl);
  }

/** Focuses item by id. */
export async function focusItemById(host: WarTransferListHost, id: TransferKey, o: { preventScroll?: boolean; select?: boolean } = {}): Promise<boolean> {
    const side = getSideForKey(host, id);
    if (!side || !host.focusItem(side, id)) return false;
    if (o.select) setSelection(host, side, [id], 'api');
    await host.updateComplete;
    if (!o.preventScroll) await applyScrollTo(host, id, { align: 'nearest' });
    return true;
  }

/** Gets focused item. */
export function getFocusedItem(host: WarTransferListHost): { id: TransferKey; list: string } | undefined {
    const a = getActiveElement(host);
    const row = a?.closest<HTMLElement>('.item');
    const side =
      a?.closest('[data-side]')?.getAttribute('data-side') ?? undefined;
    if (!row || !side) return undefined;
    const e = getVisibleEntries(host, side)[Number(row.dataset['index'])];
    return e ? { id: e.key, list: side } : undefined;
  }
