import { syncFormValue } from './transfer-form-sync.js';
import { transferSerialize, type TransferSnapshot } from './transfer-state.js';
import { type TransferValidatorContext } from './transfer-types.js';
import { type Buckets } from './transfer-data-types.js';
import { getCanonKey, getBuckets, getValue } from './transfer-value.js';
import { syncEntries } from './transfer-entries.js';
import { getTranslation } from './transfer-locale.js';
import { computeSyncValidation, computeAsyncValidation } from './transfer-validation-run.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Gets validation snapshot. */
export function getValidationSnapshot(host: WarTransferListHost, b: Buckets = getBuckets(host)): TransferSnapshot {
    const out: TransferSnapshot = {};
    for (const id of host.ids) out[id] = [...(b[id] ?? [])];
    return out;
  }

/** Gets side count. */
export function getSideCount(host: WarTransferListHost): number {
    const b = getBuckets(host);
    return host.ids.reduce((a, id) => a + (b[id]?.length ?? 0), 0);
  }

/** Formats limit text. */
export function formatLimitText(host: WarTransferListHost, key: string): string {
    return getTranslation(host, key, {
      min: host.minN ?? '',
      max: host.maxN ?? '',
      count: getSideCount(host),
      label: host.getAttribute('aria-label') ?? host.name ?? '',
    });
  }

/** The `[name, value]` pairs the element submits with its form. */
export function getFormEntries(host: WarTransferListHost): Array<[string, string]> {
    syncEntries(host);
    const name = host.name;
    if (!name) return [];
    const b = getBuckets(host);
    const out: Array<[string, string]> = [];
    for (const id of host.ids) {
      const n = host.multi ? `${name}[${id}]` : name;
      const keys = (b[id] ?? []).map((k) => {
        if (!host.valueKey) return k;
        const item = host.byCanon.get(getCanonKey(host, k))?.item;
        return item && typeof item === 'object'
          ? (item as Record<string, unknown>)[host.valueKey]
          : k;
      });
      if (host.serializer)
        out.push(...host.serializer(keys, { name: n, list: id }));
      else
        out.push(
          ...transferSerialize(n, keys, host.serializeMode, host.delimiter),
        );
    }
    return out;
  }

/** Gets validation errors. */
export function getValidationErrors(host: WarTransferListHost): Array<{ type: string; message: string }> {
    const v = host.validity;
    const out: Array<{ type: string; message: string }> = [];
    if (v.valueMissing)
      out.push({ type: 'required', message: formatLimitText(host, 'requiredError') });
    if (v.rangeUnderflow)
      out.push({ type: 'minItems', message: formatLimitText(host, 'minItemsError') });
    if (v.rangeOverflow)
      out.push({ type: 'maxItems', message: formatLimitText(host, 'maxItemsError') });
    if (v.customError) out.push({ type: 'custom', message: host.custom });
    out.push(...host.vErr, ...host.aErr);
    return out;
  }

/** Angular-style error map, or null when valid. */
export function getErrors(host: WarTransferListHost): Record<string, unknown> | null {
    const v = host.validity;
    if (v.valid) return null;
    const n = getSideCount(host);
    const out: Record<string, unknown> = {};
    if (v.valueMissing) out['required'] = true;
    if (v.rangeUnderflow) out['minItems'] = { required: host.minN, actual: n };
    if (v.rangeOverflow) out['maxItems'] = { required: host.maxN, actual: n };
    if (v.customError) out['custom'] = host.custom;
    for (const e of [...host.vErr, ...host.aErr]) out[e.type] = e.message;
    return out;
  }

/** Sets custom validity. */
export function setCustomValidity(host: WarTransferListHost, message: string): void {
    host.custom = message;
    host.shown = getValidationErrors(host);
    syncFormValue(host);
    host.requestUpdate();
  }

/** Handles report validity. */
export function applyReportValidity(host: WarTransferListHost): boolean {
    const ok = host.checkValidity();
    host.shown = getValidationErrors(host);
    host.isTouchedInternal = true;
    host.requestUpdate();
    if (!ok) host.focus();
    return ok;
  }

/** Runs every validator now and resolves with the validity. */
export async function applyValidate(host: WarTransferListHost): Promise<boolean> {
    syncEntries(host);
    computeSyncValidation(host);
    await computeAsyncValidation(host, true);
    host.shown = getValidationErrors(host);
    syncFormValue(host);
    host.requestUpdate();
    return host.validity.valid;
  }

/** Gets validator context. */
export function getValidatorContext(host: WarTransferListHost): TransferValidatorContext {
    const value = getValue(host);
    return { value, keys: getValidationSnapshot(host), count: getSideCount(host), name: host.name };
  }
