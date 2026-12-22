import { emitTransferEvent } from './transfer-events.js';
import { transferCanon, transferPath, type TransferKey } from './transfer-model.js';
import { type Buckets } from './transfer-data-types.js';
import { isObject } from './transfer-constants.js';
import { syncEntries } from './transfer-entries.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Gets canon key. */
export function getCanonKey(host: WarTransferListHost, key: TransferKey): unknown {
    return transferCanon(key, host.keyEquality);
  }

/** Resolves item key. */
export function resolveItemKey(host: WarTransferListHost, v: unknown): TransferKey {
    if (host.getItemKey) return host.getItemKey(v);
    if (isObject(v)) return transferPath(v, host.fieldNames?.key ?? 'key');
    return v;
  }

/** Parses buckets. */
export function parseBuckets(host: WarTransferListHost, raw: unknown): Buckets {
    const out: Buckets = {};
    for (const id of host.ids) out[id] = [];
    const take = (id: string, list: unknown): void => {
      if (!Array.isArray(list)) return;
      const seen = new Set<unknown>();
      const bucket = out[id];
      if (!bucket) return;
      for (const v of list as unknown[]) {
        const key = host.valueFormat === 'items' ? resolveItemKey(host, v) : v;
        const canon = getCanonKey(host, key);
        if (seen.has(canon)) continue;
        seen.add(canon);
        bucket.push(key);
      }
    };
    if (Array.isArray(raw)) take(host.ids[0] ?? 'target', raw);
    else if (isObject(raw)) for (const id of host.ids) take(id, raw[id]);
    return out;
  }

/** Gets buckets. */
export function getBuckets(host: WarTransferListHost): Buckets {
    return parseBuckets(host, host.value !== undefined ? host.value : host.uncontrolled,
    );
  }

/** Formats buckets. */
export function formatBuckets(host: WarTransferListHost, buckets: Buckets): unknown {
    const conv = (keys: TransferKey[]): unknown[] =>
      host.valueFormat === 'items'
        ? keys.map((k) => host.byCanon.get(getCanonKey(host, k))?.item ?? k)
        : [...keys];
    if (!host.multi) return conv(buckets[host.ids[0] ?? 'target'] ?? []);
    const rec: Record<string, unknown> = {};
    for (const id of host.ids) rec[id] = conv(buckets[id] ?? []);
    return rec;
  }

/** The current value: target keys, or one key list per target list. */
export function getValue(host: WarTransferListHost): unknown {
    syncEntries(host);
    return formatBuckets(host, getBuckets(host));
  }

/** Replaces the target membership without emitting a change. */
export function setValue(host: WarTransferListHost, value: unknown, options: { emit?: boolean } = {}): void {
    host.rev++;
    syncEntries(host);
    const previous = getBuckets(host);
    host.uncontrolled = parseBuckets(host, value);
    host.requestUpdate();
    if (options.emit) {
      const detail = {
        value: getValue(host),
        previousValue: formatBuckets(host, previous),
        trigger: 'api',
      };
      emitTransferEvent(host, 'input', 'onInput', detail, [detail.value, detail]);
      emitTransferEvent(host, 'change', 'onValueChange', detail, [detail.value, detail]);
    }
  }
