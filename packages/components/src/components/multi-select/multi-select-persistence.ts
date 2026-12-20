import type { MultiSelectUrlCodec } from './ms-api.js';
import type { MultiSelectHost } from './multi-select-host.js';
import type { WarMultiSelect } from './war-multi-select.js';
import { multiSelectPersistRead, multiSelectPersistWrite, multiSelectUrlDecode, multiSelectUrlEncode } from './ms-api.js';
import { multiSelectRestore } from './ms-commands.js';
import { multiSelectPermalinkDecode, multiSelectPermalinkEncode } from './ms-docs.js';

/** Executes toUrlParam for WarMultiSelect. */
export function toUrlParam(host: MultiSelectHost, codec: MultiSelectUrlCodec = 'csv'): string {
  return multiSelectUrlEncode(host.model.values, codec);
}

/** Executes fromUrlParam for WarMultiSelect. */
export function fromUrlParam(host: MultiSelectHost, text: string, codec: MultiSelectUrlCodec = 'csv'): void {
  const known = multiSelectUrlDecode(text, codec).filter((v) =>
    host.optionModel.find(v),
  );
  host.model.setValue(known, { force: true, reason: 'api' });
}

/** Executes permalink for WarMultiSelect. */
export function permalink(host: MultiSelectHost): string {
  return multiSelectPermalinkEncode({
    value: [...host.model.values],
    placeholder: host.placeholder,
    disabled: host.disabled,
  });
}

/** Executes applyPermalink for WarMultiSelect. */
export function applyPermalink(host: MultiSelectHost, text: string): boolean {
  const s = multiSelectPermalinkDecode(text);
  if (!s) return false;
  if (Array.isArray(s.value))
    host.model.setValue(s.value as unknown[], { force: true, reason: 'api' });
  if (typeof s.placeholder === 'string') host.placeholder = s.placeholder;
  if (typeof s.disabled === 'boolean') host.disabled = s.disabled;
  return true;
}

/** Executes restoreSelection for WarMultiSelect. */
export function restoreSelection(host: MultiSelectHost, text: string): Record<string, unknown> | undefined | false {
  const r = multiSelectRestore(text);
  if (!r) return false;
  host.model.setValue(r.values, { reason: 'api' });
  return r.descriptor;
}

/** Executes persistNow for WarMultiSelect. */
export function persistNow(host: MultiSelectHost): boolean {
  const p = host.persistence;
  if (!p) return false;
  try {
    multiSelectPersistWrite(
      p.adapter,
      p.key,
      host.getState({ include: p.fields as string[] | undefined }),
    );
    return true;
  } catch (error) {
    host.emit('persist-error', { error });
    return false;
  }
}

/** Executes restorePersisted for WarMultiSelect. */
export function restorePersisted(host: MultiSelectHost): boolean {
  const p = host.persistence;
  if (!p) return false;
  const snap = multiSelectPersistRead(p.adapter, p.key, p.ttl ?? 0);
  if (!snap) return false;
  host.setState(snap);
  return true;
}

/** Executes clearPersisted for WarMultiSelect. */
export function clearPersisted(host: MultiSelectHost): void {
  host.persistence?.adapter.removeItem(host.persistence.key);
}

/** Executes persist for WarMultiSelect. */
export function persist(host: MultiSelectHost, value: unknown, label: string): void {
  const hook = host.createHandler;
  if (!hook || host.pendingControllers.has(value)) return;
  const controller = new AbortController();
  host.pendingControllers.set(value, controller);
  host.pendingValues = new Set([...host.pendingValues, value]);
  const settle = (): void => {
    host.pendingControllers.delete(value);
    host.pendingValues = new Set(
      [...host.pendingValues].filter((v) => v !== value),
    );
  };
  void Promise.resolve()
    .then(() => hook(value, controller.signal))
    .then(() => {
      settle();
      host.requestUpdate();
    })
    .catch((error: unknown) => {
      settle();
      if (controller.signal.aborted) return;
      host.model.deselect(value, 'api');
      host.failedEntries = [...host.failedEntries, label];
      host.entryError = 'create-failed';
      host.emit('create-error', { value: label, error });
      host.requestUpdate();
    });
}
